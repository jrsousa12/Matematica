// Pizza das frações (F9.1, laboratório novo na L1): contas, frases e desafios. Pizza = { n: fatias com pizza, d: total }.
// Toda comparação é feita com inteiros (multiplicação em cruz), nunca com decimal arredondado. Funções puras.

export const MINIMO = 2;
export const MAXIMO = 12;

const mdc = (a, b) => (b ? mdc(b, a % b) : a);
const numero = (v, casas) => v.toLocaleString('pt-BR', { maximumFractionDigits: casas });
const entre = (v, a, b) => Math.max(a, Math.min(v, b));
export const fracao = (p) => `${p.n}/${p.d}`;

// Mudar o total nunca deixa mais fatias com pizza do que cabem
export function ajustar(n, d) {
  const total = entre(d, MINIMO, MAXIMO);
  return { n: entre(n, 0, total), d: total };
}

// "= 0,75" quando é exato e "≈ 0,333" quando foi arredondado
const comSinal = (p, fator, casas) => `${(p.n * fator * 10 ** casas) % p.d ? '≈' : '='} ${numero((p.n * fator) / p.d, casas)}`;
export const emDecimal = (p) => comSinal(p, 1, 3);
export const emPorcento = (p) => `${comSinal(p, 100, 1)}%`;
const porcento = (p) => emPorcento(p).replace('= ', '').replace('≈ ', 'cerca de ');

export function sinal(a, b) {
  const c = a.n * b.d - b.n * a.d;
  return c > 0 ? '>' : c < 0 ? '<' : '=';
}

export const podeCortar = (p) => p.d * 2 <= MAXIMO;
export const cortarAoMeio = (p) => ({ n: p.n * 2, d: p.d * 2 });
export const fraseCorte = (antes, depois) => `${fracao(antes)} = ${fracao(depois)}. Multiplicou em cima e embaixo por 2, e a quantidade de pizza não mudou.`;

export function fraseComparar(a, b) {
  const s = sinal(a, b);
  if (s === '=') return `${fracao(a)} e ${fracao(b)} são equivalentes: a mesma quantidade de pizza.`;
  return `${fracao(a)} é ${s === '>' ? 'maior' : 'menor'} que ${fracao(b)}: a pizza ${s === '>' ? 'da esquerda' : 'da direita'} tem mais.`;
}

// "O que mudou?" depois de um toque
export function fraseMudou(antes, p) {
  if (p.d > antes.d) return `Mais fatias no total, cada uma ficou menor: agora vale 1/${p.d} da pizza.`;
  if (p.d < antes.d) return `Menos fatias no total, cada uma ficou maior: agora vale 1/${p.d} da pizza.`;
  if (p.n === 0) return 'Sem nenhuma fatia, a fração vale 0.';
  if (p.n === p.d) return `${fracao(p)} é a pizza inteira: vale 1, ou 100%.`;
  const g = mdc(p.n, p.d);
  return g > 1 ? `${fracao(p)} é a mesma quantidade que ${p.n / g}/${p.d / g}.` : `Cada fatia vale 1/${p.d}. Com ${p.n}, você tem ${fracao(p)}.`;
}

// Fatia debaixo do dedo (1 a d). x e y contados do centro da pizza; a 1ª fatia começa no alto e segue o relógio.
export function fatiaNoPonto(x, y, d) {
  const volta = 2 * Math.PI;
  return Math.min(d, Math.floor((((Math.atan2(x, -y) + volta) % volta) / volta) * d) + 1);
}

// Tocar na única fatia que sobrou tira a fatia (senão o 0 não se alcança com o dedo)
export const aoTocar = (p, fatia) => (fatia === 1 && p.n === 1 ? 0 : fatia);
// Arrastando: passar pelo alto da pizza não salta de cheia para vazia
export const salto = (de, para, d) => Math.abs(para - de) > d / 2;

const COMECO = { n: 1, d: 4 };

// texto do pedido; ok(p); certo(p) e errado(p) explicam sem entregar a resposta
export const DESAFIOS = [
  { texto: 'Deixe a pizza em 75%.', comeco: { n: 2, d: 4 },
    ok: (p) => p.n * 4 === p.d * 3,
    certo: (p) => `${fracao(p)} é 75%: três quartos da pizza.`,
    errado: (p) => `Sua pizza está em ${porcento(p)}. ${p.d % 4 ? 'Com esse total de fatias não dá 75%. Tente outro total.' : p.n * 4 < p.d * 3 ? 'Falta pôr fatias.' : 'Tem fatias demais.'}` },
  { texto: 'Monte uma fração igual a 2/3, com 12 fatias no total.', comeco: COMECO,
    ok: (p) => p.n === 8 && p.d === 12,
    certo: () => '2/3 = 8/12: multiplicou em cima e embaixo por 4. A quantidade de pizza é a mesma.',
    errado: (p) => (p.d !== 12 ? `O total está em ${p.d}. Deixe em 12 fatias.` : `${fracao(p)} é ${p.n < 8 ? 'menos' : 'mais'} que 2/3. Por quanto o 3 foi multiplicado para virar 12? Faça o mesmo com o 2.`) },
  { texto: 'Monte uma fração maior que 1/2 e menor que 3/4.', comeco: COMECO,
    ok: (p) => p.n * 2 > p.d && p.n * 4 < p.d * 3,
    certo: (p) => `${fracao(p)} fica entre 50% e 75%. Há outras respostas certas.`,
    errado: (p) => `${fracao(p)} é ${porcento(p)}. Precisa ficar entre 50% e 75%, sem ser igual a nenhum dos dois.` }
];
