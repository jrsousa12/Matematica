// Barras e reta numérica (F9.12, laboratório novo na L4): média, mediana e moda de 5 valores de 0 a 10. p = { valores }.
// Funções puras.

import { entre, numero } from './lab-numeros.js';

export const MAXIMO = 10;
export const mudar = (p, i, v) => ({ valores: p.valores.map((x, k) => (k === i ? entre(v, 0, MAXIMO) : x)) });
export const ordenar = (p) => [...p.valores].sort((a, b) => a - b);
export const soma = (p) => p.valores.reduce((a, b) => a + b, 0);
export const media = (p) => soma(p) / p.valores.length;
export const mediana = (p) => ordenar(p)[(p.valores.length - 1) / 2]; // sempre 5 valores: há um do meio

// Todas as modas, em ordem; [] quando nenhum valor se repete
export function modas(p) {
  const vezes = new Map();
  p.valores.forEach((v) => vezes.set(v, (vezes.get(v) ?? 0) + 1));
  const maior = Math.max(...vezes.values());
  return maior === 1 ? [] : [...vezes].filter(([, n]) => n === maior).map(([v]) => v).sort((a, b) => a - b);
}
export const textoModa = (p) => modas(p).join(' e ') || 'não há';

export function fraseMudou(antes, p) {
  const [m0, m1] = [mediana(antes), mediana(p)];
  const conta = `Média: ${soma(p)} ÷ 5 = ${numero(media(p))}.`;
  if (m0 === m1) return `${conta} A mediana continuou ${m1}: o valor do meio não mudou.`;
  return `${conta} A mediana foi de ${m0} para ${m1}, o valor do meio de ${ordenar(p).join(', ')}.`;
}

const situacao = (p) => `Agora a soma é ${soma(p)} e a média é ${numero(media(p))}.`;
export const DESAFIOS = [
  { texto: 'Mexa nas barras até a média ser 6.', comeco: { valores: [4, 7, 3, 9, 2] },
    ok: (p) => soma(p) === 30,
    certo: () => 'Com 5 valores, a média 6 pede soma 5 × 6 = 30. Há outras respostas certas.',
    errado: (p) => `${situacao(p)} Que soma dividida por 5 dá 6?` },
  { texto: 'Deixe a mediana em 5 e a média maior que a mediana.', comeco: { valores: [2, 3, 4, 6, 8] },
    ok: (p) => mediana(p) === 5 && media(p) > 5,
    certo: (p) => `Em ordem: ${ordenar(p).join(', ')}. O do meio é 5, e os valores altos puxam a média para ${numero(media(p))}.`,
    errado: (p) => (mediana(p) !== 5 ? `Em ordem: ${ordenar(p).join(', ')}. O valor do meio é ${mediana(p)}.` : `A mediana está certa, mas a média é ${numero(media(p))}. Aumente os valores maiores.`) },
  { texto: 'Deixe a moda em 8 e a média em 6.', comeco: { valores: [8, 5, 7, 4, 1] },
    ok: (p) => modas(p).join() === '8' && soma(p) === 30,
    certo: (p) => `O 8 é o que mais se repete, e a soma é 30: 30 ÷ 5 = 6. Em ordem: ${ordenar(p).join(', ')}.`,
    errado: (p) => (modas(p).join() !== '8' ? `Moda agora: ${textoModa(p)}. O 8 precisa ser o valor que mais se repete.` : `A moda está certa. ${situacao(p)}`) }
];
