// Nuvem (Firebase, parte N2): regras puras do código de acesso e do envio. Formato e limites: firebase/firestore.rules.
// O que vai: a situação do aluno e um pacote por dia de estudo. O nome nunca entra (firebase/LEIA.md).
import { diferencaDias } from '../util/datas.js';

export const TAMANHO_CODIGO = 16;
const LETRAS = '23456789ABCDEFGHJKMNPQRSTVWXYZ'; // sem 0, 1, I, L, O e U, que se confundem
const IDADE_MAXIMA = 390; // dias; a regra do banco aceita dias novos até 400
const IDADE_EDITAVEL = 34; // dia já enviado e mais velho que isto não muda mais (a regra aceita 35)
const LIMITES = { xp_total: 1e7, nivel: 100, moedas: 1e7, streak_atual: 400, streak_recorde: 400, freezes_usados_semana: 7 };

// ---------- Código digitado
export const limparCodigo = (texto) => String(texto || '').toUpperCase().replace(/[^0-9A-Z]/g, '').slice(0, TAMANHO_CODIGO);
export const agruparCodigo = (codigo) => (codigo.match(/.{1,4}/g) || []).join('-');

// Colou a mensagem inteira do professor: acha o código no meio do texto.
export const acharCodigo = (texto) => (String(texto).toUpperCase().match(/(?:^|[^0-9A-Z])([0-9A-Z]{4}(?:-[0-9A-Z]{4}){3})(?![0-9A-Z])/) || [null, texto])[1];

// { completo, ajuda }: a frase embaixo do campo.
export function conferirCodigo(codigo) {
  const ruim = [...codigo].find((l) => !LETRAS.includes(l));
  if (ruim) return { completo: false, ajuda: `O código não tem "${ruim}". Confira essa parte: ele não usa 0, 1, I, L, O e U.` };
  if (!codigo) return { completo: false, ajuda: 'Os traços entram sozinhos. Também dá para colar a mensagem do professor.' };
  const falta = TAMANHO_CODIGO - codigo.length;
  if (falta) return { completo: false, ajuda: falta === 1 ? 'Falta 1 letra ou número.' : `Faltam ${falta} letras e números.` };
  return { completo: true, ajuda: 'Código completo.' };
}

// "9A-2027" e "7" -> { turma: '9A', aluno: 'número 7' }
export const nomesDoVinculo = ({ turma, aluno }) => ({ turma: String(turma).replace(/-\d{4}$/, ''),
  aluno: /^\d+$/.test(aluno) ? `número ${Number(aluno)}` : `código ${aluno}` });

// ---------- Pacotes
const contagem = (x, max) => Math.max(0, Math.min(max, Math.trunc(Number(x) || 0)));

// Resumo curto de um texto (cyrb53), só para saber se mudou desde o último envio.
export function assinatura(texto) {
  let a = 0xdeadbeef; let b = 0x41c6ce57;
  for (let i = 0; i < texto.length; i++) {
    const c = texto.charCodeAt(i);
    a = Math.imul(a ^ c, 2654435761); b = Math.imul(b ^ c, 1597334677);
  }
  a = Math.imul(a ^ (a >>> 16), 2246822507) ^ Math.imul(b ^ (b >>> 13), 3266489909);
  b = Math.imul(b ^ (b >>> 16), 2246822507) ^ Math.imul(a ^ (a >>> 13), 3266489909);
  return (4294967296 * (2097151 & b) + (a >>> 0)).toString(36);
}

const marcaDoDia = (d) => assinatura(d.sessoes + d.respostas);

// Arquivo de exportação -> { situacao: { campos, marca }, dias: [{ dia, campos, marca }] }.
// contas (N4): { aparelhos, trofeus, congelados }, o que só serve para juntar dois celulares; vai dentro de extras.
export function separarPacotes(snapshot, contas) {
  const { schema_version, app_version, content_version, progresso, sessoes, respostas, perfil,
    exported_at: _quando, export_log: _log, turma_codigo: _turma, ...resto } = snapshot;
  const { nome: _nome, ...perfilSemNome } = perfil;
  const situacao = {
    schema_version, app_version, content_version,
    progresso: { ...progresso, ...Object.fromEntries(Object.entries(LIMITES).map(([k, max]) => [k, contagem(progresso[k], max)])) },
    extras: JSON.stringify({ perfil: perfilSemNome, ...resto, ...(contas ? { nuvem: contas } : {}) })
  };
  const porDia = new Map();
  const juntar = (lista, tipo, campo) => lista.forEach((x) => {
    const dia = String(x[campo]).slice(0, 10);
    if (!porDia.has(dia)) porDia.set(dia, { sessoes: [], respostas: [] });
    porDia.get(dia)[tipo].push(x);
  });
  juntar(sessoes, 'sessoes', 'data');
  juntar(respostas, 'respostas', 'respondida_em');
  const dias = [...porDia].sort(([a], [b]) => a.localeCompare(b)).map(([dia, d]) => {
    const campos = { schema_version, sessoes: JSON.stringify(d.sessoes), respostas: JSON.stringify(d.respostas) };
    return { dia, campos, marca: marcaDoDia(campos) };
  });
  return { situacao: { campos: situacao, marca: assinatura(JSON.stringify(situacao)) }, dias };
}

// O caminho de volta (N4): situação e dias da nuvem -> arquivo sem nome. dias: [{ id, sessoes, respostas }] em texto.
// Lança erro se o texto não for JSON; quem chama confere o conteúdo (export/restaurar-2.js, arquivoIntegro).
export function remontar(situacao, dias) {
  const junto = (campo) => dias.flatMap((d) => JSON.parse(d[campo]));
  return { ...JSON.parse(situacao.extras), schema_version: situacao.schema_version, progresso: situacao.progresso,
    sessoes: junto('sessoes'), respostas: junto('respostas') };
}
export const marcasDosDias = (dias) => Object.fromEntries(dias.map((d) => [d.id, marcaDoDia(d)]));

// O que ainda não foi (ou mudou desde o último envio). enviados: { situacao: marca, '2027-02-15': marca }.
export function pendencias({ situacao, dias }, enviados = {}, hoje) {
  return {
    situacao: enviados.situacao !== situacao.marca,
    dias: dias.filter(({ dia, marca }) => enviados[dia] !== marca
      && diferencaDias(dia, hoje) <= (enviados[dia] ? IDADE_EDITAVEL : IDADE_MAXIMA))
  };
}

// ---------- Formato do Firestore
export function valor(v) {
  if (v === null || v === undefined) return { nullValue: null };
  if (typeof v === 'number') return { integerValue: String(v) };
  if (typeof v === 'object') return { mapValue: { fields: campos(v) } };
  return { stringValue: String(v) };
}
export function deValor(v) {
  if ('integerValue' in v) return Number(v.integerValue);
  if ('mapValue' in v) return deCampos(v.mapValue.fields);
  return v.stringValue ?? v.timestampValue ?? null;
}
export const deCampos = (c = {}) => Object.fromEntries(Object.entries(c).map(([k, v]) => [k, deValor(v)]));
export const campos = (o) => Object.fromEntries(Object.entries(o).map(([k, v]) => [k, valor(v)]));

// ---------- Texto do cartão do Perfil: "hoje, às 19h42"
export function quandoFoi(iso, hoje) {
  const dias = diferencaDias(iso.slice(0, 10), hoje);
  const dia = dias === 0 ? 'hoje' : dias === 1 ? 'ontem' : `em ${iso.slice(8, 10)}/${iso.slice(5, 7)}`;
  return `${dia}, às ${iso.slice(11, 13)}h${iso.slice(14, 16)}`;
}

// "2 missões e 60 XP", para o cartão do Perfil; vazio quando não chegou nada que se conte.
export function textoDoQueChegou({ missoes, xp }) {
  const partes = [missoes ? `${missoes} ${missoes === 1 ? 'missão' : 'missões'}` : '', xp ? `${xp} XP` : ''].filter(Boolean);
  return partes.join(' e ');
}
