// Tabelas interativas (F10.7): potências de 10 e quadrados perfeitos com raízes. Funções puras.
// Cada célula é uma lista de partes { t: texto, d: true se é a parte que muda }; a tela pinta as partes d.

const sobrescrito = (n) => String(n).replace(/-/g, '⁻').replace(/\d/g, (c) => '⁰¹²³⁴⁵⁶⁷⁸⁹'[c]);
const p = (t, d = false) => ({ t, d });

function numero10(e) { // 10^e como partes: os zeros são a parte que muda
  if (e === 0) return [p('1')];
  if (e > 0) return [p('1'), p('0'.repeat(e), true)];
  return [p('0,'), p('0'.repeat(-e - 1), true), p('1')];
}

export const TABELAS = {
  potencias10: {
    nome: 'Potências de 10',
    dica: 'O expoente diz quantos zeros o número tem. Com expoente negativo, são os zeros depois da vírgula, até o 1.',
    colunas: ['Potência', 'Número', 'Zeros'],
    linhas: () => Array.from({ length: 10 }, (_, i) => i - 3).map((e) => [
      [p('10'), p(sobrescrito(e), true)], numero10(e), [p(String(e < 0 ? -e - 1 : e), true), p(e < 0 ? ' depois da vírgula' : '')]])
  },
  quadrados: {
    nome: 'Quadrados perfeitos e raízes',
    dica: 'A raiz quadrada desfaz o quadrado: se 7² = 49, então √49 = 7.',
    colunas: ['Número', 'Quadrado', 'Raiz'],
    linhas: () => Array.from({ length: 15 }, (_, i) => i + 1).map((n) => [
      [p(String(n), true)], [p(`${n}² = `), p(String(n * n))], [p(`√${n * n} = `), p(String(n), true)]])
  }
};

export const listaTabelas = () => Object.entries(TABELAS).map(([id, t]) => ({ id, nome: t.nome }));
