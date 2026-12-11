// Simulado por código (Fase 4, parte 4b). Funções puras, sem banco.
// O professor gera um código "S-XXXX-XXXX" (8 símbolos do mesmo alfabeto da liberação = 40 bits):
//   bimestre (2 bits) | habilidades do bimestre (17 bits, uma por posição na ordem do ano)
//   | quantidade (3 bits: 5 a 40, de 5 em 5) | semente (10 bits) | conferência (8 bits), com os 32 primeiros misturados pela conferência.
// A prova sai só do conteúdo (nunca do histórico do aluno): mesmo código + mesmo conteúdo = mesma prova em todo celular.
// O painel (Fase 5) e ferramentas/gerar-codigo-simulado.mjs usam criarCodigoSimulado() deste arquivo.

import { ALFABETO, ordenarHabilidades } from './liberacao.js';
import { montarMiniSimulado } from './simulado.js';

export const MAX_HABILIDADES = 17;
export const QUANTIDADES = [5, 10, 15, 20, 25, 30, 35, 40];
export const MAX_SEMENTE = 1023;

function conferencia(payload) {
  let h = Math.imul(payload ^ (payload >>> 15), 0x2c1b3c6d);
  h = Math.imul(h ^ (h >>> 12), 0x297a2d39);
  return (h ^ (h >>> 15)) & 255;
}
// Embaralha os bits pela conferência, para códigos parecidos não saírem com o começo igual.
const mistura = (c) => Math.imul(c + 1, 0x9e3779b1) >>> 0;

// Habilidades de um bimestre, na ordem do ano (a posição de cada uma é o seu bit no código).
export function habilidadesDoBimestre(habilidades, bimestre) {
  return ordenarHabilidades(habilidades).filter((h) => h.bimestre === bimestre).map((h) => h.codigo);
}

// Máscara (número) das habilidades escolhidas, pela posição delas no bimestre.
export function mascaraDe(habilidades, bimestre, escolhidas) {
  const doBim = habilidadesDoBimestre(habilidades, bimestre);
  let m = 0;
  for (const c of escolhidas) {
    const i = doBim.indexOf(c);
    if (i < 0) throw new RangeError(`habilidade ${c} não é do ${bimestre}º bimestre`);
    if (i >= MAX_HABILIDADES) throw new RangeError(`o código guarda só ${MAX_HABILIDADES} habilidades por bimestre`);
    m |= 1 << i;
  }
  return m;
}

// Cria o código. mascara: bits das habilidades (ver mascaraDe); quantidade: 5 a 40, de 5 em 5; semente: 0 a 1023.
export function criarCodigoSimulado({ bimestre, mascara, quantidade, semente }) {
  if (![1, 2, 3, 4].includes(bimestre)) throw new RangeError('bimestre fora de 1 a 4');
  if (!Number.isInteger(mascara) || mascara <= 0 || mascara >= 2 ** MAX_HABILIDADES) throw new RangeError('escolha ao menos uma habilidade');
  const q = QUANTIDADES.indexOf(quantidade);
  if (q < 0) throw new RangeError('quantidade deve ser 5 a 40, de 5 em 5');
  if (!Number.isInteger(semente) || semente < 0 || semente > MAX_SEMENTE) throw new RangeError('semente fora de 0 a 1023');
  const payload = (((((bimestre - 1) << 17) | mascara) << 3 | q) << 10 | semente) >>> 0;
  const conf = conferencia(payload);
  let valor = ((payload ^ mistura(conf)) >>> 0) * 256 + conf;
  let s = '';
  for (let i = 0; i < 8; i++) { s = ALFABETO[valor % 32] + s; valor = Math.floor(valor / 32); }
  return `S-${s.slice(0, 4)}-${s.slice(4)}`;
}

// Lê o que o aluno digitou (aceita minúsculas, espaços e a falta dos tracinhos e do "S").
// Devolve { valido, codigo, bimestre, mascara, quantidade, semente }.
export function lerCodigoSimulado(texto) {
  let t = String(texto ?? '').toUpperCase().replace(/[\s-]/g, '');
  if (t.length === 9 && t[0] === 'S') t = t.slice(1);
  if (t.length !== 8 || [...t].some((c) => !ALFABETO.includes(c))) return { valido: false };
  let valor = 0;
  for (const c of t) valor = valor * 32 + ALFABETO.indexOf(c);
  const conf = valor % 256;
  const payload = (Math.floor(valor / 256) ^ mistura(conf)) >>> 0;
  if (conf !== conferencia(payload)) return { valido: false };
  const semente = payload & 1023;
  const quantidade = QUANTIDADES[(payload >>> 10) & 7];
  const mascara = (payload >>> 13) & (2 ** MAX_HABILIDADES - 1);
  const bimestre = (payload >>> 30) + 1;
  if (!mascara) return { valido: false };
  return { valido: true, codigo: criarCodigoSimulado({ bimestre, mascara, quantidade, semente }), bimestre, mascara, quantidade, semente };
}

// Habilidades do código no conteúdo deste celular. faltando > 0: o conteúdo é mais velho que o do professor.
export function habilidadesDoCodigo(lido, habilidades) {
  const doBim = habilidadesDoBimestre(habilidades, lido.bimestre);
  const codigos = [];
  let faltando = 0;
  for (let i = 0; i < MAX_HABILIDADES; i++) {
    if (!(lido.mascara & (1 << i))) continue;
    if (doBim[i]) codigos.push(doBim[i]); else faltando += 1;
  }
  return { codigos, faltando };
}

// Sorteio repetível (mulberry32): a mesma semente dá a mesma sequência em qualquer celular.
export function sorteio(semente) {
  let a = (semente * 2654435761 + 0x9e3779b9) >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = Math.imul(a ^ (a >>> 15), 1 | a);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

// Monta a prova do código: { itens, habilidades, faltando, aviso } ou null (código inválido ou sem questão).
// Usa só o conteúdo (questões ordenadas pelo id), sem domínio nem respostas do aluno. Diagnóstica nunca entra.
export function montarSimuladoCodigo({ questoes, habilidades }, texto) {
  const lido = typeof texto === 'string' ? lerCodigoSimulado(texto) : texto;
  if (!lido?.valido) return null;
  const { codigos, faltando } = habilidadesDoCodigo(lido, habilidades);
  const comQuestao = new Set(questoes.filter((q) => q.ativa !== false && q.uso !== 'diagnostica').map((q) => q.habilidade));
  const semQuestao = codigos.filter((c) => !comQuestao.has(c)).length;
  const ordenadas = [...questoes].sort((a, b) => (a.id < b.id ? -1 : a.id > b.id ? 1 : 0));
  const estado = { questoes: ordenadas, habilidades, liberadas: codigos.map((codigo) => ({ codigo })), dominio: [], fila: [], respostas: [] };
  const prova = montarMiniSimulado(estado, sorteio(lido.semente), lido.quantidade);
  if (!prova) return null;
  // Habilidade que o celular nem conhece = conteúdo velho. Habilidade conhecida e ainda sem questão só fica fora da prova.
  const aviso = faltando > 0 ? 'Atualize o app com internet antes do simulado: faltam habilidades deste código.' : null;
  return { ...prova, codigo: lido.codigo, bimestre: lido.bimestre, faltando, semQuestao, aviso };
}
