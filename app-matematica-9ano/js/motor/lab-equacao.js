// Equação passo a passo (F9.6, laboratório novo na L3): o aluno escolhe a operação, que vale para os dois lados.
// p = { a, b, c, d } é a equação ax + b = cx + d, sempre com inteiros. Funções puras.

import { numero } from './lab-numeros.js';

const LIMITE = 99;
export const NUMERO = { min: 1, max: 12 };

// "2x + 6", "−x − 7", "x", "0"
export function lado(m, n) {
  const x = m === 0 ? '' : `${m === 1 ? '' : m === -1 ? '−' : numero(m)}x`;
  if (!x) return numero(n);
  return n === 0 ? x : `${x} ${n < 0 ? '−' : '+'} ${Math.abs(n)}`;
}
export const escrever = (p) => `${lado(p.a, p.b)} = ${lado(p.c, p.d)}`;

// op: '+', '-', '+x', '-x', '/' com o número n
export const nomeOp = (op, n) => ({ '+': `+ ${n}`, '-': `− ${n}`, '+x': `+ ${lado(n, 0)}`, '-x': `− ${lado(n, 0)}`, '/': `÷ ${n}` })[op];
export const OPERACOES = ['-', '+', '-x', '+x', '/'];

export function aplicar(p, op, n) {
  if (op === '/') return { a: p.a / n, b: p.b / n, c: p.c / n, d: p.d / n };
  const s = op[0] === '+' ? n : -n;
  return op[1] === 'x' ? { ...p, a: p.a + s, c: p.c + s } : { ...p, b: p.b + s, d: p.d + s };
}

// Dividir só quando tudo dá inteiro; somar até o limite; nunca apagar o x dos dois lados
export function pode(p, op, n) {
  if (op === '/') return n > 1 && [p.a, p.b, p.c, p.d].every((v) => v % n === 0);
  const r = aplicar(p, op, n);
  return Object.values(r).every((v) => Math.abs(v) <= LIMITE);
}

// Um lado é só "x" e o outro só um número
export const resolvida = (p) => (p.a === 1 && p.b === 0 && p.c === 0) || (p.c === 1 && p.d === 0 && p.a === 0);
export const solucao = (p) => (p.d - p.b) / (p.a - p.c);

export function fraseOp(antes, p, op, n) {
  const termo = lado(op[1] === 'x' ? n : 0, op[1] === 'x' ? 0 : n);
  const fez = op === '/' ? `Dividiu os dois lados por ${n}` : op[0] === '+' ? `Somou ${termo} aos dois lados` : `Tirou ${termo} dos dois lados`;
  if (resolvida(p)) return `${fez}. Pronto: ${escrever(p)}.`;
  const pecas = (q) => [q.a, q.b, q.c, q.d].filter(Boolean).length;
  return `${fez}. ${pecas(p) < pecas(antes) ? 'Um termo sumiu: está mais perto do x sozinho.' : op === '/' ? 'Os números ficaram menores.' : 'Continua equilibrada, mas nenhum termo sumiu.'}`;
}

// Sem entregar a conta: diz o que ainda está junto do x
export function oQueFalta(p) {
  if (p.a && p.c) return 'Ainda há x dos dois lados. Tire o x de um deles.';
  const [m, n] = p.a ? [p.a, p.b] : [p.c, p.d];
  if (n) return `O ${n < 0 ? '−' : '+'} ${Math.abs(n)} ainda está junto do x. Faça a operação contrária nos dois lados.`;
  return m < 0 ? 'O x está negativo. Leve o x para o outro lado, somando.' : `O x está multiplicado por ${m}. Qual operação desfaz a multiplicação?`;
}

export const EXEMPLOS = [{ a: 2, b: 6, c: 0, d: 14 }, { a: 3, b: 4, c: 0, d: 19 }, { a: 4, b: 1, c: 1, d: 10 }, { a: 5, b: -3, c: 3, d: 7 }];

const desafio = (comeco, dica) => {
  const x = solucao(comeco);
  const { a, b, c, d } = comeco;
  return { texto: `Resolva: ${escrever(comeco)}. Deixe o x sozinho.`, comeco, ok: resolvida, errado: oQueFalta,
    certo: () => `x = ${x}. ${dica} Prova: ${conferir(a, b, x)}${c ? ` e ${conferir(c, d, x)}` : ''}.` };
};
const conferir = (m, n, x) => `${m} × ${x}${n ? ` ${n < 0 ? '−' : '+'} ${Math.abs(n)}` : ''} = ${m * x + n}`;

export const DESAFIOS = [
  desafio({ a: 3, b: 5, c: 0, d: 20 }, 'Primeiro saiu o 5, depois o 3.'),
  desafio({ a: 5, b: 3, c: 2, d: 15 }, 'O x ficou de um lado só.'),
  desafio({ a: 4, b: -7, c: 2, d: 5 }, 'Para tirar o − 7, somou 7.')
];
