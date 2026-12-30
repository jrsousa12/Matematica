// Contas do dia (A2): ponto de partida, as 10 contas do dia e a subida de degrau.
import test from 'node:test';
import assert from 'node:assert/strict';
import * as T from '../js/motor/contas-treino.js';
import { contaDe } from '../js/motor/contas.js';

// Aluno que sabe até um degrau (inclusive)
function sondar(sabeAte, semente = 'ana') {
  const r = [];
  for (let c = T.contaDaSondagem(r, semente); c; c = T.contaDaSondagem(r, semente)) r.push({ id: c.id, certa: c.degrau <= sabeAte });
  return r;
}
const feito = (contas, acertos) => contas.map((c, i) => ({ id: c.id, certa: i < acertos, codigo: i < acertos ? '' : 'sem_vai_um' }));
const noDegrau = (degrau, mais = {}) => ({ ...T.treinoNovo(), comecou: true, degrau, ...mais });

test('sondagem: para no primeiro degrau que o aluno não sabe, com até 12 contas', () => {
  for (let sabe = 0; sabe <= 9; sabe += 1) {
    const r = sondar(sabe);
    assert.equal(T.situacaoDaSondagem(r).degrau, sabe + 1);
    assert.equal(r.length, sabe + 2);
    assert.equal(new Set(r.map((x) => x.id)).size, r.length);
  }
  const tudo = sondar(10);
  assert.deepEqual([tudo.length, T.comecarTreino(T.treinoNovo(), tudo).degrau, T.comecarTreino(T.treinoNovo(), tudo).comecou], [10, 10, true]);
});

test('sondagem: um deslize não segura o aluno, e na 12ª conta ela acaba', () => {
  const deslize = [false, true].map((certa) => ({ id: 'x', certa }));
  assert.deepEqual(T.situacaoDaSondagem(deslize), { degrau: 2, acabou: false });
  const sempreNaSegunda = Array.from({ length: 12 }, (_, i) => ({ id: 'x', certa: i % 2 === 1 }));
  assert.deepEqual(T.situacaoDaSondagem(sempreNaSegunda), { degrau: 7, acabou: true });
  assert.equal(T.contaDaSondagem(sempreNaSegunda, 'a'), null);
  assert.deepEqual(T.contaDaSondagem([], 'a'), T.contaDaSondagem([], 'a'));
});

test('contas do dia: 10 diferentes, 7 do degrau e 3 de antes, abrindo com uma já vencida; mudam a cada dia', () => {
  for (let d = 1; d <= 10; d += 1) {
    const t = noDegrau(d), c = T.contasDoDia(t, '2027-03-01', 'ana');
    assert.equal(new Set(c.map((x) => x.id)).size, 10);
    assert.equal(c.filter((x) => x.degrau === d).length, d === 1 ? 10 : 7);
    assert.ok(c.every((x) => x.degrau <= d) && (d === 1 || c[0].degrau < d));
    assert.deepEqual(T.contasDoDia(t, '2027-03-01', 'ana'), c);
    assert.notDeepEqual(T.contasDoDia(t, '2027-03-02', 'ana'), c);
    assert.notDeepEqual(T.contasDoDia(t, '2027-03-01', 'bia'), c);
  }
  const tipos = new Set(T.contasDoDia(noDegrau(8), '2027-03-01', 'ana').filter((x) => x.degrau === 8).map((x) => x.tipo));
  assert.equal(tipos.size, 5, 'os 5 tipos de fração aparecem no mesmo dia');
});

test('contas do dia: as erradas voltam, no máximo 3, e código desconhecido é ignorado', () => {
  const t = noDegrau(3, { voltam: ['raiz:9', 'vezes:24:13', 'tabuada:7:8', 'soma:47:38', 'vezes:47:6'] });
  assert.deepEqual(T.voltamAmanha(t), ['vezes:24:13', 'tabuada:7:8', 'soma:47:38']);
  const c = T.contasDoDia(t, '2027-03-01', 'ana');
  for (const id of T.voltamAmanha(t)) assert.ok(c.some((x) => x.id === id));
  assert.deepEqual([c.length, c.filter((x) => x.degrau === 3).length], [10, 7]);
});

test('caminho completo: as 10 contas vêm de degraus misturados', () => {
  const c = T.contasDoDia(noDegrau(10, { completo: true }), '2027-03-01', 'ana');
  assert.equal(c.length, 10);
  assert.ok(new Set(c.map((x) => x.degrau)).size >= 4);
});

test('fim do dia: 8 de 10 em dois dias, mesmo separados, sobe de degrau', () => {
  const t0 = noDegrau(3), dia = (t, d, ac) => T.fecharDia(t, d, feito(T.contasDoDia(t, d, 'ana'), ac));
  const a = dia(t0, '2027-03-01', 8);
  assert.deepEqual([a.acertos, a.total, a.valeu, a.bom, a.subiu, a.faltamDias, a.treino.degrau], [8, 10, true, true, false, 1, 3]);
  assert.deepEqual(t0, noDegrau(3), 'o treino recebido não muda');
  const fraco = dia(a.treino, '2027-03-02', 7);
  assert.deepEqual([fraco.bom, fraco.faltamDias], [false, 1]);
  const b = dia(fraco.treino, '2027-03-05', 10);
  assert.deepEqual([b.subiu, b.treino.degrau, b.treino.bons, b.faltamDias], [true, 4, [], 2]);
  assert.deepEqual([b.degrau, b.dias], [3, [{ dia: '2027-03-01', acertos: 8 }, { dia: '2027-03-05', acertos: 10 }]]);
});

test('fim do dia: refazer no mesmo dia treina, mas não conta de novo', () => {
  const t = noDegrau(2), c = feito(T.contasDoDia(t, '2027-03-01', 'ana'), 10);
  const a = T.fecharDia(t, '2027-03-01', c), b = T.fecharDia(a.treino, '2027-03-01', c);
  assert.deepEqual([b.valeu, b.bom, b.subiu, b.treino.bons, b.treino.dias], [false, false, false, [{ dia: '2027-03-01', acertos: 10 }], { '2027-03-01': 2 }]);
});

test('fim do dia: erradas entram na volta, a certa sai, e os erros ficam por dia e tipo de conta', () => {
  const t = noDegrau(1, { voltam: ['soma:47:38', 'soma:58:27', ...Array.from({ length: 11 }, (_, i) => `soma:${60 + i}:39`)] });
  const r = T.fecharDia(t, '2027-03-01', [{ id: 'soma:47:38', certa: true, codigo: '' }, { id: 'soma:19:19', certa: false, codigo: 'sem_vai_um' }, { id: 'menos:62:28', certa: false, codigo: '' }]);
  assert.equal(r.treino.voltam.length, 12);
  assert.ok(!r.treino.voltam.includes('soma:47:38'));
  assert.deepEqual(r.treino.voltam.slice(-2), ['soma:19:19', 'menos:62:28']);
  assert.deepEqual(r.treino.erros, { '2027-03-01': { 'soma:sem_vai_um': 1 } });
  const errou = [{ id: 'dsoma:7:6,8', certa: false, codigo: 'sem_virgula' }, { id: 'soma:19:19', certa: false, codigo: 'sem_vai_um' }];
  const b = T.fecharDia(r.treino, '2027-03-01', errou).treino;
  assert.deepEqual([b.erros, b.dias], [{ '2027-03-01': { 'soma:sem_vai_um': 2, 'dsoma:sem_virgula': 1 } }, { '2027-03-01': 1 }]);
  const c = T.fecharDia(b, '2027-03-28', errou.slice(1)).treino;
  assert.deepEqual([Object.keys(c.erros), c.dias], [['2027-03-01', '2027-03-28'], { '2027-03-01': 1, '2027-03-28': 1 }]);
  assert.deepEqual(Object.keys(T.fecharDia(c, '2027-03-29', []).treino.erros), ['2027-03-28'], 'só as 4 últimas semanas');
  assert.ok(contaDe('soma:19:19'));
});

test('último degrau: dois dias bons completam o caminho, que não sobe mais', () => {
  const t = noDegrau(10, { bons: [{ dia: '2027-03-01', acertos: 8 }] }), dez = (x, d) => T.fecharDia(x, d, feito(T.contasDoDia(x, d, 'ana'), 9));
  const a = dez(t, '2027-03-02');
  assert.deepEqual([a.subiu, a.treino.completo, a.treino.degrau, a.faltamDias], [true, true, 10, 0]);
  const b = dez(a.treino, '2027-03-03');
  assert.deepEqual([b.subiu, b.bom, b.treino.degrau], [false, false, 10]);
});
