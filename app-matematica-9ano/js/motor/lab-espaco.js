// Espaço amostral (F9.7, laboratório novo na L4): marcar os resultados de um evento. p = { experimento, marcados: [índices] }.
// Funções puras.

import { mdc, numero, plural } from './lab-numeros.js';

const FACES = [1, 2, 3, 4, 5, 6];
const pares = (a, b) => a.flatMap((x) => b.map((y) => [x, y]));
// colunas: quantos resultados por linha na tela. nome(r) é lido em voz alta e curto(r) aparece no botão (C = cara, K = coroa)
export const EXPERIMENTOS = {
  moedas: { nome: '2 moedas', colunas: 2, resultados: pares(['C', 'K'], ['C', 'K']) },
  dado: { nome: '1 dado', colunas: 3, resultados: FACES.map((f) => [f]) },
  moedadado: { nome: 'Moeda e dado', colunas: 6, resultados: pares(['C', 'K'], FACES) },
  dados: { nome: '2 dados', colunas: 6, resultados: pares(FACES, FACES) }
};
const FALA = { C: 'cara', K: 'coroa' };
export const nomeResultado = (r) => r.map((v) => FALA[v] ?? v).join(' e ');

export const total = (p) => EXPERIMENTOS[p.experimento].resultados.length;
export const alternar = (p, i) => ({ ...p, marcados: p.marcados.includes(i) ? p.marcados.filter((x) => x !== i) : [...p.marcados, i].sort((a, b) => a - b) });

// "3/12 = 1/4 = 25%" (≈ quando a porcentagem não é exata)
export function probabilidade(n, t) {
  const g = mdc(n, t);
  const simples = n && g > 1 ? ` = ${n / g}/${t / g}` : '';
  return `${n}/${t}${simples} ${(n * 1000) % t ? '≈' : '='} ${numero((n * 100) / t, 1)}%`;
}

export function fraseMudou(p) {
  const n = p.marcados.length; const t = total(p);
  if (n === 0) return 'Nenhum marcado: evento impossível, probabilidade 0.';
  if (n === t) return `Todos os ${t} marcados: evento certo, probabilidade 1, ou 100%.`;
  return `${plural(n, 'favorável', 'favoráveis')} em ${t} possíveis: ${probabilidade(n, t)}.`;
}

const desafio = (experimento, texto, serve, certo) => {
  const { resultados } = EXPERIMENTOS[experimento];
  const alvo = resultados.map((r, i) => (serve(r) ? i : -1)).filter((i) => i >= 0);
  return { texto, comeco: { experimento, marcados: [] },
    ok: (p) => p.marcados.join() === alvo.join(),
    certo: () => `${certo} Probabilidade: ${probabilidade(alvo.length, resultados.length)}.`,
    errado: (p) => {
      if (!p.marcados.length) return 'Toque nos resultados que servem.';
      const intruso = p.marcados.find((i) => !alvo.includes(i));
      if (intruso !== undefined) return `O resultado "${nomeResultado(resultados[intruso])}" não serve. Leia o pedido de novo.`;
      return 'Todos os marcados servem, mas ainda falta resultado. Procure de um jeito organizado, sem pular nenhum.';
    } };
};

const cara = (r) => r.includes('C');
export const DESAFIOS = [
  desafio('moedas', 'Lançando 2 moedas, marque todos os resultados com pelo menos uma cara.', cara,
    '"Pelo menos uma" inclui duas caras. Cara e coroa é diferente de coroa e cara.'),
  desafio('moedadado', 'Lançando uma moeda e um dado, marque: cara e número par.', (r) => cara(r) && r[1] % 2 === 0,
    'São cara com 2, com 4 e com 6.'),
  desafio('dados', 'Lançando 2 dados, marque todos os resultados com soma 8.', (r) => r[0] + r[1] === 8,
    'São 2 e 6, 3 e 5, 4 e 4, 5 e 3, 6 e 2.')
];
