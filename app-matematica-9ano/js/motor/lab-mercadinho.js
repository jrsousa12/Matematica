// Mercadinho (F9.3, laboratório novo na L2): compras com orçamento. p = { orcamento, q: [quantidade de cada produto] }.
// Preços inteiros, em reais. Funções puras.

import { entre, plural } from './lab-numeros.js';

export const PRODUTOS = [
  { nome: 'Caderno', um: 'caderno', varios: 'cadernos', preco: 18 }, { nome: 'Lápis', um: 'lápis', varios: 'lápis', preco: 4 },
  { nome: 'Régua', um: 'régua', varios: 'réguas', preco: 8 }, { nome: 'Compasso', um: 'compasso', varios: 'compassos', preco: 22 }
];
export const MAXIMO = 9;
export const ORCAMENTOS = [30, 60, 100];

export const gasto = (p) => p.q.reduce((s, n, i) => s + n * PRODUTOS[i].preco, 0);
export const saldo = (p) => p.orcamento - gasto(p);
export const mudar = (p, i, v) => ({ ...p, q: p.q.map((n, k) => (k === i ? entre(n + v, 0, MAXIMO) : n)) });

// "2 × 18 + 6 × 4 = 60"; com um produto só, uma quantidade, ou nada, continua sendo uma conta que se lê
export function conta(p) {
  const partes = p.q.map((n, i) => (n ? `${n} × ${PRODUTOS[i].preco}` : '')).filter(Boolean);
  return partes.length ? `${partes.join(' + ')} = ${gasto(p)}` : 'Carrinho vazio';
}

export function fraseSaldo(p) {
  const s = saldo(p);
  return s < 0 ? `Passou R$ ${-s} do orçamento.` : s === 0 ? 'Gastou tudo, sem sobrar nada.' : `${p.orcamento} − ${gasto(p)} = ${s}. Sobram R$ ${s}.`;
}

export const fraseMudou = (p) => (gasto(p) ? `Total: ${conta(p)}. ${fraseSaldo(p)}` : 'O carrinho está vazio: escolha um produto.');

const quantos = (p, i) => plural(p.q[i], PRODUTOS[i].um, PRODUTOS[i].varios);
const vazio = () => ({ q: [0, 0, 0, 0] });
const outros = (p, permitidos) => p.q.some((n, i) => n && !permitidos.includes(i));

export const DESAFIOS = [
  { texto: 'Você tem R$ 60. Compre 2 cadernos e gaste todo o resto em lápis.', comeco: { orcamento: 60, ...vazio() },
    ok: (p) => p.q.join() === '2,6,0,0',
    certo: () => '2 × 18 = 36. Sobram 60 − 36 = 24, e 24 ÷ 4 = 6 lápis.',
    errado: (p) => (outros(p, [0, 1]) ? 'Leve só cadernos e lápis.' : p.q[0] !== 2 ? `Você pôs ${quantos(p, 0)}. O pedido é de 2.`
      : `Com ${quantos(p, 1)}, a conta dá ${gasto(p)}. ${fraseSaldo(p)}`) },
  { texto: 'Gaste exatamente R$ 50, levando pelo menos 3 produtos diferentes.', comeco: { orcamento: 50, ...vazio() },
    ok: (p) => gasto(p) === 50 && p.q.filter(Boolean).length >= 3,
    certo: (p) => `${conta(p)}. Há outras compras certas.`,
    errado: (p) => (gasto(p) !== 50 ? `${conta(p)}. ${fraseSaldo(p)}` : `Deu R$ 50, mas com ${plural(p.q.filter(Boolean).length, 'produto', 'produtos')}. Precisa de pelo menos 3 diferentes.`) },
  { texto: 'Um kit tem 1 lápis e 1 régua. Com R$ 70, monte o maior número de kits.', comeco: { orcamento: 70, ...vazio() },
    ok: (p) => p.q.join() === '0,5,5,0',
    certo: () => 'Cada kit custa 4 + 8 = 12. 70 ÷ 12 dá 5 kits e sobram R$ 10.',
    errado: (p) => (outros(p, [1, 2]) ? 'O kit só tem lápis e régua.' : p.q[1] !== p.q[2] ? `Há ${quantos(p, 1)} e ${quantos(p, 2)}: os kits não fecham.`
      : saldo(p) < 0 ? fraseSaldo(p) : `Com ${plural(p.q[1], 'kit', 'kits')}, sobram R$ ${saldo(p)}. Ainda dá para montar mais.`) }
];
