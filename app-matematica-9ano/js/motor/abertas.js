// Atividades abertas (F10.4): o aluno escreve, o professor corrige no painel. Funções puras.
// registro (config "abertas", por atividade): { rascunho, envios: [{ texto, enviada_em }] }. O rascunho nunca sai do celular.
// reescrevendo: tocou em "Melhorar a resposta" (continua valendo com o campo vazio).
// correcao (config "abertas_correcoes", vem da nuvem): { marca, comentario, resposta_em }; vale para o envio com aquela hora.

export const MAX_TEXTO = 1000;
export const MAX_ENVIOS = 2; // a primeira resposta e, com "Em parte" ou "Ainda não", mais uma
export const MOEDAS_POR_ENVIO = 5; // uma vez por atividade, sem XP
export const MARCAS = { certo: 'Certo', parte: 'Em parte', ainda: 'Ainda não' };

const ID = /^9[NAGME]\d+\.\d+_a\d{2}$/;
const VAZIO = { rascunho: '', envios: [] };
const porHora = (a, b) => String(a.enviada_em).localeCompare(String(b.enviada_em));
export const habilidadeDa = (id) => String(id).split('_')[0];
export const podeEnviar = (texto) => String(texto).trim().length >= 3 && String(texto).length <= MAX_TEXTO;

// fase: 'escrever' | 'enviada' | 'corrigida'. Reescrevendo, a correção continua à vista (comentário em cima do campo).
export function situacaoAberta(registro, correcao) {
  const { rascunho, envios, reescrevendo } = { ...VAZIO, ...registro };
  const ultimo = envios.at(-1);
  if (!ultimo) return { fase: 'escrever', texto: rascunho, correcao: null, podeMelhorar: false };
  const vale = correcao?.resposta_em === ultimo.enviada_em ? correcao : null;
  const podeMelhorar = Boolean(vale && vale.marca !== 'certo' && envios.length < MAX_ENVIOS);
  if (podeMelhorar && (reescrevendo || rascunho)) return { fase: 'escrever', texto: rascunho, correcao: vale, podeMelhorar };
  return { fase: vale ? 'corrigida' : 'enviada', texto: ultimo.texto, correcao: vale, podeMelhorar };
}

// Frase embaixo do botão "Explicar".
export function textoDaSituacao(s) {
  if (s.fase === 'enviada') return 'Enviada';
  if (s.fase === 'corrigida') return `Corrigida: ${MARCAS[s.correcao.marca].toLowerCase()}`;
  return s.texto ? 'Continue de onde parou' : 'Atividade para escrever';
}

// ---------- Exportação: [{ atividade, texto, enviada_em }], em ordem de envio
export const listaDeEnvios = (abertas) => Object.entries(abertas || {})
  .flatMap(([atividade, r]) => (r.envios || []).map(({ texto, enviada_em }) => ({ atividade, texto, enviada_em }))).sort(porHora);

// O caminho de volta; o que não tiver o formato certo fica de fora.
export function lerEnvios(lista) {
  const r = {};
  for (const x of [...(Array.isArray(lista) ? lista : [])].sort(porHora)) {
    if (!ID.test(x?.atividade) || typeof x.texto !== 'string' || typeof x.enviada_em !== 'string') continue;
    (r[x.atividade] ??= { rascunho: '', envios: [] }).envios.push({ texto: x.texto.slice(0, MAX_TEXTO), enviada_em: x.enviada_em });
  }
  return r;
}

export const juntarEnvios = (daqui = [], deLa = []) =>
  [...new Map([...deLa, ...daqui].map((x) => [`${x.atividade}|${x.enviada_em}`, x])).values()].sort(porHora);

// Os envios que chegaram, com o que estava sendo escrito neste celular.
export function comRascunhos(envios, atual) {
  const r = { ...envios };
  for (const [id, { rascunho, reescrevendo }] of Object.entries(atual || {})) {
    if (rascunho || reescrevendo) r[id] = { ...VAZIO, ...r[id], rascunho, ...(reescrevendo ? { reescrevendo } : {}) };
  }
  return r;
}

// Correção vinda da nuvem: só entra com marca conhecida e texto de verdade.
export const correcaoValida = (c) => ID.test(c?.id) && Object.hasOwn(MARCAS, c.marca) && typeof c.comentario === 'string' && typeof c.resposta_em === 'string';
