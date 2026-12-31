// Revisão com código (31/12/2026). Funções puras, sem banco. O professor escolhe até 6 habilidades de qualquer bimestre.
// Código "R-XXXX-XXXX-XXX" (11 símbolos, o mesmo alfabeto da liberação):
//   6 posições de habilidade (6 bits cada: lugar na ordem do ano + 1; 0 = vaga) | quantidade (2 bits)
//   | semente (8 bits) | conferência (8 bits), com o resto misturado pela conferência.
// As questões saem só do conteúdo: mesmo código + mesmo conteúdo = mesma revisão em todo celular e no painel.

import { ALFABETO, ordenarHabilidades } from './liberacao.js';
import { montarMiniSimulado } from './simulado.js';
import { sorteio } from './codigo-simulado.js';

export const MAX_HABILIDADES = 6;
export const QUANTIDADES = [5, 10, 15, 20];
export const MAX_SEMENTE = 255;
const BITS = 46n;

const ordem = (habilidades) => ordenarHabilidades(habilidades).map((h) => h.codigo);

function conferencia(payload) {
  let h = 0x2c1b3c6d;
  for (let v = payload; v > 0n; v >>= 16n) h = Math.imul(h ^ Number(v & 0xffffn), 0x297a2d39);
  return (h ^ (h >>> 15)) & 255;
}
// Embaralha os bits pela conferência, para códigos parecidos não saírem com o começo igual.
const mistura = (c) => (BigInt(c + 1) * 0x9e3779b97f4bn) & ((1n << BITS) - 1n);

// Lugares (na ordem do ano) das habilidades escolhidas.
export function posicoesDe(habilidades, escolhidas) {
  const todas = ordem(habilidades);
  return escolhidas.map((c) => {
    const i = todas.indexOf(c);
    if (i < 0) throw new RangeError(`habilidade ${c} não existe`);
    return i;
  });
}

export function criarCodigoRevisao({ posicoes, quantidade, semente }) {
  const p = [...new Set(posicoes)].sort((a, b) => a - b);
  if (!p.length || p.length > MAX_HABILIDADES) throw new RangeError('escolha de 1 a 6 habilidades');
  if (p.some((i) => !Number.isInteger(i) || i < 0 || i > 62)) throw new RangeError('habilidade fora do alcance do código');
  const q = QUANTIDADES.indexOf(quantidade);
  if (q < 0) throw new RangeError('quantidade deve ser 5, 10, 15 ou 20');
  if (!Number.isInteger(semente) || semente < 0 || semente > MAX_SEMENTE) throw new RangeError('semente fora de 0 a 255');
  let payload = 0n;
  for (let k = 0; k < MAX_HABILIDADES; k++) payload = (payload << 6n) | BigInt(k < p.length ? p[k] + 1 : 0);
  payload = (((payload << 2n) | BigInt(q)) << 8n) | BigInt(semente);
  const conf = conferencia(payload);
  let valor = ((payload ^ mistura(conf)) << 8n) | BigInt(conf);
  let s = '';
  for (let i = 0; i < 11; i++) { s = ALFABETO[Number(valor % 32n)] + s; valor /= 32n; }
  return `R-${s.slice(0, 4)}-${s.slice(4, 8)}-${s.slice(8)}`;
}

// Lê o que o aluno digitou (aceita minúsculas, espaços e a falta dos tracinhos e do "R").
// Devolve { valido, codigo, posicoes, quantidade, semente }.
export function lerCodigoRevisao(texto) {
  let t = String(texto ?? '').toUpperCase().replace(/[\s-]/g, '');
  if (t.length === 12 && t[0] === 'R') t = t.slice(1);
  if (t.length !== 11 || [...t].some((c) => !ALFABETO.includes(c))) return { valido: false };
  let valor = 0n;
  for (const c of t) valor = valor * 32n + BigInt(ALFABETO.indexOf(c));
  const conf = Number(valor & 255n);
  const payload = (valor >> 8n) ^ mistura(conf);
  if (payload >= (1n << BITS) || conf !== conferencia(payload)) return { valido: false };
  const semente = Number(payload & 255n);
  const quantidade = QUANTIDADES[Number((payload >> 8n) & 3n)];
  const posicoes = [];
  for (let k = MAX_HABILIDADES - 1; k >= 0; k--) {
    const v = Number((payload >> (10n + BigInt(6 * k))) & 63n);
    if (v) posicoes.push(v - 1);
  }
  if (!posicoes.length) return { valido: false };
  return { valido: true, codigo: criarCodigoRevisao({ posicoes, quantidade, semente }), posicoes, quantidade, semente };
}

// Monta a revisão do código: { itens, habilidades, codigo, aviso } ou null (código inválido ou sem questão).
export function montarRevisao({ questoes, habilidades }, texto) {
  const lido = typeof texto === 'string' ? lerCodigoRevisao(texto) : texto;
  if (!lido?.valido) return null;
  const todas = ordem(habilidades);
  const codigos = lido.posicoes.map((i) => todas[i]).filter(Boolean);
  const ordenadas = [...questoes].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const estado = { questoes: ordenadas, habilidades, liberadas: codigos.map((codigo) => ({ codigo })), dominio: [], fila: [], respostas: [] };
  const prova = montarMiniSimulado(estado, sorteio(lido.semente), lido.quantidade);
  if (!prova) return null;
  const aviso = codigos.length < lido.posicoes.length ? 'Atualize o app com internet: faltam habilidades deste código.' : null;
  return { itens: prova.itens.map((i) => ({ ...i, origem: 'treino' })), habilidades: prova.habilidades, codigo: lido.codigo, aviso };
}
