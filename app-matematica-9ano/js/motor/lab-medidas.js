// Medidas (F9.4, laboratório novo na L3): escada de unidades e notação científica. p = { grandeza, de, para, texto, resposta };
// de e para são as posições na escada; texto e resposta são o que o aluno digitou. Funções puras.

import { numero } from './lab-numeros.js';

// fator: quantas unidades do degrau seguinte cabem em 1 deste
export const GRANDEZAS = {
  comprimento: { nome: 'Comprimento', unidades: ['km', 'm', 'cm', 'mm'], fatores: [1000, 100, 10] },
  massa: { nome: 'Massa', unidades: ['t', 'kg', 'g', 'mg'], fatores: [1000, 1000, 1000] },
  capacidade: { nome: 'Capacidade', unidades: ['m³', 'L', 'mL'], fatores: [1000, 1000] },
  area: { nome: 'Área', unidades: ['km²', 'm²', 'cm²', 'mm²'], fatores: [1000000, 10000, 100] },
  tempo: { nome: 'Tempo', unidades: ['h', 'min', 's'], fatores: [60, 60] }
};

// "2,4" "2.400" "2.400,5" e também "2.4" (ponto como vírgula). Vazio ou letra: null
export function ler(texto) {
  const t = String(texto).trim().replace(/\s/g, '');
  if (!/^\d[\d.]*(,\d*)?$/.test(t)) return null;
  const milhar = /^[1-9]\d{0,2}(\.\d{3})+(,\d*)?$/.test(t);
  if (!milhar && t.includes('.') && (t.includes(',') || t.split('.').length > 2)) return null;
  const v = Number((milhar ? t.replace(/\./g, '') : t).replace(',', '.'));
  return v <= 1e12 ? v : null;
}

export const fator = ({ grandeza, de, para }) => GRANDEZAS[grandeza].fatores.slice(Math.min(de, para), Math.max(de, para)).reduce((a, b) => a * b, 1);
const limpo = (v) => Number(v.toPrecision(12)); // 2,4 x 1000 sem a sujeira do computador
export const converter = (p, v) => limpo(p.para >= p.de ? v * fator(p) : v / fator(p));
export const unidade = (p, qual) => GRANDEZAS[p.grandeza].unidades[p[qual]];

// Minutos em horas e afins podem não fechar (100 min = 1,666... h): aí o resultado é aproximado e sai com 4 algarismos
export function resultado(p) {
  const v = ler(p.texto); const r = converter(p, v);
  const exato = p.para >= p.de || Math.abs(r * fator(p) - v) <= v * 1e-13;
  const mostrado = exato ? r : Number(r.toPrecision(4));
  return { sinal: exato ? '=' : '≈', extenso: porExtenso(mostrado), cientifica: cientifica(mostrado) };
}

const SOBRE = '⁰¹²³⁴⁵⁶⁷⁸⁹';
export function cientifica(v) {
  if (!v) return '0';
  const [m, e] = v.toExponential(11).split('e');
  return `${numero(Number(m), 11)} × 10${Number(e) < 0 ? '⁻' : ''}${[...String(Math.abs(e))].map((d) => SOBRE[d]).join('')}`;
}

// Número pequeno demais para a tela sai só em notação científica
export const porExtenso = (v) => (v && v < 1e-6 ? cientifica(v) : numero(v, 18));

export function conta(p) {
  if (p.de === p.para) return 'mesma unidade';
  return `${p.para > p.de ? '×' : '÷'} ${numero(fator(p))}`;
}

export function fraseMudou(p) {
  const v = ler(p.texto);
  if (v === null) return 'Digite um número, como 2,4 ou 150.';
  if (p.de === p.para) return 'As duas unidades são iguais: o número não muda.';
  const [a, b] = [unidade(p, 'de'), unidade(p, 'para')];
  return p.para > p.de ? `${b} é menor que ${a}: cabem mais, então multiplica por ${numero(fator(p))}.` : `${b} é maior que ${a}: cabem menos, então divide por ${numero(fator(p))}.`;
}

const desafio = (comeco, texto, certo, armadilha) => {
  const alvo = converter(comeco, ler(comeco.texto));
  return { texto, comeco: { ...comeco, resposta: '' },
    ok: (p) => ler(p.resposta) === alvo,
    certo: () => certo,
    errado: (p) => {
      const v = ler(p.resposta);
      if (v === null) return 'Digite a resposta com um número, como 2,4 ou 150.';
      if (v === armadilha.valor) return armadilha.texto;
      if (v === ler(comeco.texto)) return 'Você repetiu o número do enunciado. Mudando a unidade, o número também muda.';
      const sobe = comeco.para < comeco.de;
      const menor = v < ler(comeco.texto);
      if (sobe !== menor) return `Em ${unidade(comeco, 'para')}, o número tem de ficar ${sobe ? 'menor' : 'maior'}: a unidade é ${sobe ? 'maior' : 'menor'}.`;
      return `A ideia está certa, mas confira quantas casas a vírgula anda: a conta é ${conta(comeco)}.`;
    } };
};

export const DESAFIOS = [
  desafio({ grandeza: 'comprimento', de: 0, para: 1, texto: '3,5' }, 'Uma caminhada tem 3,5 km. Quantos metros são?',
    '1 km tem 1.000 m: 3,5 × 1.000 = 3.500 m.', { valor: 350, texto: '350 é 3,5 × 100. De km para m, multiplica por 1.000.' }),
  desafio({ grandeza: 'capacidade', de: 2, para: 1, texto: '750' }, 'Uma garrafa tem 750 mL. Quantos litros são?',
    '1 L tem 1.000 mL: 750 ÷ 1.000 = 0,75 L.', { valor: 7.5, texto: '7,5 é 750 ÷ 100. De mL para L, divide por 1.000.' }),
  desafio({ grandeza: 'area', de: 1, para: 2, texto: '2' }, 'Um tapete tem 2 m². Quantos cm² são?',
    'Um quadrado de 1 m tem 100 cm por 100 cm, ou 10.000 cm². Então 2 × 10.000 = 20.000 cm².', { valor: 200, texto: '1 m tem 100 cm, mas 1 m² é um quadrado de 100 cm por 100 cm. Quantos cm² cabem nele?' })
];
