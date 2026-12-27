// Pitágoras em ordem (F9.11, laboratório novo na L5): triângulo retângulo com os quadrados dos lados e três sequências para pôr
// em ordem. Explorar: p = { b, c } (catetos). Desafios: p = { ordem: [índices das etapas] }. Funções puras.

import { entre, numero } from './lab-numeros.js';

export const CATETO = { min: 1, max: 12 };
export const ajustar = (b, c) => ({ b: entre(b, CATETO.min, CATETO.max), c: entre(c, CATETO.min, CATETO.max) });
export const quadrado = ({ b, c }) => b * b + c * c;
export const exata = (p) => Number.isInteger(Math.sqrt(quadrado(p)));
export const hipotenusa = (p) => `${exata(p) ? '=' : '≈'} ${numero(Math.sqrt(quadrado(p)), 2)}`;

export function fraseMudou(p) {
  const conta = `${p.b}² + ${p.c}² = ${p.b * p.b} + ${p.c * p.c} = ${quadrado(p)}`;
  return exata(p) ? `${conta}. A raiz é exata: a hipotenusa mede ${Math.sqrt(quadrado(p))}.` : `${conta}. A hipotenusa mede √${quadrado(p)}, ${hipotenusa(p).replace('≈', 'cerca de')}.`;
}

export const trocar = (ordem, i, v) => {
  const j = i + v;
  if (j < 0 || j >= ordem.length) return ordem;
  const nova = [...ordem]; [nova[i], nova[j]] = [nova[j], nova[i]];
  return nova;
};

const desafio = (texto, comeco, certo, desenho, etapas) => ({ texto, desenho, etapas, comeco: { ordem: comeco },
  ok: (p) => p.ordem.every((e, i) => e === i),
  certo: () => certo,
  errado: (p) => {
    const i = p.ordem.findIndex((e, k) => e !== k);
    return i === 0 ? 'A primeira etapa ainda não é essa. O que vem antes de qualquer conta?' : `${i === 1 ? 'A 1ª etapa está' : `As ${i} primeiras etapas estão`} no lugar. Confira a ${i + 1}ª.`;
  } });

export const DESAFIOS = [
  desafio('Os catetos medem 6 cm e 8 cm. Ponha em ordem o cálculo da hipotenusa.', [2, 0, 3, 1],
    'Primeiro a relação, depois os quadrados, a soma e, por último, a raiz: a = 10 cm.', 'hipotenusa',
    ['a² = 6² + 8²', 'a² = 36 + 64', 'a² = 100', 'a = √100 = 10 cm']),
  desafio('A hipotenusa mede 13 cm e um cateto mede 5 cm. Ponha em ordem o cálculo do outro cateto.', [1, 3, 0, 2],
    'O 13 é a hipotenusa: fica sozinho de um lado. Por isso o 25 sai subtraindo, e c = 12 cm.', 'cateto',
    ['13² = 5² + c²', '169 = 25 + c²', 'c² = 169 − 25 = 144', 'c = √144 = 12 cm']),
  desafio('Por que a² = b² + c²? Ponha a demonstração em ordem.', [3, 1, 0, 2],
    'Tirando os mesmos 4 triângulos do mesmo quadrado, o que sobra é igual: a² = b² + c².', 'demonstracao',
    ['Desenhe um quadrado de lado b + c.', 'Ponha 4 triângulos iguais nos cantos: no meio sobra um quadrado de área a².',
      'No mesmo quadrado, junte os 4 triângulos em 2 retângulos: agora sobram b² e c².', 'O que sobrou é igual nos dois: a² = b² + c².'])
];
