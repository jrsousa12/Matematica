import test from 'node:test';
import assert from 'node:assert/strict';
import { TIPOS, QUANTAS, disponiveis, sortearMissoes, missoesDoDia, registrar, progresso } from '../js/motor/missoes-dia.js';

const tudo = { podeMissao: true, semLiberacao: false, errosNoCaderno: 7, temEstudo: true, podeRelampago: true, podeContas: true };
const dia = '2027-03-01';

test('só entram as missões que dá para cumprir hoje', () => {
  assert.deepEqual(disponiveis(tudo), Object.keys(TIPOS));
  assert.deepEqual(disponiveis({ ...tudo, errosNoCaderno: 0 }).includes('erros'), false);
  assert.deepEqual(disponiveis({ ...tudo, semLiberacao: true }), ['erros', 'estudo', 'relampago', 'contas']);
  assert.deepEqual(disponiveis({ ...tudo, podeContas: false, podeMissao: false, temEstudo: false, podeRelampago: false }), ['erros']);
  assert.deepEqual(disponiveis(), []);
  // Sem erros no caderno, nenhum sorteio traz "revisar erros".
  for (let d = 1; d <= 28; d += 1) {
    const s = sortearMissoes(`2027-02-${String(d).padStart(2, '0')}`, { ...tudo, errosNoCaderno: 0 });
    assert.equal(s.ids.includes('erros'), false);
  }
});

test('3 por dia, sem repetir, e o mesmo sorteio para a mesma data e o mesmo aluno', () => {
  const a = sortearMissoes(dia, tudo, 'aluno-1');
  assert.equal(a.ids.length, QUANTAS);
  assert.equal(new Set(a.ids).size, QUANTAS);
  assert.deepEqual(sortearMissoes(dia, tudo, 'aluno-1'), a);
  // Ao longo do mês, o sorteio varia (não é sempre o mesmo trio).
  const trios = new Set();
  for (let d = 1; d <= 28; d += 1) trios.add(sortearMissoes(`2027-02-${String(d).padStart(2, '0')}`, tudo, 'aluno-1').ids.join());
  assert.ok(trios.size > 3);
  // Com menos de 3 possíveis, vêm as que houver; sem nenhuma, a lista fica vazia.
  assert.deepEqual(sortearMissoes(dia, { errosNoCaderno: 2, temEstudo: true }).ids.sort(), ['erros', 'estudo']);
  assert.deepEqual(sortearMissoes(dia, {}).ids, []);
});

test('as contas do dia são sempre uma das 3, no meio; as outras duas são sorteadas', () => {
  for (let d = 1; d <= 28; d += 1) {
    const s = sortearMissoes(`2027-02-${String(d).padStart(2, '0')}`, tudo, 'x');
    assert.deepEqual([s.ids[1], s.ids.length, s.metas.contas], ['contas', 3, 10]);
  }
  assert.deepEqual(sortearMissoes(dia, { podeContas: true }).ids, ['contas']);
  let e = sortearMissoes(dia, { podeContas: true });
  for (let i = 0; i < 12; i += 1) e = registrar(e, { tipo: 'conta' }, dia);
  assert.deepEqual(progresso(e).lista[0], { id: 'contas', titulo: 'Faça as 10 contas do dia', meta: 10, feito: 10, pct: 100, cumprida: true });
});

test('metas: revisar até 3 erros (menos, se o caderno tem menos) e acertar 5 seguidas', () => {
  const s = (n) => sortearMissoes(dia, { errosNoCaderno: n });
  assert.deepEqual(s(7).metas, { erros: 3 });
  assert.deepEqual(s(1).metas, { erros: 1 });
  assert.equal(progresso(s(1)).lista[0].titulo, 'Revise 1 erro');
  assert.equal(progresso(s(2)).lista[0].titulo, 'Revise 2 erros');
  assert.equal(TIPOS.seguidas.titulo(TIPOS.seguidas.meta()), 'Acerte 5 seguidas');
  for (const id of ['trilha', 'estudo', 'relampago']) assert.equal(TIPOS[id].meta(), 1);
});

test('o estado de hoje fica; o de ontem some sem deixar nada', () => {
  const hoje = registrar(sortearMissoes(dia, tudo), { tipo: 'estudo' }, dia);
  assert.equal(missoesDoDia(hoje, dia, { ...tudo, errosNoCaderno: 0 }), hoje); // caderno zerado no meio do dia não muda o sorteio
  const amanha = missoesDoDia(hoje, '2027-03-02', tudo);
  assert.equal(amanha.dia, '2027-03-02');
  assert.equal(amanha.contagem.estudo, 0);
  assert.deepEqual(missoesDoDia(null, dia, tudo, 'x'), sortearMissoes(dia, tudo, 'x'));
});

test('registrar soma cada acontecimento sem mexer no objeto recebido', () => {
  const ini = { dia, ids: ['trilha', 'erros', 'relampago'], metas: { trilha: 1, erros: 3, relampago: 1 }, contagem: {} };
  let e = ini;
  for (const tipo of ['missao', 'erro_revisado', 'erro_revisado', 'estudo', 'relampago']) e = registrar(e, { tipo }, dia);
  assert.deepEqual(ini.contagem, {});
  assert.deepEqual(e.contagem, { trilha: 1, seguidas: 0, atual: 0, erros: 2, estudo: 1, relampago: 1, contas: 0 });
  assert.equal(registrar(e, { tipo: 'outro' }, dia), e);
  assert.equal(registrar(e, { tipo: 'missao' }, '2027-03-02'), e); // de outro dia, ignora
  assert.equal(registrar(null, { tipo: 'missao' }, dia), null);
});

test('acertos seguidos: o erro zera a corrida, mas o melhor do dia fica', () => {
  let e = sortearMissoes(dia, tudo);
  const resp = (certa) => { e = registrar(e, { tipo: 'resposta', certa }, dia); };
  [true, true, true, false, true].forEach(resp);
  assert.equal(e.contagem.atual, 1);
  assert.equal(e.contagem.seguidas, 3);
  [true, true, true, true].forEach(resp);
  assert.equal(e.contagem.seguidas, 5);
});

test('progresso: quanto fez, porcentagem, cumpridas e as três do dia', () => {
  const vazio = progresso(null);
  assert.deepEqual(vazio, { lista: [], cumpridas: 0, todas: false, trilhas: 0 });
  let e = { dia, ids: ['seguidas', 'erros', 'estudo'], metas: { seguidas: 5, erros: 3, estudo: 1 }, contagem: {} };
  let p = progresso(e);
  assert.deepEqual(p.lista.map((m) => [m.id, m.feito, m.pct, m.cumprida]), [['seguidas', 0, 0, false], ['erros', 0, 0, false], ['estudo', 0, 0, false]]);
  for (let i = 0; i < 6; i += 1) e = registrar(e, { tipo: 'resposta', certa: true }, dia);
  e = registrar(e, { tipo: 'erro_revisado' }, dia);
  p = progresso(e);
  assert.deepEqual(p.lista[0], { id: 'seguidas', titulo: 'Acerte 5 seguidas', meta: 5, feito: 5, pct: 100, cumprida: true }); // não passa da meta
  assert.deepEqual([p.lista[1].feito, p.lista[1].pct], [1, 33]);
  assert.equal(p.cumpridas, 1);
  assert.equal(p.todas, false);
  e = registrar(registrar(registrar(e, { tipo: 'erro_revisado' }, dia), { tipo: 'erro_revisado' }, dia), { tipo: 'estudo' }, dia);
  p = progresso(e);
  assert.equal(p.cumpridas, 3);
  assert.equal(p.todas, true);
  assert.equal(progresso({ dia, ids: [], metas: {} }).todas, false);
  assert.equal(progresso(registrar(e, { tipo: 'missao' }, dia)).trilhas, 1, 'conta a missão da trilha mesmo fora das 3 (baú pequeno)');
});
