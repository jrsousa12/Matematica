// Plano cartesiano (F9.5, laboratório novo na L6): dois pontos, ponto médio e distância. p = { a: [x, y], b: [x, y] }.
// Funções puras.

import { entre, numero } from './lab-numeros.js';

export const LIMITE = 6;
export const mover = (p, qual, x, y) => ({ ...p, [qual]: [entre(x, -LIMITE, LIMITE), entre(y, -LIMITE, LIMITE)] });
export const par = ([x, y]) => `(${numero(x, 1)}, ${numero(y, 1)})`;
export const medio = ({ a, b }) => [(a[0] + b[0]) / 2, (a[1] + b[1]) / 2];
export const lados = ({ a, b }) => [Math.abs(b[0] - a[0]), Math.abs(b[1] - a[1])];
const quadrado = (p) => { const [h, v] = lados(p); return h * h + v * v; };

export function distancia(p) {
  const q = quadrado(p); const d = Math.sqrt(q);
  return Number.isInteger(d) ? `${d}` : `√${q} ≈ ${numero(d, 2)}`;
}

export function fraseMudou(p) {
  const [h, v] = lados(p);
  if (!h && !v) return 'A e B estão no mesmo lugar: a distância é 0.';
  if (!h || !v) return `Os pontos estão na mesma ${h ? 'linha horizontal' : 'linha vertical'}: é só contar, ${h || v}.`;
  return `De A até B: ${h} na horizontal e ${v} na vertical. Pitágoras: ${h}² + ${v}² = ${quadrado(p)}, e a distância é ${distancia(p)}.`;
}

export const DESAFIOS = [
  { texto: 'Leve B até o simétrico de A em relação ao eixo y (o eixo em pé).', comeco: { a: [-3, 2], b: [1, -4] },
    ok: ({ b }) => b[0] === 3 && b[1] === 2,
    certo: () => 'No espelho do eixo y, só o sinal do x muda: de (−3, 2) para (3, 2).',
    errado: ({ b }) => (b[0] === -3 && b[1] === -2 ? 'Esse é o simétrico em relação ao eixo x. O espelho agora é o eixo y.' : `B está em ${par(b)}. Imagine um espelho no eixo y: A e B ficam na mesma altura e à mesma distância dele.`) },
  { texto: 'Leve B até um lugar em que o ponto médio de A e B seja (0, 3).', comeco: { a: [-4, 1], b: [2, -1] },
    ok: ({ b }) => b[0] === 4 && b[1] === 5,
    certo: () => '(−4 + 4) ÷ 2 = 0 e (1 + 5) ÷ 2 = 3. O ponto médio é a média das coordenadas.',
    errado: (p) => `Agora o ponto médio é ${par(medio(p))}. O caminho de A até o meio é igual ao do meio até B.` },
  { texto: 'Deixe B a 5 unidades de A, sem ficar na mesma linha nem na mesma coluna.', comeco: { a: [-2, -1], b: [0, 0] },
    ok: (p) => quadrado(p) === 25 && lados(p).every(Boolean),
    certo: (p) => `${lados(p).join(' e ')} são os catetos: ${lados(p).map((v) => `${v}²`).join(' + ')} = 25, e √25 = 5. Há outros lugares certos.`,
    errado: (p) => (lados(p).every(Boolean) ? `A distância agora é ${distancia(p)}. Procure dois catetos com quadrados que somem 25.` : 'B está na mesma linha ou coluna de A. Ande nos dois sentidos.') }
];
