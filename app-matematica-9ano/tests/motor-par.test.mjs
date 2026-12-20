// Par astronauta + tatu-bola (P6e): quem tem o par ativo e quais desafios já terminaram.
import test from 'node:test';
import assert from 'node:assert/strict';
import { situacaoDoPar } from '../js/motor/par.js';

const venceu = (bimestre, acertos = 9, total = 10) => ({ codigo: `D-${bimestre}`, bimestre, tentativas: [{ acertos, total, dia: '2027-03-01' }] });
const calendario = { provas: [{ bimestre: 1, data: '2027-04-12' }, { bimestre: 2, data: '2027-06-20' }] };

test('sem desafio ou sem vitória: nenhum par e nenhum concluído', () => {
  assert.deepEqual(situacaoDoPar(undefined, calendario, '2027-03-10'), { ativo: null, concluidos: [] });
  assert.deepEqual(situacaoDoPar([venceu(1, 7, 10)], calendario, '2027-03-10'), { ativo: null, concluidos: [] });
});

test('par ativo até o dia da prova, com a nota e a data final', () => {
  assert.deepEqual(situacaoDoPar([venceu(1)], calendario, '2027-04-12'), { ativo: { bimestre: 1, fim: '2027-04-12', nota: 90 }, concluidos: [] });
});

test('depois da prova o par some e o desafio vira concluído; o do bimestre seguinte fica ativo', () => {
  const r = situacaoDoPar([venceu(2), venceu(1, 8, 10)], calendario, '2027-04-13');
  assert.deepEqual(r.concluidos, [{ bimestre: 1, fim: '2027-04-12', nota: 80 }]);
  assert.equal(r.ativo.bimestre, 2);
});

test('sem data de prova cadastrada o par vale sempre', () => {
  assert.deepEqual(situacaoDoPar([venceu(1)], { provas: [] }, '2030-01-01'), { ativo: { bimestre: 1, fim: null, nota: 90 }, concluidos: [] });
});
