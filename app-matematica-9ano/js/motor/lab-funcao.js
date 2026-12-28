// Gráfico de função (F9.9, laboratório novo na L6): reta e parábola. p = { tipo, a, b, c }: na reta f(x) = ax + b (c não vale);
// na parábola f(x) = ax² + bx + c, com a diferente de 0. Funções puras.

import { entre, numero } from './lab-numeros.js';

export const TIPOS = [['reta', 'Reta'], ['parabola', 'Parábola']];
export const LIMITES = { a: 3, b: 6, c: 6 };
export const chaves = (tipo) => (tipo === 'reta' ? ['a', 'b'] : ['a', 'b', 'c']);
export const valor = (p, x) => (p.tipo === 'reta' ? p.a * x + p.b : p.a * x * x + p.b * x + p.c);
export const corteY = (p) => (p.tipo === 'reta' ? p.b : p.c);

// v: 1 ou -1. Na parábola o a pula o 0, senão ela viraria reta
export function mudar(p, chave, v) {
  let novo = p[chave] + v;
  if (chave === 'a' && p.tipo === 'parabola' && novo === 0) novo += v;
  return { ...p, [chave]: entre(novo, -LIMITES[chave], LIMITES[chave]) };
}
export const trocarTipo = (p, tipo) => ({ ...p, tipo, a: tipo === 'parabola' && p.a === 0 ? 1 : p.a });
// Arrastar o gráfico para cima ou para baixo muda onde ele corta o eixo y
export const subir = (p, y) => { const k = p.tipo === 'reta' ? 'b' : 'c'; return { ...p, [k]: entre(y, -LIMITES[k], LIMITES[k]) }; };

export function lei(p) {
  const termos = p.tipo === 'reta' ? [[p.a, 'x'], [p.b, '']] : [[p.a, 'x²'], [p.b, 'x'], [p.c, '']];
  const texto = termos.filter(([v]) => v).map(([v, x], i) => {
    const m = x && Math.abs(v) === 1 ? '' : Math.abs(v);
    return `${i ? (v < 0 ? ' − ' : ' + ') : v < 0 ? '−' : ''}${m}${x}`;
  }).join('');
  return `f(x) = ${texto || '0'}`;
}

export const delta = (p) => p.b * p.b - 4 * p.a * p.c;
// Onde corta o eixo x, em ordem. Na reta com a = 0 não há um lugar só
export function raizes(p) {
  if (p.tipo === 'reta') return p.a ? [-p.b / p.a || 0] : [];
  const d = delta(p);
  if (d < 0) return [];
  const [x1, x2] = [-1, 1].map((s) => (-p.b + s * Math.sqrt(d)) / (2 * p.a) || 0).sort((m, n) => m - n);
  return d === 0 ? [x1] : [x1, x2];
}
export const vertice = (p) => { const x = -p.b / (2 * p.a) || 0; return [x, valor(p, x)]; };
const aprox = (v) => numero(v, 2);
export const textoRaizes = (p) => (lei(p) === 'f(x) = 0' ? 'em todos os pontos' : raizes(p).map(aprox).join(' e ') || 'não há');

export function fraseMudou(antes, p) {
  if (p.tipo !== antes.tipo) return p.tipo === 'reta' ? 'Sem x², o gráfico é uma reta.' : 'Com x², o gráfico é uma parábola.';
  if (p.a !== antes.a) {
    if (p.tipo === 'reta') return p.a === 0 ? 'a = 0: a reta fica deitada, f(x) é sempre o mesmo valor.' : `a = ${numero(p.a)}: a cada 1 para a direita, a reta ${p.a > 0 ? 'sobe' : 'desce'} ${Math.abs(p.a)}.`;
    return `a = ${numero(p.a)}: abre para ${p.a > 0 ? 'cima' : 'baixo'}. Quanto mais longe do 0 o a, mais fechada fica.`;
  }
  if (corteY(p) !== corteY(antes)) return `Corta o eixo y em ${numero(corteY(p))}: é o valor de f(0).${p.tipo === 'reta' ? '' : ` Raízes: ${textoRaizes(p)}.`}`;
  return `b = ${numero(p.b)}: o vértice foi para x = ${aprox(vertice(p)[0])}. Δ = ${numero(delta(p))}: ${['nenhuma raiz real', 'uma raiz', 'duas raízes'][raizes(p).length]}.`;
}

export const DESAFIOS = [
  { texto: 'Monte a reta que corta o eixo y em 3 e desce 2 a cada passo para a direita.', comeco: { tipo: 'reta', a: 1, b: 0, c: 0 },
    ok: (p) => p.a === -2 && p.b === 3,
    certo: () => 'f(x) = −2x + 3. O b é onde corta o eixo y, e o a diz quanto sobe ou desce.',
    errado: (p) => (p.b !== 3 ? `A sua reta corta o eixo y em ${numero(p.b)}.` : `A sua reta ${p.a > 0 ? `sobe ${p.a} a cada passo` : p.a < 0 ? `desce ${-p.a} a cada passo` : 'fica deitada'}.`) },
  { texto: 'Monte a reta que passa pelos pontos (0, −1) e (2, 5).', comeco: { tipo: 'reta', a: 1, b: 1, c: 0 }, pontos: [[0, -1], [2, 5]],
    ok: (p) => p.a === 3 && p.b === -1,
    certo: () => 'De x = 0 a x = 2, o y subiu 6: são 3 por passo. f(x) = 3x − 1.',
    errado: (p) => (valor(p, 0) !== -1 ? `Em x = 0, a sua reta está em ${numero(valor(p, 0))}, e devia estar em −1.` : `Passa em (0, −1), mas em x = 2 está em ${numero(valor(p, 2))}, e devia estar em 5.`) },
  { texto: 'Monte uma parábola que corta o eixo x em 1 e em 3.', comeco: { tipo: 'parabola', a: 1, b: 0, c: 0 },
    ok: (p) => raizes(p).join() === '1,3',
    certo: (p) => `${lei(p)}. Vem de ${p.a === 1 ? '' : p.a === -1 ? '−' : numero(p.a)}(x − 1)(x − 3), que dá 0 quando x é 1 ou 3.`,
    errado: (p) => `Raízes agora: ${textoRaizes(p)}. Com a = 1, a soma das raízes é o contrário do b, e o produto é o c.` }
];
