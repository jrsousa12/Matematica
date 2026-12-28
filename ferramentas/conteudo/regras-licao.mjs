// Regras das lições do formato 2027 (V6.5: um foco por tela). conferirLicao(licao, ctx) e conferirLicoes(lista) -> problemas (FALHA).
// Lição: { id, habilidade, titulo, provisoria?, telas: [...], ficha }. O arquivo licoes/<habilidade>.json é uma lista:
// a habilidade pode ter várias lições (decisão do professor, 11/12/2026). As novas têm ID <habilidade>_lNN (9N1.5_l01, 9N1.5_l02...),
// que também dá a ordem; as provisórias mantêm o ID antigo (b01...b10).
// Telas:
//   { tipo: "ideia", texto (até 40 palavras), figura? }   ("texto" é o nome antigo e continua valendo)
//   { tipo: "exemplo", titulo, enunciado, passos[] }      (o número que muda vai entre [[ ]]: "7 + 5 = [[12]]")
//   { tipo: "atencao", erro, certo }                       (o erro comum e o jeito certo, até 40 palavras cada)
//   { tipo: "guiado", questao, dica }                      (questão sem id, regras do tipo; não vale XP)
// Campo opcional "leia_mais" (F4.6): lista de 1 a 8 parágrafos (até 350 palavras no total) para quem quer aprofundar; o app mostra no botão "Quero ler mais".
// A tela "resumo" não se escreve: o app monta a partir da ficha.
// Ficha: { topicos: [3 a 5], exemplo: { enunciado, resposta }, cuidado }.
// Lição provisória (convertida das 10 atuais) pode ficar sem guiado e sem ficha até a Fase 7.
import { problemasDaResolucao } from './regras-resolucao.mjs';
import { problemasDoTipo } from './regras-questao.mjs';

const palavras = (t) => String(t).replace(/<[^>]+>/g, ' ').replace(/\[\[|\]\]/g, '').trim().split(/\s+/).filter(Boolean).length;
const texto = (v) => typeof v === 'string' && v.trim() !== '';
export const TIPOS_TELA = ['ideia', 'texto', 'exemplo', 'atencao', 'guiado'];

// [[ ]] bem fechado: sem aninhar, sem sobra e sem destaque vazio.
export function problemasDeDestaque(t) {
  const s = String(t ?? '');
  const sem = s.replace(/\[\[[^[\]]+\]\]/g, '');
  return /\[\[|\]\]/.test(sem) ? ['destaque [[ ]] aberto, vazio ou mal fechado'] : [];
}

function curto(p, onde, campo, valor) {
  if (!texto(valor)) p.push(`${onde}: sem "${campo}"`);
  else if (palavras(valor) > 40) p.push(`${onde}: "${campo}" com ${palavras(valor)} palavras (máximo 40)`);
}

function conferirTela(t, onde, ctx, p) {
  if (t.tipo === 'texto' || t.tipo === 'ideia') {
    curto(p, onde, 'texto', t.texto);
    if (t.figura !== undefined && ctx.validarFigura) ctx.validarFigura(t.figura).forEach((e) => p.push(`${onde}: figura: ${e}`));
  } else if (t.tipo === 'exemplo') {
    if (!texto(t.enunciado) || !Array.isArray(t.passos) || !t.passos.length) p.push(`${onde}: exemplo precisa de "enunciado" e "passos"`);
    [t.enunciado, ...(t.passos ?? [])].forEach((s) => problemasDeDestaque(s).forEach((e) => p.push(`${onde}: ${e}`)));
  } else if (t.tipo === 'atencao') {
    curto(p, onde, 'erro', t.erro);
    curto(p, onde, 'certo', t.certo);
  } else if (t.tipo === 'guiado') {
    if (!t.questao) p.push(`${onde}: guiado sem "questao"`);
    else [...problemasDoTipo(t.questao), ...problemasDaResolucao(t.questao)].forEach((e) => p.push(`${onde}: ${e}`));
    if (!texto(t.dica)) p.push(`${onde}: guiado sem "dica"`);
  } else p.push(`${onde}: tipo "${t.tipo}" não existe (ideia, exemplo, atencao ou guiado)`);
}

export function problemasDaFicha(f) {
  if (!f || typeof f !== 'object' || Array.isArray(f)) return ['"ficha" precisa ser { topicos, exemplo, cuidado }'];
  const p = [];
  if (!Array.isArray(f.topicos) || f.topicos.length < 3 || f.topicos.length > 5 || !f.topicos.every(texto)) p.push('ficha: "topicos" precisa de 3 a 5 itens');
  else f.topicos.forEach((t, i) => { if (palavras(t) > 25) p.push(`ficha: tópico ${i + 1} com ${palavras(t)} palavras (máximo 25)`); });
  if (!texto(f.exemplo?.enunciado) || !texto(f.exemplo?.resposta)) p.push('ficha: "exemplo" precisa de "enunciado" e "resposta"');
  if (!texto(f.cuidado)) p.push('ficha: sem "cuidado"');
  else if (palavras(f.cuidado) > 30) p.push(`ficha: "cuidado" com ${palavras(f.cuidado)} palavras (máximo 30)`);
  return p;
}

export function problemasDoLeiaMais(v) {
  if (!Array.isArray(v) || !v.length || v.length > 8 || !v.every(texto)) return ['"leia_mais" precisa ser uma lista de 1 a 8 parágrafos'];
  const total = v.reduce((n, t) => n + palavras(t), 0);
  const p = total > 350 ? [`"leia_mais" com ${total} palavras (máximo 350)`] : [];
  v.forEach((t) => problemasDeDestaque(t).forEach((e) => p.push(`leia_mais: ${e}`)));
  return p;
}

export function conferirLicao(l, ctx) {
  const p = [];
  if (l.leia_mais !== undefined) p.push(...problemasDoLeiaMais(l.leia_mais));
  if (!ctx.habilidades.has(l.habilidade)) p.push(`habilidade "${l.habilidade}" não está na matriz nem no indice.json`);
  if (l.habilidadeDoArquivo && l.habilidade !== l.habilidadeDoArquivo) p.push(`está no arquivo ${l.arquivo}, mas a habilidade é ${l.habilidade}`);
  if (!texto(l.id)) p.push('sem "id"');
  else if (!l.provisoria && !new RegExp(`^${l.habilidade.replace(/\./g, '\\.')}_l\\d{2}$`).test(l.id)) p.push(`ID "${l.id}" fora do padrão (ex.: ${l.habilidade}_l01)`);
  if (!texto(l.titulo)) p.push('sem "titulo"');
  if (!Array.isArray(l.telas) || !l.telas.length) return [...p, 'sem "telas"'];
  l.telas.forEach((t, i) => conferirTela(t, `tela ${i + 1}`, ctx, p));
  if (!l.provisoria) {
    if (!l.telas.some((t) => t.tipo === 'guiado')) p.push('falta a tela "guiado" (só a lição provisória pode ficar sem)');
    p.push(...problemasDaFicha(l.ficha));
  } else if (l.ficha !== undefined) p.push(...problemasDaFicha(l.ficha));
  return p;
}

// Conjunto das lições: IDs únicos (a habilidade pode ter várias lições).
export function conferirLicoes(licoes) {
  const p = [], ids = new Set();
  for (const l of licoes) {
    if (l.id && ids.has(l.id)) p.push(`lição ${l.id}: ID repetido`);
    ids.add(l.id);
  }
  return p;
}

// "leia_mais" igual em várias lições = texto colado no lugar errado (defeito de 13/12/2026, b01 a b10).
// Devolve um aviso por texto repetido em `minimo` lições ou mais.
export function leiaMaisRepetidos(licoes, minimo = 3) {
  const grupos = new Map();
  for (const l of licoes) {
    if (!Array.isArray(l.leia_mais)) continue;
    const chave = l.leia_mais.join('\n');
    grupos.set(chave, [...(grupos.get(chave) ?? []), l.id]);
  }
  return [...grupos.values()].filter((ids) => ids.length >= minimo)
    .map((ids) => `o mesmo "leia_mais" aparece em ${ids.length} lições (${ids.join(', ')}): cada lição precisa do seu`);
}
