// Simulador de sorte (F9.8, laboratório novo na L4): a frequência se aproxima da probabilidade. p = { objeto, vezes, certos, linha,
// palpite }; linha guarda [vezes, certos] ao longo do caminho, para o gráfico. O sorteio entra por fora: funções puras.

import { entre, numero } from './lab-numeros.js';

export const OBJETOS = {
  moeda: { nome: 'Moeda', evento: 'cara', chance: 2, fracao: '1/2' },
  dado: { nome: 'Dado', evento: 'o 6', chance: 6, fracao: '1/6' }
};
export const MAXIMO = 5000;
export const PALPITE = { min: 0, max: 60, passo: 5 };

export const zerar = (objeto) => ({ objeto, vezes: 0, certos: 0, linha: [], palpite: 0 });
export const teorica = (p) => 100 / OBJETOS[p.objeto].chance;
export const frequencia = (p) => (p.vezes ? (p.certos * 100) / p.vezes : 0);

// Pontos do gráfico: todos até 100 lançamentos, depois de 10 em 10 e, acima de 1.000, de 50 em 50. O começo, que pula mais, fica inteiro
const guarda = (v) => v % (v <= 100 ? 1 : v <= 1000 ? 10 : 50) === 0;

// Lança k vezes (até o limite). sorteio() devolve de 0 a 1, como Math.random
export function lancar(p, k, sorteio) {
  let { vezes, certos } = p; const linha = p.linha.filter(([v]) => guarda(v));
  for (let i = 0; i < k && vezes < MAXIMO; i++) {
    vezes++;
    if (sorteio() * OBJETOS[p.objeto].chance < 1) certos++;
    if (guarda(vezes) || i === k - 1) linha.push([vezes, certos]);
  }
  return { ...p, vezes, certos, linha };
}

export const mudarPalpite = (p, v) => ({ ...p, palpite: entre(p.palpite + v * PALPITE.passo, PALPITE.min, PALPITE.max) });

const porcento = (v) => `${numero(v, 1)}%`;
export function fraseMudou(p) {
  const { evento, fracao } = OBJETOS[p.objeto];
  if (!p.vezes) return `A probabilidade de sair ${evento} é ${fracao}. Lance e veja o que acontece.`;
  const longe = Math.abs(frequencia(p) - teorica(p));
  const dica = p.vezes < 50 ? 'Com poucos lançamentos, a linha pula muito.' : longe < 3 ? 'Com muitos, a linha chega perto da tracejada.' : 'Lance mais: a linha tende a se aproximar da tracejada.';
  return `Saiu ${evento} em ${numero(p.certos)} de ${numero(p.vezes)}: ${porcento(frequencia(p))}. ${dica}`;
}

// Compara o número como o aluno o lê na tela (1 casa), com os limites escritos no pedido
const entreLimites = (minimo, de, ate) => (p) => { const f = Math.round(frequencia(p) * 10) / 10; return p.vezes >= minimo && f >= de && f <= ate; };
const faltaPerto = (minimo) => (p) => (p.vezes < minimo ? `Foram ${numero(p.vezes)} lançamentos. Faça pelo menos ${minimo}.`
  : `A frequência está em ${porcento(frequencia(p))}. Lance mais e veja a linha se aproximar da tracejada.`);

export const DESAFIOS = [
  { texto: 'Lance a moeda 100 vezes ou mais, até a cara ficar entre 45% e 55%.', comeco: zerar('moeda'), modo: 'lancar',
    ok: entreLimites(100, 45, 55), errado: faltaPerto(100),
    certo: (p) => `Saiu cara em ${porcento(frequencia(p))} dos ${numero(p.vezes)} lançamentos, perto dos 50% esperados.` },
  { texto: 'Um dado será lançado 60 vezes. Quantas vezes você espera que saia o 6? Dê o seu palpite.', comeco: zerar('dado'), modo: 'palpite',
    ok: (p) => p.palpite === 10,
    certo: () => 'O 6 é 1 das 6 faces: 60 ÷ 6 = 10. Na prática pode sair um pouco mais ou um pouco menos.',
    errado: (p) => `${p.palpite} em 60 ${p.palpite < 10 ? 'é pouco' : 'é muito'}. O 6 é uma das 6 faces, e todas têm a mesma chance.` },
  { texto: 'Lance o dado 300 vezes ou mais, até o 6 ficar entre 13,7% e 19,7%.', comeco: zerar('dado'), modo: 'lancar',
    ok: entreLimites(300, 13.7, 19.7), errado: faltaPerto(300),
    certo: (p) => `O 6 saiu em ${porcento(frequencia(p))} dos ${numero(p.vezes)} lançamentos. A probabilidade é 1/6, cerca de 16,7%.` }
];
