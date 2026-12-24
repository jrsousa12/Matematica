// Molde "raizes" (9N1.6): quadrados e cubos em escala, com a medida dentro. Rodar: cd app-matematica-9ano && node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { calcular, desenhar, validar } from '../js/figuras/figuras.js';

const fig = (...itens) => ({ molde: 'raizes', dados: { itens } });
const quadrado = (medida, lado = '?') => ({ tipo: 'quadrado', medida, unidade: 'cm', lado });
const cubo = (medida, lado = '?') => ({ tipo: 'cubo', medida, unidade: 'm', lado });
const larguras = (svg) => [...svg.matchAll(/<polygon points="([\d.]+),[\d.]+ ([\d.]+),/g)].map((m) => m[2] - m[1]);

test('um quadrado: a área fica dentro, o lado pedido é "?" e a descrição não entrega a resposta', () => {
  const r = desenhar(fig(quadrado(64)));
  assert.deepEqual(r.erros, []);
  assert.match(r.svg, />64 cm²</);
  assert.equal(r.descricao, 'Quadrado de área 64 cm², com lado marcado como ?.');
  assert.deepEqual(calcular(fig(quadrado(64), cubo(27))), ['lado do quadrado de 64 cm² = 8 cm', 'aresta do cubo de 27 m³ = 3 m']);
});

test('dois do mesmo tipo saem em escala: o lado é proporcional à raiz', () => {
  const [a, b] = larguras(desenhar(fig(quadrado(50), quadrado(18))).svg);
  assert.ok(Math.abs(b / a - Math.sqrt(18 / 50)) < 0.01, `${b} / ${a}`);
  const cubos = desenhar(fig(cubo(1, '1 m'), cubo(0.5)));
  assert.match(cubos.svg, />0,5 m³</);
  assert.equal(cubos.descricao, 'Cubo de volume 1 m³, com aresta marcada como 1 m. Cubo de volume 0,5 m³, com aresta marcada como ?.');
});

test('recusa dado impossível: raiz que não combina, tipo errado, medida zero, três itens e desenho pequeno demais', () => {
  assert.match(validar(fig(quadrado(64, '√81 cm')))[0], /não combina/);
  assert.match(validar(fig(quadrado(64, '∛64 cm')))[0], /não combina/);
  assert.deepEqual(validar(fig(quadrado(64, '√64 cm'))), []);
  assert.match(validar(fig({ ...quadrado(64), tipo: 'esfera' }))[0], /precisa ser um destes/);
  assert.match(validar(fig(quadrado(0)))[0], /entre/);
  assert.match(validar(fig(quadrado(1), quadrado(1), quadrado(1)))[0], /de 1 a 2 itens/);
  assert.match(validar(fig({ tipo: 'cubo', medida: 8 }))[0], /unidade/);
  assert.match(validar(fig(quadrado(900), quadrado(4)))[0], /não cabe/);
});
