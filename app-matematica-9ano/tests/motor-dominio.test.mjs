import test from 'node:test';
import assert from 'node:assert/strict';
import {
  registrarResposta, percentualRecente, definirInicio, dominioDeRespostas, situacaoDe, dominioVazio
} from '../js/motor/dominio.js';

const H = '9N1.5';
const MC = 'multipla_escolha';

// Aplica uma lista de acertos/erros (true/false) e devolve o último resultado.
function aplicar(lista, { tipo = MC, reg = null, opcoes } = {}) {
  let r = { dominio: reg };
  lista.forEach((correta, i) => { r = registrarResposta(r.dominio, H, { questao_id: `q${i}`, tipo, correta }, `t${i}`, opcoes); });
  return r;
}

test('sem respostas a situação é prática', () => {
  assert.equal(dominioVazio(H).situacao, 'pratica');
});

test('menos de 5 respostas: ainda prática, mesmo errando tudo', () => {
  assert.equal(aplicar([false, false, false, false]).dominio.situacao, 'pratica');
});

test('abaixo de 50% nas últimas 10 vira reforço', () => {
  assert.equal(aplicar([false, false, true, false, false, true]).dominio.situacao, 'reforco');
});

test('de 50% a 79% é prática', () => {
  assert.equal(aplicar([true, true, true, false, false, true, true, false, true, false]).dominio.situacao, 'pratica');
});

test('80% mas com menos de 20 respondidas ainda não domina', () => {
  const r = aplicar(Array(10).fill(true));
  assert.equal(r.dominio.situacao, 'pratica');
  assert.equal(r.dominio.medalha, 'bronze');
});

test('80% com 20 respondidas: dominada com medalha prata, avisada uma vez', () => {
  const r = aplicar(Array(20).fill(true));
  assert.equal(r.dominio.situacao, 'dominada');
  assert.equal(r.dominio.medalha, 'prata');
  assert.equal(r.dominio.total, 20);
  const seguinte = registrarResposta(r.dominio, H, { questao_id: 'x', tipo: MC, correta: true }, 'tx');
  assert.equal(seguinte.dominouAgora, false);
});

test('a resposta que fecha as 20 avisa que dominou agora', () => {
  const quase = aplicar(Array(19).fill(true));
  const fim = registrarResposta(quase.dominio, H, { questao_id: 'z', tipo: MC, correta: true }, 'tz');
  assert.equal(fim.dominouAgora, true);
  assert.equal(fim.medalhaNova, 'prata');
});

test('bronze: 60% nas últimas 10 (precisa de 10 respostas)', () => {
  assert.equal(aplicar([true, true, true, true, true, true]).dominio.medalha, null);
  const r = aplicar([true, true, true, false, false, true, true, false, true, false]);
  assert.equal(r.dominio.medalha, 'bronze');
  assert.equal(r.medalhaNova, 'bronze');
});

test('só guarda as últimas 10 e o total conta o ano todo', () => {
  const r = aplicar(Array(15).fill(true));
  assert.equal(r.dominio.ultimas.length, 10);
  assert.equal(r.dominio.total, 15);
  assert.equal(r.dominio.acertos_total, 15);
});

test('verdadeiro ou falso vale meia questão no total e no acerto', () => {
  const r = aplicar([true, false], { tipo: 'verdadeiro_falso' });
  assert.equal(r.dominio.total, 1);
  assert.equal(r.dominio.acertos_total, 0.5);
  const misto = registrarResposta(r.dominio, H, { questao_id: 'm', tipo: MC, correta: true }, 'tm');
  assert.equal(percentualRecente(misto.dominio.ultimas), 75); // 1,5 de 2
});

test('ouro: 80% mantido depois da revisão de 21 dias; a de outra etapa não dá', () => {
  const dominada = aplicar(Array(20).fill(true)).dominio;
  const comum = registrarResposta(dominada, H, { questao_id: 'a', tipo: MC, correta: true }, 'ta', { revisao21: false });
  assert.equal(comum.dominio.medalha, 'prata');
  const ouro = registrarResposta(dominada, H, { questao_id: 'b', tipo: MC, correta: true }, 'tb', { revisao21: true });
  assert.equal(ouro.dominio.medalha, 'ouro');
  assert.equal(ouro.medalhaNova, 'ouro');
  const errou = registrarResposta(dominada, H, { questao_id: 'c', tipo: MC, correta: false }, 'tc', { revisao21: true });
  assert.equal(errou.dominio.medalha, 'prata');
});

test('a medalha ganha nunca se perde, mesmo se o domínio cair', () => {
  let d = aplicar(Array(20).fill(true)).dominio;
  d = aplicar(Array(10).fill(false), { reg: d }).dominio;
  assert.equal(d.situacao, 'reforco');
  assert.equal(d.medalha, 'prata');
});

test('diagnóstica: 0 de 2 começa em reforço, 2 de 2 adiantada, 1 de 2 prática', () => {
  assert.equal(definirInicio(null, H, 0, 2).situacao, 'reforco');
  assert.equal(definirInicio(null, H, 2, 2).inicio, 'adiantado');
  assert.equal(definirInicio(null, H, 1, 2).situacao, 'pratica');
  assert.equal(definirInicio(null, H, 0, 0).inicio, null);
});

test('depois de 5 respostas a diagnóstica deixa de mandar', () => {
  const ini = definirInicio(null, H, 0, 2);
  assert.equal(situacaoDe(ini), 'reforco');
  const r = aplicar([true, true, true, true, true], { reg: ini });
  assert.equal(r.dominio.situacao, 'pratica');
});

test('reconstrói o domínio de respostas antigas, ignorando diagnóstica e sem habilidade', () => {
  const respostas = [
    { questao_id: 'a', habilidade: H, correta: true, respondida_em: '2026-02-01T10:00' },
    { questao_id: 'b', habilidade: H, correta: false, respondida_em: '2026-02-02T10:00' },
    { questao_id: 'c', habilidade: '9N2.1', correta: true, respondida_em: '2026-02-03T10:00', tipo: 'verdadeiro_falso' },
    { questao_id: 'd', habilidade: H, correta: true, respondida_em: '2026-02-04T10:00', origem: 'diagnostica' },
    { questao_id: 'e', correta: true, respondida_em: '2026-02-05T10:00' }
  ];
  const lista = dominioDeRespostas(respostas, () => MC);
  assert.equal(lista.length, 2);
  const a = lista.find((d) => d.habilidade === H);
  assert.equal(a.total, 2);
  assert.equal(a.acertos_total, 1);
  assert.equal(lista.find((d) => d.habilidade === '9N2.1').total, 0.5);
});
