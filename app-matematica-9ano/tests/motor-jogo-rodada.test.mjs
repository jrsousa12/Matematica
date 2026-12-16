// Molde dos jogos rápidos (Etapa 8, F8.0): rodada, recorde e moedas do dia.
import test from 'node:test';
import assert from 'node:assert/strict';
import {
  novaRodada, itemAtual, responder, avancar, encerrar, pontosDaRodada, itensLiberados, sortearItens,
  normalizarJogos, partidasPagasRestantes, fecharPartida, MOEDAS_POR_PARTIDA, PARTIDAS_PAGAS_POR_DIA
} from '../js/motor/jogo-rodada.js';

test('rodada anda item a item, conta acertos e acertos seguidos', () => {
  let r = novaRodada(['a', 'b', 'c']);
  assert.equal(itemAtual(r), 'a');
  assert.equal(avancar(r), r, 'não avança sem responder');
  r = responder(r, true);
  assert.equal(responder(r, false), r, 'um item só aceita uma resposta');
  r = avancar(responder(avancar(r), true));
  assert.equal(r.acertos, 2);
  assert.equal(r.melhor_seguidos, 2);
  r = avancar(responder(r, false));
  assert.equal(r.fim, true);
  assert.equal(itemAtual(r), null);
  assert.deepEqual([pontosDaRodada(r), r.erros, r.seguidos, r.melhor_seguidos], [2, 1, 0, 2]);
});

test('rodada sem itens é recusada e encerrar termina na hora', () => {
  assert.throws(() => novaRodada([]));
  assert.equal(encerrar(novaRodada([1])).fim, true);
});

test('só entram itens de habilidades liberadas; sem habilidade vale para todos', () => {
  const lista = [{ id: 1, habilidade: '9N1.5' }, { id: 2, habilidades: ['9A1.1', '9N1.1'] }, { id: 3, habilidade: '9G1.1' }, { id: 4 }];
  const ids = itensLiberados(lista, [{ codigo: '9N1.5' }, '9N1.1']).map((i) => i.id);
  assert.deepEqual(ids, [1, 2, 4]);
});

test('sortear devolve n itens diferentes com a mesma semente', () => {
  const rand = () => 0.3;
  const a = sortearItens([1, 2, 3, 4, 5], 3, rand);
  assert.equal(a.length, 3);
  assert.equal(new Set(a).size, 3);
  assert.deepEqual(a, sortearItens([1, 2, 3, 4, 5], 3, rand));
});

test('5 moedas por partida, só 3 pagas por dia, e o dia seguinte zera', () => {
  let cfg = null;
  const ganhos = [];
  for (let i = 0; i < 4; i++) {
    const r = fecharPartida(cfg, { jogo: 'decida', pontos: 1, total: 8, dia: '2027-03-01', quando: 'x' });
    ganhos.push(r.moedas);
    cfg = r.jogos;
  }
  assert.deepEqual(ganhos, [MOEDAS_POR_PARTIDA, MOEDAS_POR_PARTIDA, MOEDAS_POR_PARTIDA, 0]);
  assert.equal(partidasPagasRestantes(cfg, '2027-03-01'), 0);
  assert.equal(partidasPagasRestantes(cfg, '2027-03-02'), PARTIDAS_PAGAS_POR_DIA);
  assert.equal(fecharPartida(cfg, { jogo: 'memoria', pontos: 0, total: 6, dia: '2027-03-02', quando: 'x' }).moedas, MOEDAS_POR_PARTIDA);
  assert.equal(cfg.partidas.decida, 4);
});

test('recorde por jogo: precisa passar o anterior e zero nunca é recorde', () => {
  let r = fecharPartida(null, { jogo: 'decida', pontos: 0, total: 8, dia: 'd', quando: 'q' });
  assert.equal(r.recorde, false);
  r = fecharPartida(r.jogos, { jogo: 'decida', pontos: 5, total: 8, dia: 'd', quando: 'q1' });
  assert.deepEqual([r.recorde, r.recordeAnterior], [true, 0]);
  r = fecharPartida(r.jogos, { jogo: 'decida', pontos: 5, total: 8, dia: 'd', quando: 'q2' });
  assert.equal(r.recorde, false, 'empatar não é recorde');
  assert.equal(r.jogos.recordes.decida.quando, 'q1');
  r = fecharPartida(r.jogos, { jogo: 'memoria', pontos: 2, total: 6, dia: 'd', quando: 'q3' });
  assert.equal(r.recorde, true, 'cada jogo tem o seu recorde');
});

test('config ausente ou estragada vira o padrão', () => {
  assert.deepEqual(normalizarJogos(undefined), { dia: null, pagas: 0, recordes: {}, partidas: {} });
  assert.equal(normalizarJogos({ pagas: 'x' }).pagas, 0);
});
