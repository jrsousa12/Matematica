// Regras da 9N1.6 (potenciação e radiciação): 10 das 20 questões de raízes vindas da 9N1.11 (24/12/2026) ganham figura.
// A figura mostra a situação e os dados (área, volume, quadrados e cubos), nunca a resposta. As de conta pura ficam sem regra.
import { candidatas } from './util.mjs';

const tab = (titulo, cabecalho, linhas, descricao) => ({ molde: 'tabela', dados: { titulo, cabecalho, linhas }, descricao });
const item = (tipo) => (medida, lado, unidade = 'cm') => ({ tipo, medida, unidade, lado });
const quadrado = item('quadrado'), cubo = item('cubo');
const raizes = (...itens) => ({ molde: 'raizes', dados: { itens } }); // a leitura em voz alta sai do próprio molde

const MANUAIS = {
  '9N1.6_q087': { enunciado: 'A malha mostra um quadrado de 9 quadradinhos e outro de 16 quadradinhos. Um quadrado com a área de 10 quadradinhos teria lado √10. Entre quais dois números inteiros consecutivos está o valor de √10?',
    figura: { molde: 'malha_quadriculada', dados: { colunas: 10, linhas: 6, figuras: [{ pontos: [[1, 1], [4, 1], [4, 4], [1, 4]], rotulo: '9' }, { pontos: [[5, 1], [9, 1], [9, 5], [5, 5]], rotulo: '16' }] }, descricao: 'Malha quadriculada com dois quadrados: um de 9 quadradinhos e outro de 16 quadradinhos.' } },
  '9N1.6_q088': { enunciado: 'A figura mostra a planta de um jardim quadrado, com a sua área. Qual é a medida do lado desse jardim?',
    figura: raizes(quadrado(64, '?', 'm')) },
  '9N1.6_q089': { enunciado: 'A figura mostra um cubo com o seu volume. A medida da aresta, em centímetros, é ∛8. Qual é o valor de ∛8?',
    figura: raizes(cubo(8, '∛8 cm')) },
  '9N1.6_q091': { enunciado: 'A figura mostra uma caixa cúbica, com o seu volume. Qual é a medida da aresta dessa caixa em centímetros?',
    figura: raizes(cubo(27, '?')) },
  '9N1.6_q092': { enunciado: 'A tabela mostra alguns números inteiros e os seus quadrados. Com a ajuda dela, responda: qual número inteiro está mais próximo do valor de √45?',
    figura: tab('Quadrados', ['Número', 'Quadrado'], [['5', '25'], ['6', '36'], ['7', '49'], ['8', '64']], 'Tabela de quadrados: 5 ao quadrado é 25; 6 ao quadrado, 36; 7 ao quadrado, 49; 8 ao quadrado, 64.') },
  '9N1.6_q094': { enunciado: 'A tabela mostra a área de terrenos quadrados conforme a medida do lado. Outro terreno quadrado tem área de 50 m². O comprimento de cada lado desse terreno está entre:',
    figura: tab('Terrenos quadrados', ['Lado', 'Área'], [['6 m', '36 m²'], ['7 m', '49 m²'], ['8 m', '64 m²'], ['9 m', '81 m²']], 'Tabela de terrenos quadrados: lado de 6 m, área de 36 m²; 7 m, 49 m²; 8 m, 64 m²; 9 m, 81 m².') },
  '9N1.6_q097': { enunciado: 'A figura mostra um quadrado, com a sua área, e um cubo, com o seu volume. Some a medida do lado do quadrado com a medida da aresta do cubo, ou seja, calcule √81 + ∛64.',
    figura: raizes(quadrado(81, '√81 cm'), cubo(64, '∛64 cm')) },
  '9N1.6_q098': { enunciado: 'A tabela mostra alguns números inteiros e os seus cubos. Com a ajuda dela, descubra entre quais dois inteiros consecutivos está ∛30. Escreva o MENOR desses dois inteiros.',
    figura: tab('Cubos', ['Número', 'Cubo'], [['1', '1'], ['2', '8'], ['3', '27'], ['4', '64'], ['5', '125']], 'Tabela de cubos: 1 ao cubo é 1; 2 ao cubo, 8; 3 ao cubo, 27; 4 ao cubo, 64; 5 ao cubo, 125.') },
  '9N1.6_q102': { enunciado: 'A figura mostra dois reservatórios em forma de cubo. O primeiro tem capacidade de 1.000 litros (1 m³), e o segundo tem metade desse volume (0,5 m³). A medida da aresta do segundo reservatório, em metros, será:',
    figura: raizes(cubo(1, '1 m', 'm'), cubo(0.5, '?', 'm')) },
  '9N1.6_q103': { enunciado: 'A figura mostra dois quadrados, com as suas áreas. A soma das medidas dos seus lados, em centímetros, é √50 + √18. Simplificando essa expressão, qual resultado obtemos?',
    figura: raizes(quadrado(50, '√50 cm'), quadrado(18, '√18 cm')) },
};

// Devolve a lista de ajustes { id, enunciado, figura } e as questões que ficaram sem regra (para o relatório).
export function gerarAjustes(questoes) {
  const ajustes = [], sem = [];
  for (const q of candidatas(questoes, '9N1.6')) {
    const r = MANUAIS[q.id];
    if (r) ajustes.push({ id: q.id, ...r }); else sem.push(q.id);
  }
  return { ajustes, sem };
}
