import test from 'node:test';
import assert from 'node:assert/strict';
import { montarTrilha, deslocamento, ladoDoNome, estadoDoNo, AMPLITUDE_S } from '../js/motor/trilha.js';

const hab = (codigo, extra = {}) => ({ codigo, titulo: `Hab ${codigo}`, aberta: true, situacao: 'sem_pratica', medalha: null, percentual: 0, ...extra });
const feita = (c) => hab(c, { situacao: 'dominada', percentual: 90 });
const bims = () => [
  { numero: 1, habilidades: [feita('a'), feita('b'), hab('c', { situacao: 'pratica' }), hab('d')] },
  { numero: 2, habilidades: [hab('e', { aberta: false }), hab('f', { aberta: false })] },
];

test('S: ciclo de 8 bolinhas, simétrico, começa e volta ao centro', () => {
  const xs = Array.from({ length: 9 }, (_, i) => deslocamento(i));
  assert.deepEqual(xs, [0, 57, 80, 57, 0, -57, -80, -57, 0]);
  assert.equal(deslocamento(2, 40), 40);
  assert.equal(deslocamento(0), 0);
  assert.ok(Object.is(deslocamento(4), 0), 'sem zero negativo');
  assert.equal(Math.max(...xs), AMPLITUDE_S);
});

test('S: o nome fica do lado de dentro da curva', () => {
  assert.equal(ladoDoNome(57), 'esquerda');
  assert.equal(ladoDoNome(0), 'direita');
  assert.equal(ladoDoNome(-57), 'direita');
});

test('estado da bolinha: fechada, aberta, pratica, feito, ouro e agora', () => {
  assert.equal(estadoDoNo(hab('x', { aberta: false }), null), 'fechada');
  assert.equal(estadoDoNo(hab('x'), null), 'aberta');
  assert.equal(estadoDoNo(hab('x', { situacao: 'pratica' }), null), 'pratica');
  assert.equal(estadoDoNo(hab('x', { situacao: 'reforco' }), null), 'pratica');
  assert.equal(estadoDoNo(feita('x'), null), 'feito');
  assert.equal(estadoDoNo(feita('x'), 'x'), 'agora');
  assert.equal(estadoDoNo(hab('x', { situacao: 'dominada', medalha: 'ouro' }), null), 'ouro');
});

test('trilha: a habilidade de agora é a atual do aluno e o bimestre dela fica em foco', () => {
  const t = montarTrilha(bims(), { codigo: 'c' });
  assert.equal(t.agora, 'c');
  assert.equal(t.foco, 1);
  const s1 = t.secoes[0];
  assert.deepEqual(s1.nos.map((n) => n.estado), ['feito', 'feito', 'agora', 'aberta', 'chefao_fechado']);
  assert.deepEqual(s1.nos.map((n) => n.x), [0, 57, 80, 57, 0]);
  assert.equal(s1.nos[1].lado, 'esquerda');
  assert.deepEqual([s1.feitas, s1.total, s1.abertas, s1.posicao, s1.recolhida], [2, 4, 4, 'atual', false]);
});

test('trilha: atual fechada ou ausente cai na primeira aberta ainda não dominada', () => {
  assert.equal(montarTrilha(bims(), { codigo: 'e' }).agora, 'c');
  assert.equal(montarTrilha(bims(), null).agora, 'c');
});

test('trilha: tudo dominado usa a primeira aberta; nenhuma aberta, sem agora e foco no 1º bimestre', () => {
  const tudo = [{ numero: 1, habilidades: [feita('a'), feita('b')] }];
  assert.equal(montarTrilha(tudo, null).agora, 'a');
  const nada = [{ numero: 1, habilidades: [hab('a', { aberta: false })] }, { numero: 2, habilidades: [hab('b', { aberta: false })] }];
  const t = montarTrilha(nada, { codigo: 'a' });
  assert.equal(t.agora, null);
  assert.equal(t.foco, 1);
  assert.ok(t.secoes.every((s) => s.fechada));
  assert.equal(montarTrilha([], null).foco, null);
});

test('trilha: bimestres de fora ficam recolhidos; o fechado leva a data de abertura', () => {
  const t = montarTrilha(bims(), { codigo: 'c' }, { abreEm: { 2: '12/04' } });
  const s2 = t.secoes[1];
  assert.deepEqual([s2.posicao, s2.recolhida, s2.fechada, s2.abreEm, s2.feitas], ['proximo', true, true, '12/04', 0]);
  assert.equal(t.secoes[0].abreEm, null);
  assert.equal(montarTrilha(bims(), { codigo: 'c' }).secoes[1].abreEm, null);
  const so2 = montarTrilha([{ numero: 1, habilidades: [feita('a')] }, { numero: 2, habilidades: [hab('b')] }], { codigo: 'b' });
  assert.equal(so2.secoes[0].posicao, 'anterior');
  assert.equal(so2.secoes[0].recolhida, true);
});

test('trilha: chefão com troféu vira conquistado e não conta como habilidade feita', () => {
  const t = montarTrilha(bims(), { codigo: 'c' }, { chefoes: [], trofeus: [1] });
  assert.equal(t.secoes[0].nos.at(-1).estado, 'chefao_feito');
  assert.equal(t.secoes[0].feitas, 2);
  assert.equal(montarTrilha(bims(), { codigo: 'c' }, { chefoes: [1], trofeus: [1] }).secoes[0].nos.at(-1).estado, 'chefao_feito');
});

test('trilha: chefão liberado vira vermelho; nó leva medalha e percentual', () => {
  const t = montarTrilha(bims(), { codigo: 'c' }, { chefoes: [1] });
  const chefao = t.secoes[0].nos.at(-1);
  assert.deepEqual([chefao.tipo, chefao.estado, chefao.bimestre], ['chefao', 'chefao', 1]);
  const ouro = montarTrilha([{ numero: 1, habilidades: [hab('z', { situacao: 'dominada', medalha: 'ouro', percentual: 100 }), hab('w')] }], null);
  assert.deepEqual([ouro.secoes[0].nos[0].medalha, ouro.secoes[0].nos[0].percentual], ['ouro', 100]);
  assert.equal(ouro.secoes[0].nos[1].percentual, 0);
  assert.equal(ouro.secoes[0].nos[1].medalha, null);
});
