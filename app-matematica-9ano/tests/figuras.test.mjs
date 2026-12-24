// Testes do motor de figuras (js/figuras/). Rodar: cd app-matematica-9ano && node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { MOLDES, desenhar, validar, calcular } from '../js/figuras/figuras.js';
import { num, quebrar, encaixar } from '../js/figuras/pecas.js';
import { escalaEixo } from '../js/figuras/moldes-graficos.js';
import { textoFuncao } from '../js/figuras/moldes-plano.js';
import { fechaCubo } from '../js/figuras/moldes-planificacao.js';
import { contagem } from '../js/figuras/moldes-solidos.js';

const conta = (svg, re) => (svg.match(re) ?? []).length;

test('todo molde desenha o próprio exemplo, com descrição e SVG acessível', () => {
  for (const [nome, m] of Object.entries(MOLDES)) {
    const r = desenhar({ molde: nome, dados: m.exemplo });
    assert.deepEqual(r.erros, [], nome);
    assert.match(r.svg, /^<svg [^>]*role="img"/, nome);
    assert.ok(r.descricao.length > 10, nome);
  }
});

test('números em pt-BR com vírgula e menos tipográfico', () => {
  assert.equal(num(2.5), '2,5');
  assert.equal(num(-3), '−3');
  assert.equal(num(1234.5), '1.234,5');
});

test('fração em pizza: 3 de 8 pintadas; 11 de 4 pede 3 círculos', () => {
  const r = desenhar({ molde: 'fracao_pizza', dados: { partes: 8, pintadas: 3 } });
  assert.equal(conta(r.svg, /class="fg-passo"/g), 3);
  assert.match(desenhar({ molde: 'fracao_pizza', dados: { partes: 4, pintadas: 11 } }).descricao, /^3 círculos/);
  assert.ok(validar({ molde: 'fracao_pizza', dados: { partes: 4, pintadas: 9, inteiros: 2 } })[0].includes('não cabem'));
});

test('reta numérica recusa passo que não divide o intervalo e ponto fora', () => {
  assert.ok(validar({ molde: 'reta_numerica', dados: { inicio: 0, fim: 1, passo: 0.3 } }).length);
  assert.ok(validar({ molde: 'reta_numerica', dados: { inicio: 0, fim: 2, passo: 0.5, pontos: [{ valor: 3 }] } }).length);
  assert.deepEqual(validar({ molde: 'reta_numerica', dados: { inicio: 0, fim: 1, passo: 0.1 } }), []);
});

test('triângulo: barra lados impossíveis, ângulo reto falso e ângulo escrito errado', () => {
  assert.match(validar({ molde: 'triangulo', dados: { lados: [2, 3, 6] } })[0], /não existe triângulo/);
  assert.match(validar({ molde: 'triangulo', dados: { lados: [5, 4, 4], reto: 'C' } })[0], /não é reto/);
  assert.match(validar({ molde: 'triangulo', dados: { lados: [3, 3, 3], rotulosAngulos: ['70°', null, null] } })[0], /mede 60/);
  assert.deepEqual(validar({ molde: 'triangulo', dados: { lados: [5, 4, 3], reto: 'C' } }), []);
  assert.match(validar({ molde: 'triangulo', dados: { forma: 'escaleno', rotulosAngulos: ['50°', '60°', '80°'] } })[0], /somam 190/);
});

test('paralelas: ângulo escrito tem de bater com a inclinação', () => {
  assert.deepEqual(validar({ molde: 'paralelas_transversal', dados: { angulo: 60, rotulos: { 2: '120°', 5: '60°' } } }), []);
  assert.match(validar({ molde: 'paralelas_transversal', dados: { angulo: 60, rotulos: { 4: '60°' } } })[0], /mede 120/);
});

test('Tales, semelhança, circunferência e Pitágoras conferem a matemática', () => {
  assert.ok(validar({ molde: 'tales', dados: { esquerda: ['4', '6'], direita: ['6', '8'] } }).length);
  assert.deepEqual(validar({ molde: 'tales', dados: { esquerda: ['4', '6'], direita: ['6', '9'] } }), []);
  assert.ok(validar({ molde: 'semelhantes', dados: { lados: [4, 3, 2.5], razao: 2, rotulos1: ['4', null, null], rotulos2: ['6', null, null] } }).length);
  assert.ok(validar({ molde: 'circunferencia', dados: { elementos: ['angulo_central', 'angulo_inscrito'], rotulos: { angulo_central: '80°', angulo_inscrito: '30°' } } }).length);
  assert.ok(validar({ molde: 'pitagoras', dados: { a: 3, b: 4, hipotenusa: 6 } }).length);
});

test('balança: só aceita equilíbrio verdadeiro e escreve a equação', () => {
  assert.ok(validar({ molde: 'balanca', dados: { esquerda: ['x', 'x', 3], direita: [11], valorX: 5 } }).length);
  assert.deepEqual(calcular({ molde: 'balanca', dados: { esquerda: ['x', 'x', 3], direita: [11], valorX: 4 } }), ['equação: 2x + 3 = 11']);
});

test('planificação: reconhece o que fecha um cubo', () => {
  assert.equal(fechaCubo([[1, 0], [0, 1], [1, 1], [2, 1], [3, 1], [1, 2]]), true);
  assert.equal(fechaCubo([[0, 0], [1, 0], [2, 0], [3, 0], [4, 0], [5, 0]]), false);
  assert.equal(fechaCubo([[0, 0], [1, 0], [2, 0], [0, 1], [1, 1], [2, 1]]), false);
  assert.equal(fechaCubo([[0, 0], [1, 0], [1, 1], [2, 1], [2, 2], [3, 2]]), true);
});

test('sólidos: vértices, faces e arestas (Euler)', () => {
  assert.deepEqual(contagem({ tipo: 'prisma', lados: 5 }), { vertices: 10, faces: 7, arestas: 15 });
  assert.deepEqual(contagem({ tipo: 'piramide', lados: 4 }), { vertices: 5, faces: 5, arestas: 8 });
  assert.equal(contagem({ tipo: 'cilindro' }), null);
});

test('malha e plano: área, perímetro, distância e ponto médio', () => {
  assert.match(calcular({ molde: 'malha_quadriculada', dados: { colunas: 6, linhas: 4, figuras: [{ pontos: [[0, 0], [4, 0], [4, 3], [0, 3]] }] } })[0], /área 12 .* perímetro 14/);
  assert.match(calcular({ molde: 'plano_cartesiano', dados: { x: [0, 5], y: [0, 5], pontos: [{ x: 0, y: 0, rotulo: 'A' }, { x: 3, y: 4, rotulo: 'B' }], segmentos: [['A', 'B']] } })[0], /comprimento 5, ponto médio \(1,5, 2\)/);
  assert.equal(textoFuncao({ a: 1, b: 0, c: -4 }), 'y = x² − 4');
  assert.equal(textoFuncao({ a: -1, b: 3 }), 'y = −x + 3');
});

test('malha com eixos: escala, unidade, guias e passo inválido', () => {
  const dados = { colunas: 4, linhas: 3, pontos: [{ x: 2, y: 1, rotulo: 'A' }, { x: 0, y: 2 }], passo: 0.5, unidade: 'km' };
  const fig = desenhar({ molde: 'malha_quadriculada', dados });
  assert.match(fig.descricao, /escala 0,5 km por quadradinho/);
  assert.match(fig.svg, />x \(km\)</); assert.match(fig.svg, />1,5</); assert.match(fig.svg, /stroke-dasharray/);
  const sem = desenhar({ molde: 'malha_quadriculada', dados: { ...dados, eixos: false } }).svg;
  assert.doesNotMatch(sem, /x \(km\)/); assert.doesNotMatch(sem, /stroke-dasharray/);
  assert.match(desenhar({ molde: 'malha_quadriculada', dados: { colunas: 10, linhas: 10, eixos: true } }).svg, />10</, 'passo 2 nos eixos grandes');
  assert.doesNotMatch(desenhar({ molde: 'malha_quadriculada', dados: { colunas: 3, linhas: 2, eixos: true } }).descricao, /escala/);
  assert.match(validar({ molde: 'malha_quadriculada', dados: { colunas: 3, linhas: 2, passo: 0 } })[0], /passo precisa ser um número positivo/);
  assert.match(validar({ molde: 'malha_quadriculada', dados: { colunas: 3, linhas: 2, passo: 'x' } })[0], /passo/);
});

test('tabela estreita de título longo cresce até caber o título e a fonte', () => {
  const estreita = { cabecalho: ['U', 'd'], linhas: [['3', '5']] };
  const larg = (dados) => Number(desenhar({ molde: 'tabela', dados }).svg.match(/viewBox="0 0 ([\d.]+)/)[1]);
  const base = larg(estreita);
  assert.ok(larg({ ...estreita, titulo: 'Temperaturas mínimas (°C)' }) > base + 100, 'o título alarga a tabela');
  assert.ok(larg({ ...estreita, fonteDados: 'Fonte: dados fictícios da escola.' }) > base + 50, 'a fonte também');
  assert.equal(larg({ ...estreita, titulo: 'A' }), base, 'título curto não muda nada');
});

test('registro: molde inexistente, campo desconhecido e figura animada', () => {
  assert.match(validar({ molde: 'nada', dados: {} })[0], /não existe/);
  assert.match(validar({ molde: 'angulo', dados: { graus: 30, cor: 'azul' } })[0], /desconhecido/);
  assert.match(desenhar({ molde: 'angulo', dados: { graus: 30 } }, { animado: true }).svg, /fg-animado/);
  assert.doesNotMatch(desenhar({ molde: 'angulo', dados: { graus: 30 } }).svg, /fg-animado/);
});

test('explicação valida a figura de dentro', () => {
  const ruim = { passos: ['a'], figura: { molde: 'fracao_pizza', dados: { partes: 0, pintadas: 1 } } };
  assert.match(validar({ molde: 'passos', dados: ruim })[0], /^figura:/);
});

test('peças: escala de eixo redonda, quebra de linha e encaixe proporcional', () => {
  assert.deepEqual(escalaEixo(22), { passo: 5, max: 25 });
  assert.deepEqual(quebrar('um dois três quatro', 9), ['um dois', 'três', 'quatro']);
  const { pts } = encaixar([[0, 0], [2, 1]], 100, 100, 0);
  assert.deepEqual(pts, [[0, 75], [100, 25]]);
});

// ---- Moldes evoluídos (18/12/2026): pitagoras limpo e com altura, relacoes_metricas e lado_a_lado ----
const pita = (dados, animado = false) => desenhar({ molde: 'pitagoras', dados: { a: 6, b: 8, ...dados } }, { animado });

test('pitagoras: semQuadrados tira os quadrados e altura desenha a tracejada com o rótulo', () => {
  const cheio = pita({ mostrar: 'areas' }), limpo = pita({ semQuadrados: true });
  assert.deepEqual(limpo.erros, []);
  assert.ok(conta(limpo.svg, /<polygon/g) < conta(cheio.svg, /<polygon/g), 'menos polígonos sem os quadrados');
  assert.match(limpo.descricao, /\.$/);
  const alt = pita({ semQuadrados: true, altura: true, rotuloAltura: 'h' });
  assert.match(alt.descricao, /altura tracejada/);
  assert.match(alt.svg, /stroke-dasharray/);
  assert.ok(alt.svg.includes('>h<'), 'rótulo h');
  const comTudo = pita({ altura: true, mostrar: 'areas' }, true);
  assert.deepEqual(comTudo.erros, []);
  assert.ok(conta(comTudo.svg, /class="fg-passo"/g) >= 3, 'triângulo, altura e quadrados em camadas');
  assert.ok(calcular({ molde: 'pitagoras', dados: { a: 6, b: 8 } }).some((x) => x.nome === 'altura' && x.valor === '4,8'));
});

test('relacoes_metricas: m=9 e n=16 dão a=25, h=12, b=15, c=20; rótulos em camadas; dados ruins são recusados', () => {
  const c = Object.fromEntries(calcular({ molde: 'relacoes_metricas', dados: { m: 9, n: 16 } }).map((x) => [x.nome, x.valor]));
  assert.deepEqual(c, { 'hipotenusa (a)': '25', 'altura (h)': '12', 'cateto esquerdo (b)': '15', 'cateto direito (c)': '20', area: '150' });
  const r = desenhar({ molde: 'relacoes_metricas', dados: { m: 9, n: 16, rotulos: ['9', '16', 'h', 'b', 'c', '25'] } }, { animado: true });
  assert.deepEqual(r.erros, []);
  assert.match(r.descricao, /hipotenusa de base 25.*9 e 16/);
  assert.ok(r.svg.includes('a = 25'));
  assert.ok(conta(r.svg, /class="fg-passo"/g) >= 4);
  assert.ok(desenhar({ molde: 'relacoes_metricas', dados: { m: 4, n: 1 } }).erros.length === 0, 'sem rótulos também desenha');
  assert.ok(validar({ molde: 'relacoes_metricas', dados: { m: -1, n: 2 } }).length > 0);
  assert.ok(validar({ molde: 'relacoes_metricas', dados: { m: 1, n: 2, rotulos: ['x'] } }).length > 0);
});

test('lado_a_lado: duas figuras, legendas, camadas e erros apontando o lado com problema', () => {
  const dados = { titulo: 'Duas formas', esquerda: { molde: 'fracao_pizza', dados: { partes: 4, pintadas: 3 } }, direita: { molde: 'fracao_barra', dados: { partes: 4, pintadas: 3 } },
    rotuloEsquerda: 'Pizza', rotuloDireita: 'Barra' };
  const r = desenhar({ molde: 'lado_a_lado', dados }, { animado: true });
  assert.deepEqual(r.erros, []);
  assert.match(r.descricao, /Duas formas\. Comparação lado a lado: Pizza e Barra\./);
  assert.ok(r.svg.includes('>Pizza<') && r.svg.includes('>Barra<') && r.svg.includes('Duas formas'));
  assert.ok(conta(r.svg, /class="fg-passo"/g) >= 2);
  const simples = desenhar({ molde: 'lado_a_lado', dados: { esquerda: dados.esquerda, direita: dados.direita } });
  assert.deepEqual(simples.erros, []);
  assert.match(simples.descricao, /^Comparação lado a lado\.$/);
  const alto = (extra) => { const p = desenhar({ molde: 'lado_a_lado', dados: { ...dados, ...extra } }); assert.deepEqual(p.erros, []); return p; };
  const pilha = alto({ empilhado: true });
  assert.match(pilha.descricao, /Comparação de duas figuras: Pizza e Barra\./);
  const ys = [...pilha.svg.matchAll(/<svg x="[^"]+" y="([\d.]+)"/g)].map((m) => Number(m[1]));
  assert.ok(ys.length === 2 && ys[1] > ys[0] + 100, 'a segunda fica embaixo da primeira');
  assert.deepEqual(desenhar({ molde: 'lado_a_lado', dados: { esquerda: dados.esquerda, direita: dados.direita, empilhado: true } }).erros, []);
  const faltam = validar({ molde: 'lado_a_lado', dados: {} });
  assert.ok(faltam.some((e) => /falta a figura "esquerda"/.test(e)) && faltam.some((e) => /falta a figura "direita"/.test(e)));
  const ruim = validar({ molde: 'lado_a_lado', dados: { esquerda: { molde: 'nao_existe', dados: {} }, direita: { molde: 'fracao_pizza', dados: { partes: 0, pintadas: 1 } } } });
  assert.ok(ruim.some((e) => e.startsWith('esquerda:')) && ruim.some((e) => e.startsWith('direita:')));
});
