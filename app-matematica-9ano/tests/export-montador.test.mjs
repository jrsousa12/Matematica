// Testes do montador do arquivo 2.0 (js/export/montador-2.js): funções puras, sem banco.
import test from 'node:test';
import assert from 'node:assert/strict';
import { montarSnapshot2, resumirRespostas, SCHEMA_VERSION_2 } from '../js/export/montador-2.js';

const base = {
  quando: '2027-04-20T21:00:00-03:00',
  meta: { app_version: '2.0.0', content_version: '2027.1.0' },
  perfil: { nome: 'Ana', ra: '123', turma_codigo: '9A-2027', key: 'perfil' },
  progresso: { xp_total: 50, nivel: 1, moedas: 10, streak_atual: 1, streak_recorde: 1, freezes_usados_semana: 0,
    semana_ref: '2027-W16', ultima_missao_data: '2027-04-20', habilidade_atual: '9N1.5', dias_congelados: [], key: 'p' },
  respostas: [{ key: 1, id: 'r1', questao_id: 'b01_q01', resposta: 'C', correta: true }],
  badges: [{ id: 'primeira', conquistada: true }, { id: 'outra', conquistada: false }],
  log: { total_exportacoes: 2 }
};

test('monta o 2.0 com os campos do schema e sem campos internos', () => {
  const s = montarSnapshot2(base);
  assert.equal(s.schema_version, SCHEMA_VERSION_2);
  assert.equal(s.turma_codigo, '9A-2027');
  assert.deepEqual(s.perfil, { nome: 'Ana', ra: '123', criado_em: null });
  assert.equal(s.progresso.habilidade_atual, '9N1.5');
  assert.equal(s.progresso.dias_congelados, undefined);
  assert.equal(s.progresso.bloco_atual, undefined);
  assert.equal(s.respostas[0].key, undefined);
  assert.equal(s.respostas[0].resposta, 'C');
  assert.deepEqual(s.badges.map((b) => b.id), ['primeira']);
  assert.deepEqual(s.export_log, { ultima_exportacao: base.quando, total_exportacoes: 3 });
});

test('listas e blocos ausentes viram vazios com os valores padrão', () => {
  const s = montarSnapshot2({ ...base, respostas: undefined, badges: undefined, log: undefined });
  for (const l of ['sessoes', 'respostas', 'resumo_respostas', 'dominio_habilidade', 'revisao', 'badges']) {
    assert.deepEqual(s[l], [], l);
  }
  assert.equal(s.preferencias.leitura_voz, false);
  assert.deepEqual(s.liberacao.codigos, []);
  assert.equal(s.export_log.total_exportacoes, 1);
});

const r = (questao_id, resposta, correta, tipo = 'multipla_escolha') => ({ questao_id, habilidade: '9N1.5', tipo, resposta, correta });

test('resumo por questão conta vezes, acertos e cada letra escolhida', () => {
  const resumo = resumirRespostas([r('q1', 'B', false), r('q1', 'A', true), r('q1', 'B', false), r('q2', null, true)], 1);
  assert.deepEqual(resumo, [
    { questao_id: 'q1', habilidade: '9N1.5', bimestre: 1, vezes: 3, acertos: 1, escolhas: { B: 2, A: 1 } },
    { questao_id: 'q2', habilidade: '9N1.5', bimestre: 1, vezes: 1, acertos: 1, escolhas: {} }
  ]);
});

test('resumo soma ao anterior sem mudá-lo e separa por bimestre', () => {
  const anterior = resumirRespostas([r('q1', 'B', false)], 1);
  const copia = JSON.stringify(anterior);
  const novo = resumirRespostas([r('q1', 'C', false)], 2, anterior);
  assert.equal(JSON.stringify(anterior), copia);
  assert.equal(novo.length, 2);
  const somado = resumirRespostas([r('q1', 'C', false)], 1, anterior);
  assert.deepEqual(somado[0].escolhas, { B: 1, C: 1 });
});

test('numérica guarda as 5 respostas mais dadas e junta o resto em "outras"', () => {
  const digitadas = ['1', '1', '1', '2', '2', '3', '4', '5', '6', '7'];
  const resumo = resumirRespostas(digitadas.map((d) => r('n1', d, d === '1', 'numerica')), 1);
  assert.deepEqual(resumo[0].escolhas, { 1: 3, 2: 2, 3: 1, 4: 1, 5: 1, outras: 2 });
});

test('desafios (P6c): entram no arquivo só quando existem, sem campos internos', () => {
  assert.equal('desafios' in montarSnapshot2(base), false);
  assert.equal('desafios' in montarSnapshot2({ ...base, desafios: [] }), false);
  const d = { codigo: 'D-2345-6789', bimestre: 1, key: 'x', tentativas: [{ acertos: 8, total: 10, dia: '2027-03-10', extra: 1 }] };
  const s = montarSnapshot2({ ...base, desafios: [d] });
  assert.deepEqual(s.desafios, [{ codigo: 'D-2345-6789', bimestre: 1, tentativas: [{ acertos: 8, total: 10, dia: '2027-03-10' }] }]);
});
