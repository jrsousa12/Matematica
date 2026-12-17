// Etapa 6: regras do formato 2027 para os tipos novos, fichas de revisão, conferência de cálculo e Kahoot.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conferirQuestao } from './regras-questao.mjs';
import { linhasTipoNovo } from './descrever-tipos.mjs';
import { conferirPorConta } from '../calculo/conferir-questao.mjs';
import { converterQuestoes } from '../kahoot/kahoot.mjs';
import { contarDistratores } from '../analise-distratores.mjs';

const ctx = { habilidades: new Set(['9N1.5']) };
const base = {
  habilidade: '9N1.5', dificuldade: 'media', contextualizada: false, uso: 'pratica', ativa: true,
  fonte: { tipo: 'autoral' }, explicacao_acerto: 'Isso.', explicacao_erro: 'Reveja.',
};
const mult = { alternativas: ['2', '4', '6', '8'], correta: 'B', explicacao_alternativas: { A: 'a', C: 'c', D: 'd' } };
export const BONS = {
  lacuna: { ...base, id: '9N1.5_q901', tipo: 'lacuna', enunciado: '2 + ___ = 6', ...mult },
  predicao: { ...base, id: '9N1.5_q902', tipo: 'predicao', enunciado: 'Se dobrar o lado, a área...', ...mult },
  analise_erro: { ...base, id: '9N1.5_q903', tipo: 'analise_erro', enunciado: 'Ache o erro.', linhas: ['2x + 1 = 7', '2x = 8', 'x = 4'], correta: 2,
    explicacao_alternativas: { 1: 'é a equação dada' } },
  ordenar: { ...base, id: '9N1.5_q904', tipo: 'ordenar', enunciado: 'Ordene.', correta: ['-2', '0', '1/2', '3'] },
  ligar_pares: { ...base, id: '9N1.5_q905', tipo: 'ligar_pares', enunciado: 'Ligue.', correta: [['x + 1 = 3', '2'], ['2x = 8', '4'], ['x - 5 = 0', '5']] },
  calculo_guiado: { ...base, id: '9N1.5_q906', tipo: 'calculo_guiado', enunciado: 'Resolva 2x + 1 = 7.', passos: ['Quanto vale 2x?', 'Quanto vale x?'],
    correta: ['6', '3'], formas: [null, null], erros_previstos: [[{ resposta: '8', motivo: 'somou 1' }], []], conta: '(7 - 1) / 2' },
};

test('um exemplo certo de cada tipo novo passa', () => {
  for (const [tipo, q] of Object.entries(BONS)) assert.deepEqual(conferirQuestao(q, ctx), [], tipo);
});

test('erros de formato de cada tipo novo são apontados', () => {
  const p = (q) => conferirQuestao(q, ctx).join(' | ');
  assert.match(p({ ...BONS.lacuna, enunciado: '2 + 4 = 6' }), /___/);
  assert.match(p({ ...BONS.predicao, correta: 'E' }), /A, B, C ou D/);
  assert.match(p({ ...BONS.analise_erro, correta: 5 }), /número da linha/);
  assert.match(p({ ...BONS.analise_erro, explicacao_alternativas: { 2: 'x' } }), /linha com o erro/);
  assert.match(p({ ...BONS.ordenar, correta: ['a', 'a', 'b'] }), /repetidos/);
  assert.match(p({ ...BONS.ordenar, itens: ['a', 'b', 'c', 'd'] }), /mesmos itens/);
  assert.match(p({ ...BONS.ligar_pares, correta: [['a', '1'], ['b', '1'], ['c', '2']] }), /direita repetidos/);
  assert.match(p({ ...BONS.calculo_guiado, correta: ['6'] }), /uma resposta por passo/);
  assert.match(p({ ...BONS.calculo_guiado, correta: ['6', 'três'] }), /passo 2/);
  assert.match(p({ ...BONS.calculo_guiado, erros_previstos: [[{ resposta: '6', motivo: 'x' }], []] }), /mesmo valor/);
  assert.match(p({ ...BONS.ordenar, alternativas: ['a'] }), /não existem no tipo ordenar/);
});

test('fichas de revisão descrevem o gabarito', () => {
  const l = (q) => linhasTipoNovo(q, (t) => t).join('\n');
  assert.match(l(BONS.analise_erro), /Linha 2: 2x = 8 {2}\*\*\(o erro está aqui\)\*\*/);
  assert.match(l(BONS.ordenar), /-2 → 0 → 1\/2 → 3/);
  assert.match(l(BONS.ligar_pares), /2x = 8 ↔ 4/);
  assert.match(l(BONS.calculo_guiado), /Passo 2: Quanto vale x\? → \*\*3\*\*/);
});

test('conferência de cálculo: guiado pela conta do último passo; listas sem conta', () => {
  const cont = { auto: 0, manual: 0, lida: 0, vf: 0, pendente: [], repetidas: [], falhas: 0 };
  const falhas = [];
  const c = { cont, falha: (q, m) => falhas.push(`${q.id}: ${m}`), detalhe: false };
  conferirPorConta(BONS.calculo_guiado, c);
  conferirPorConta({ ...BONS.calculo_guiado, id: 'x', conta: '(7 + 1) / 2' }, c);
  ['analise_erro', 'ordenar', 'ligar_pares'].forEach((t) => conferirPorConta(BONS[t], c));
  assert.equal(cont.manual, 2);
  assert.equal(falhas.length, 1);
  assert.equal(cont.semConta, 3);
});

test('Kahoot: lacuna e predição entram; os outros tipos novos são pulados com motivo', () => {
  const r = converterQuestoes(Object.values(BONS));
  assert.deepEqual(r.linhas.map((x) => x.id), ['9N1.5_q901', '9N1.5_q902']);
  assert.ok(r.puladas.every((x) => /sem equivalente/.test(x.motivo)));
});

test('distratores: análise do erro conta linhas; ordenar compara com a lista gravada', () => {
  const resp = (id, resposta, i) => ({ id: `r${id}${i}`, questao_id: id, resposta });
  const respostas = [...Array(10)].map((_, i) => resp('9N1.5_q903', i < 6 ? '2' : '1', i))
    .concat([...Array(10)].map((_, i) => resp('9N1.5_q904', i < 7 ? '-2 | 0 | 1/2 | 3' : '0 | -2 | 1/2 | 3', i)));
  const [ana, ord] = contarDistratores(respostas, [], Object.values(BONS), 10);
  assert.deepEqual(ana.nunca, ['3']);
  assert.equal(ana.maisEscolhido.resposta, '1');
  assert.equal(ord.certas, 7);
});

test('tipo que não é dos novos não ganha linhas extras na ficha', () => {
  assert.deepEqual(linhasTipoNovo({ tipo: 'multipla_escolha' }, (t) => t), []);
});

test('"conta" guardada na questão que não é uma conta vira erro dizendo o motivo', () => {
  const cont = { auto: 0, manual: 0, lida: 0, vf: 0, pendente: [], repetidas: [], falhas: 0 };
  const falhas = [];
  conferirPorConta({ ...BONS.calculo_guiado, id: 'y', conta: '2 +* 3' }, { cont, falha: (q, m) => falhas.push(`${q.id}: ${m}`), detalhe: false });
  assert.equal(falhas.length, 1);
  assert.match(falhas[0], /^y: "conta" da questão inválida/);
});
