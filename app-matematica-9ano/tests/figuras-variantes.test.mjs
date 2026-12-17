// Variações dos moldes de figura que o exemplo de cada molde não desenha (Testes T9, regra dos 100%):
// todos os sólidos e planificações, cevianas do triângulo, barras deitadas, arranjos da sequência, polígono na malha
// e os erros internos de um molde (conferir ou desenhar que quebram viram mensagem, não travam o app).
import test from 'node:test';
import assert from 'node:assert/strict';
import { MOLDES, desenhar } from '../js/figuras/figuras.js';

const ok = (molde, dados) => {
  const r = desenhar({ molde, dados });
  assert.deepEqual(r.erros, [], `${molde} ${JSON.stringify(dados)}`);
  assert.match(r.svg, /^<svg [^>]*role="img"/);
  assert.doesNotMatch(r.svg, /NaN|undefined/, `${molde} ${JSON.stringify(dados)}`);
  return r;
};

test('sólidos: cada tipo desenha, com as medidas pedidas e a descrição certa', () => {
  const rot = { altura: '10 cm', raio: '3 cm', aresta: '4 cm', largura: '2 cm' };
  for (const tipo of ['cubo', 'paralelepipedo', 'cilindro', 'cone', 'esfera']) {
    const r = ok('solido', { tipo, rotulos: rot });
    assert.match(r.descricao, new RegExp(`^${{ cubo: 'Cubo', paralelepipedo: 'Paralelepípedo', cilindro: 'Cilindro', cone: 'Cone', esfera: 'Esfera' }[tipo]}`));
    for (const medida of tipo === 'esfera' ? ['3 cm'] : tipo === 'cilindro' || tipo === 'cone' ? ['3 cm', '10 cm'] : ['4 cm', '10 cm', '2 cm']) {
      assert.ok(r.svg.includes(medida), `${tipo}: ${medida}`);
    }
    ok('solido', { tipo });
  }
  const p = ok('solido', { tipo: 'piramide', lados: 4, rotulos: { altura: 'h' } });
  assert.match(p.descricao, /^Pirâmide de base quadrangular; medidas indicadas: altura h/);
  ok('solido', { tipo: 'prisma', lados: 3 });
});

test('planificações: cada tipo desenha a quantidade certa de peças', () => {
  const pecas = (r) => (r.svg.match(/<(rect|polygon|circle|path)\b/g) ?? []).length;
  const tri = ok('planificacao', { tipo: 'prisma_triangular' });
  assert.match(tri.descricao, /3 retângulos lado a lado e 2 triângulos/);
  assert.ok(pecas(tri) >= 5);
  assert.ok(pecas(ok('planificacao', { tipo: 'piramide_quadrada' })) >= 5);
  assert.ok(pecas(ok('planificacao', { tipo: 'cilindro' })) >= 3);
  assert.match(ok('planificacao', { tipo: 'cone' }).descricao, /setor circular e um círculo/);
});

test('triângulo: altura, mediana e bissetriz traçadas; ângulo reto marcado', () => {
  const r = ok('triangulo', { lados: [5, 4, 3], cevianas: [{ tipo: 'altura', vertice: 'A' }, { tipo: 'mediana', vertice: 'B' }, { tipo: 'bissetriz', vertice: 'C' }] });
  assert.match(r.descricao, /traçada\(s\): altura de A, mediana de B, bissetriz de C/);
  assert.match(ok('triangulo', { reto: 'B' }).descricao, /retângulo.*ângulo reto em B/);
});

test('gráfico de barras deitadas, com e sem os números', () => {
  const d = { categorias: ['Futebol', 'Vôlei'], series: [{ nome: 'A', valores: [12, 6] }], orientacao: 'barras' };
  const com = ok('grafico_colunas', d);
  const sem = ok('grafico_colunas', { ...d, mostrarValores: false });
  assert.ok(com.svg.includes('>12<') && !sem.svg.includes('>12<'));
});

test('sequência em linha e em quadrado; polígono com nome na malha', () => {
  ok('sequencia', { termos: [2, 4, 8], arranjo: 'linha' });
  ok('sequencia', { termos: [1, 4, 9], arranjo: 'quadrado' });
  const r = ok('plano_cartesiano', { x: [-2, 4], y: [-2, 4], poligonos: [{ pontos: [[0, 0], [3, 0], [0, 3]], rotulo: 'T' }] });
  assert.ok(r.svg.includes('>T<'));
});

test('molde que quebra ao conferir ou ao desenhar devolve o erro, sem travar', () => {
  MOLDES.teste_quebra = { campos: { x: '' }, conferir: (d) => { if (d.x === 1) throw new Error('falhou conferir'); return []; },
    descrever: () => 'Teste.', desenhar: () => { throw new Error('falhou desenhar'); } };
  try {
    assert.deepEqual(desenhar({ molde: 'teste_quebra', dados: { x: 1 } }).erros, ['erro ao conferir os dados: falhou conferir']);
    const r = desenhar({ molde: 'teste_quebra', dados: { x: 2 } });
    assert.deepEqual(r.erros, ['erro ao desenhar: falhou desenhar']);
    assert.equal(r.svg, '');
  } finally {
    delete MOLDES.teste_quebra;
  }
});
