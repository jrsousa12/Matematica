// Regras da 9A1.1 (equações do 1º grau): a equação passa para uma balança em equilíbrio.
// Só entram as de coeficientes positivos com poucas peças por prato (negativo não cabe na balança).
import { candidatas } from './util.mjs';

const vezes = (n) => Array(n).fill('x');
// [caixas, peso somado a elas, peso do outro prato, valor de x]
const EQUACOES = { q001: [3, 4, 19, 5], q011: [2, 9, 21, 6], q061: [1, 8, 20, 12], q062: [4, 0, 36, 9], q064: [2, 6, 16, 5], q067: [1, 15, 30, 15], q086: [1, 9, 15, 6] };

function ajuste(id, [n, mais, total, x]) {
  const esquerda = mais ? [...vezes(n), mais] : vezes(n);
  return { id, enunciado: 'A figura mostra uma balança em equilíbrio. Cada caixa marcada com x tem o mesmo peso. Qual é o valor de x?',
    figura: { molde: 'balanca', dados: { esquerda, direita: [total], valorX: x },
      descricao: `Balança em equilíbrio. Prato da esquerda: ${n} caixa(s) x${mais ? ` e um peso de ${mais}` : ''}. Prato da direita: um peso de ${total}.` } };
}

export function gerarAjustes(questoes) {
  const ajustes = [], sem = [];
  for (const q of candidatas(questoes, '9A1.1')) {
    const r = EQUACOES[q.id.split('_')[1]];
    if (r) ajustes.push(ajuste(q.id, r)); else sem.push(q.id);
  }
  return { ajustes, sem };
}
