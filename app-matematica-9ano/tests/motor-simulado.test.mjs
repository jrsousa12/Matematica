import test from 'node:test';
import assert from 'node:assert/strict';
import { montarMiniSimulado, repartir, alvos, miniDisponivel, semanaDoMini, TAMANHO_MINI } from '../js/motor/simulado.js';

const HABS = [
  { codigo: 'A', bimestre: 1, ordem: 1 }, { codigo: 'B', bimestre: 1, ordem: 2 },
  { codigo: 'C', bimestre: 1, ordem: 3 }, { codigo: 'D', bimestre: 2, ordem: 1 }
];
const DIFS = ['facil', 'media', 'dificil'];
function questoes(hab, n, extra = {}) {
  return Array.from({ length: n }, (_, i) => ({
    id: `${hab}_q${i + 1}`, habilidade: hab, tipo: 'multipla_escolha', dificuldade: DIFS[i % 3], uso: 'pratica', ativa: true, ...extra
  }));
}
const semente = () => { let s = 11; return () => { s = (s * 16807) % 2147483647; return (s - 1) / 2147483646; }; };
const base = (extra = {}) => ({
  questoes: [...questoes('A', 9), ...questoes('B', 9), ...questoes('C', 9), ...questoes('D', 9)], habilidades: HABS,
  liberadas: [{ codigo: 'A' }, { codigo: 'B' }, { codigo: 'C' }], dominio: [], fila: [], respostas: [], dia: '2027-03-10', ...extra
});
const NIVEL = { facil: 1, media: 2, dificil: 3 };

test('repartir: partes iguais e a sobra para as primeiras', () => {
  assert.deepEqual(repartir(['A', 'B', 'C']).map((x) => x.quantas), [4, 3, 3]);
  assert.deepEqual(repartir(['A']).map((x) => x.quantas), [10]);
  assert.equal(repartir(Array.from({ length: 14 }, (_, i) => `H${i}`)).length, 10);
  assert.deepEqual(repartir([]), []);
});

test('alvos: espalha de fácil a difícil', () => {
  assert.deepEqual(alvos(1), [2]);
  assert.deepEqual(alvos(3), [1, 2, 3]);
  assert.deepEqual(alvos(4), [1, 2, 2, 3]);
});

test('mini: 10 questões, sem repetir, só das habilidades liberadas, origem simulado', () => {
  const m = montarMiniSimulado(base(), semente());
  assert.equal(m.itens.length, TAMANHO_MINI);
  assert.equal(new Set(m.itens.map((i) => i.questao_id)).size, 10);
  assert.ok(m.itens.every((i) => i.habilidade !== 'D' && i.origem === 'simulado'));
  assert.deepEqual([...m.habilidades].sort(), ['A', 'B', 'C']);
});

test('mini: repartido entre as habilidades (4, 3 e 3)', () => {
  const m = montarMiniSimulado(base(), semente());
  const conta = (h) => m.itens.filter((i) => i.habilidade === h).length;
  assert.deepEqual([conta('A'), conta('B'), conta('C')], [4, 3, 3]);
});

test('mini: em ordem fácil → difícil e com as três dificuldades', () => {
  const m = montarMiniSimulado(base(), semente());
  const niveis = m.itens.map((i) => i.nivel);
  assert.deepEqual(niveis, [...niveis].sort((a, b) => a - b));
  assert.deepEqual([...new Set(niveis)], [1, 2, 3]);
  const q = new Map(base().questoes.map((x) => [x.id, x]));
  assert.ok(m.itens.every((i) => NIVEL[q.get(i.questao_id).dificuldade] === i.nivel));
});

test('mini: prefere as questões nunca vistas', () => {
  const vistas = ['A', 'B', 'C'].flatMap((h) => [1, 2, 3, 4, 5, 6].map((n) => `${h}_q${n}`));
  const respostas = vistas.map((id) => ({ questao_id: id, correta: true, respondida_em: '2027-03-01T10:00:00', origem: 'missao' }));
  const m = montarMiniSimulado(base({ respostas }), semente());
  const novas = m.itens.filter((i) => !vistas.includes(i.questao_id)).length;
  assert.equal(novas, 9); // 3 nunca vistas por habilidade; a 10ª vaga só pode ser uma já vista
});

test('mini: habilidades não dominadas vêm primeiro (recebem a sobra)', () => {
  const dominio = [{ habilidade: 'A', situacao: 'dominada' }];
  const m = montarMiniSimulado(base({ dominio }), semente());
  const conta = (h) => m.itens.filter((i) => i.habilidade === h).length;
  assert.deepEqual([conta('B'), conta('C'), conta('A')], [4, 3, 3]);
});

test('mini: habilidade com poucas questões passa as vagas adiante', () => {
  const qs = [...questoes('A', 1), ...questoes('B', 9), ...questoes('C', 9)];
  const m = montarMiniSimulado(base({ questoes: qs }), semente());
  assert.equal(m.itens.length, 10);
  assert.equal(m.itens.filter((i) => i.habilidade === 'A').length, 1);
});

test('mini: nunca usa questão da diagnóstica nem inativa', () => {
  const qs = [...questoes('A', 9, { uso: 'diagnostica' }), ...questoes('B', 3, { ativa: false }), ...questoes('C', 4)];
  const m = montarMiniSimulado(base({ questoes: qs }), semente());
  assert.equal(m.itens.length, 4);
  assert.ok(m.itens.every((i) => i.habilidade === 'C'));
});

test('mini: sem habilidade liberada ou sem questão, devolve null', () => {
  assert.equal(montarMiniSimulado(base({ liberadas: [] }), semente()), null);
  assert.equal(montarMiniSimulado(base({ questoes: [] }), semente()), null);
});

test('mini: mesma semente, mesma prova', () => {
  const a = montarMiniSimulado(base(), semente()).itens.map((i) => i.questao_id);
  const b = montarMiniSimulado(base(), semente()).itens.map((i) => i.questao_id);
  assert.deepEqual(a, b);
});

test('uma vez por semana, de segunda a domingo', () => {
  const feitas = [semanaDoMini('2027-03-08')];               // segunda
  assert.equal(miniDisponivel(feitas, '2027-03-14'), false); // domingo da mesma semana
  assert.equal(miniDisponivel(feitas, '2027-03-15'), true);  // segunda seguinte
  assert.equal(miniDisponivel([], '2027-03-10'), true);
  assert.equal(miniDisponivel(undefined, '2027-03-10'), true);
});
