import test from 'node:test';
import assert from 'node:assert/strict';
import { novoErro, novaHabilidade, resolverRevisao, vencidas, processarResposta, aplicarNaFila } from '../js/motor/revisao.js';

test('erro entra na fila para o dia seguinte', () => {
  const e = novoErro('q1', '9N1.5', '2027-02-01');
  assert.deepEqual(e, { tipo_item: 'questao', item: 'q1', habilidade: '9N1.5', etapa: 1, proxima: '2027-02-02', tentativas: 0 });
});

test('acertos na revisão avançam 1 -> 3 -> 7 -> 21 e encerram', () => {
  let item = novoErro('q1', 'h', '2027-02-01');
  const dias = [];
  let dia = item.proxima;
  for (let i = 0; i < 3; i++) {
    const r = resolverRevisao(item, true, dia);
    item = r.item;
    dias.push([item.etapa, item.proxima]);
    dia = item.proxima;
  }
  assert.deepEqual(dias.map((d) => d[0]), [3, 7, 21]);
  assert.equal(dias[0][1], '2027-02-05'); // 02-02 + 3
  const fim = resolverRevisao(item, true, dia);
  assert.equal(fim.item, null);
  assert.equal(fim.revisao21, true);
});

test('erro na revisão volta para a etapa 1', () => {
  let item = { ...novoErro('q1', 'h', '2027-02-01'), etapa: 7, proxima: '2027-02-20', tentativas: 2 };
  const r = resolverRevisao(item, false, '2027-02-20');
  assert.equal(r.item.etapa, 1);
  assert.equal(r.item.proxima, '2027-02-21');
  assert.equal(r.item.tentativas, 3);
  assert.equal(r.revisao21, false);
});

test('vencidas: só as que venceram, a mais atrasada primeiro', () => {
  const fila = [
    { ...novoErro('b', 'h', '2027-02-05'), proxima: '2027-02-06' },
    { ...novoErro('a', 'h', '2027-02-01'), proxima: '2027-02-02' },
    { ...novoErro('c', 'h', '2027-02-01'), proxima: '2027-03-01' }
  ];
  assert.deepEqual(vencidas(fila, '2027-02-10').map((f) => f.item), ['a', 'b']);
  assert.deepEqual(vencidas(fila, '2027-02-01'), []);
});

test('erro na prática comum cria item; acerto na prática comum não mexe na fila', () => {
  let ef = processarResposta([], { questao_id: 'q1', habilidade: 'h', correta: false, origem: 'missao', dia: '2027-02-01' });
  assert.equal(ef.colocar.length, 1);
  assert.equal(ef.colocar[0].etapa, 1);
  ef = processarResposta([], { questao_id: 'q1', habilidade: 'h', correta: true, origem: 'missao', dia: '2027-02-01' });
  assert.deepEqual(ef, { colocar: [], remover: [], revisao21: false });
});

test('revisão de questão: acerto avança, erro volta para 1 sem duplicar', () => {
  const fila = [{ ...novoErro('q1', 'h', '2027-02-01'), proxima: '2027-02-02' }];
  const certo = processarResposta(fila, { questao_id: 'q1', habilidade: 'h', correta: true, origem: 'revisao', item_revisao: 'q1', dia: '2027-02-02' });
  assert.equal(aplicarNaFila(fila, certo)[0].etapa, 3);
  const errado = processarResposta(fila, { questao_id: 'q1', habilidade: 'h', correta: false, origem: 'revisao', item_revisao: 'q1', dia: '2027-02-02' });
  const nova = aplicarNaFila(fila, errado);
  assert.equal(nova.length, 1);
  assert.equal(nova[0].etapa, 1);
});

test('revisão de habilidade: a questão errada também entra na fila; acerto em 21 dias libera o ouro', () => {
  const hab = { ...novaHabilidade('h', '2027-02-01'), etapa: 21, proxima: '2027-03-30', tentativas: 3 };
  const ok = processarResposta([hab], { questao_id: 'q9', habilidade: 'h', correta: true, origem: 'revisao', item_revisao: 'h', dia: '2027-03-30' });
  assert.equal(ok.revisao21, true);
  assert.deepEqual(ok.remover, ['h']);
  const ruim = processarResposta([hab], { questao_id: 'q9', habilidade: 'h', correta: false, origem: 'revisao', item_revisao: 'h', dia: '2027-03-30' });
  assert.equal(ruim.revisao21, false);
  const fila = aplicarNaFila([hab], ruim);
  assert.deepEqual(fila.map((f) => `${f.tipo_item}:${f.item}:${f.etapa}`).sort(), ['habilidade:h:1', 'questao:q9:1']);
});

test('habilidade dominada entra com etapa 1', () => {
  const h = novaHabilidade('9N2.1', '2027-02-10');
  assert.equal(h.tipo_item, 'habilidade');
  assert.equal(h.proxima, '2027-02-11');
});
