// Regras do campo opcional "resolucao" (F10.2, passo a passo na correção), em qualquer tipo de questão e no guiado da lição.
// Formato: "resolucao": [{ "texto": "...", "conta": "3x = 15", "figura": { molde, dados, descricao } }]  (conta e figura opcionais).
// problemasDaResolucao(q) devolve a lista de problemas (vazia = em ordem ou sem passo a passo).
import { validar } from '../../app-matematica-9ano/js/figuras/figuras.js';
import { limparEnunciado } from '../calculo/auto.mjs';
import { avaliar } from '../calculo/racional.mjs';
import { palavras, problemasDeTexto } from './regras-texto.mjs';

export const MAX_PASSOS = 6, MAX_PALAVRAS = 30, MAX_CONTA = 26; // a conta fica numa linha só, no celular de 320 px
const texto = (v) => typeof v === 'string' && v.trim() !== '';
const simples = (t) => limparEnunciado(t).replace(/[−–]/g, '-').replace(/·/g, '×');

// "3 + 4 = 7" confere? Só contas de números; com letra, raiz ou sinal de aproximado devolve null (não dá para conferir aqui).
export function contaCerta(conta) {
  const partes = simples(conta).split('=').map((p) => p.trim());
  if (partes.length < 2 || !partes.every((p) => p && /^[\d\s.,+\-×÷/()%^]+$/.test(p))) return null;
  try {
    const [a, ...resto] = partes.map(avaliar);
    return resto.every((b) => b.n === a.n && b.d === a.d);
  } catch { return false; }
}

// O número da resposta certa, quando ela é um número só (senão null: nada a conferir).
function numeroDaResposta(q) {
  const certa = q.tipo === 'numerica' ? q.resposta : Array.isArray(q.alternativas) ? q.alternativas['ABCDE'.indexOf(q.correta)] : null;
  const achados = simples(certa ?? '').match(/-?\(?\d[\d.,]*(?:\/\d+)?/g) ?? [];
  return achados.length === 1 ? achados[0].replace('(', '') : null;
}

export function problemasDaResolucao(q) {
  const r = q.resolucao;
  if (r === undefined) return [];
  if (!Array.isArray(r) || r.length < 2 || r.length > MAX_PASSOS) return [`"resolucao" precisa ser uma lista de 2 a ${MAX_PASSOS} passos`];
  const p = [];
  r.forEach((s, i) => {
    const onde = `resolucao, passo ${i + 1}`;
    if (!texto(s?.texto)) { p.push(`${onde}: sem "texto"`); return; }
    if (palavras(s.texto) > MAX_PALAVRAS) p.push(`${onde}: ${palavras(s.texto)} palavras (máximo ${MAX_PALAVRAS})`);
    problemasDeTexto(`${s.texto} ${s.conta ?? ''}`).forEach((e) => p.push(`${onde}: ${e}`));
    const estranhos = Object.keys(s).filter((k) => !['texto', 'conta', 'figura'].includes(k));
    if (estranhos.length) p.push(`${onde}: campo(s) que não existem: ${estranhos.join(', ')}`);
    if (s.conta !== undefined) {
      if (!texto(s.conta)) p.push(`${onde}: "conta" vazia`);
      else {
        const tam = limparEnunciado(s.conta).length;
        if (tam > MAX_CONTA) p.push(`${onde}: conta com ${tam} sinais (máximo ${MAX_CONTA}, para caber numa linha)`);
        if (contaCerta(s.conta) === false) p.push(`${onde}: a conta "${limparEnunciado(s.conta)}" não fecha`);
      }
    }
    if (s.figura !== undefined) {
      validar(s.figura).forEach((e) => p.push(`${onde}: figura: ${e}`));
      if (!texto(s.figura?.descricao)) p.push(`${onde}: figura sem "descricao"`);
    }
  });
  const certo = numeroDaResposta(q);
  const tudo = r.map((s) => simples(`${s?.texto ?? ''} ${s?.conta ?? ''}`)).join(' ').replace(/[()]/g, '');
  const achou = certo && new RegExp(`(^|[^\\d.,/])${certo.replace(/[.\\/]/g, '\\$&')}(?![\\d/]|[.,]\\d)`).test(tudo);
  if (certo && !achou) p.push(`resolucao: a resposta certa (${certo}) não aparece em nenhum passo`);
  return p;
}

// Linhas para as fichas de revisão.
export const linhasDaResolucao = (r = []) => r.map((s, i) => `Passo ${i + 1}: ${limparEnunciado(s.texto)}${s.conta ? ` **${limparEnunciado(s.conta)}**` : ''}`
  + (s.figura ? ` [figura \`${s.figura.molde}\`: ${s.figura.descricao}]` : ''));
