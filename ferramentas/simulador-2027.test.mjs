// Testes dos alunos fictícios no schema 2.0 (simulador-2027.mjs e distratores.mjs), conferidos pelo validador do painel.
process.env.TZ = 'America/Sao_Paulo';
import test from 'node:test';
import assert from 'node:assert/strict';
import { simularAluno2, ordemHabilidades } from './simulador-2027.mjs';
import { criarRng } from './simulador.mjs';
import { escolherResposta, pesosDosErros } from './distratores.mjs';
import { treinoFicticio } from './simulador-contas.mjs';
import { normalizarTreino } from '../app-matematica-9ano/js/motor/contas-juntar.js';
import { lerConteudo } from './conteudo/leitor.mjs';
import { validarSnapshot } from '../painel-professor-9ano/js/import/validator.js';

const c = lerConteudo();
const questoes = c.questoes.filter((q) => q.ativa !== false && q.uso === 'pratica');
const versoes = { app: '2.0.0', conteudo: c.indice.content_version };
const perfil = { nome: 'Aluno Teste 01', ra: '900001', chanceDia: 0.8, acerto: 0.6 };
const simular = (fim, semente = 9) => simularAluno2({
  perfil, inicio: '2026-02-16', fim, questoes, turma: '9A-2026', versoes, rng: criarRng(semente)
});
const validar = (s) => validarSnapshot(JSON.stringify(s), { turma_codigo: '9A-2026', agora: new Date('2027-01-01') });

test('o arquivo do aluno fictício é um 2.0 válido para o painel', () => {
  const s = simular('2026-03-20');
  const r = validar(s);
  assert.equal(r.ok, true, r.erros.join(' | '));
  assert.ok(s.respostas.length > 50);
  assert.ok(s.respostas.every((x) => x.resposta !== null));
  assert.ok(s.respostas.some((x) => x.origem === 'revisao'));
  assert.equal(s.resumo_respostas.length, 0);
});

test('contas do dia: treino com as regras do app; um em cada 6 ainda não começou', () => {
  const s = simular('2026-03-20'), t = s.contas;
  assert.deepEqual(normalizarTreino(t), t, 'o treino passa inteiro pela conferência');
  assert.ok(t.degrau >= 1 && Object.keys(t.dias).length > 5 && t.ultimoDia <= '2026-03-20');
  assert.ok(Object.values(t.erros).some((e) => Object.keys(e).length));
  const de = (ra, fim = '2026-03-20') => treinoFicticio({ ra, acerto: 0.6, inicio: '2026-03-01', fim });
  assert.equal(de('900000'), null);
  assert.equal(de('900001', '2026-02-28'), null, 'sem dia nenhum, não começou');
});

test('mesma semente, mesmo arquivo', () => {
  assert.equal(JSON.stringify(simular('2026-03-20')), JSON.stringify(simular('2026-03-20')));
});

test('a resposta combina com o acerto e com o tipo da questão', () => {
  const s = simular('2026-03-20');
  const porId = new Map(questoes.map((q) => [q.id, q]));
  for (const r of s.respostas) {
    const q = porId.get(r.questao_id);
    if (q.tipo === 'multipla_escolha') assert.equal(r.resposta === q.correta, r.correta, r.id);
    if (q.tipo === 'verdadeiro_falso') assert.equal(r.resposta === (q.correta ? 'V' : 'F'), r.correta, r.id);
    if (q.tipo === 'numerica') assert.equal(r.resposta === q.resposta, r.correta, r.id);
  }
});

test('distratores realistas: um atrai mais e alguns nunca saem', () => {
  const q = questoes.find((x) => x.tipo === 'multipla_escolha' && pesosDosErros(x).some(([, p]) => p === 0));
  assert.ok(q, 'nenhuma questão com distrator de peso zero');
  const rng = criarRng(1);
  const conta = {};
  for (let i = 0; i < 400; i++) { const l = escolherResposta(q, false, rng); conta[l] = (conta[l] || 0) + 1; }
  const [maisEscolhido] = pesosDosErros(q).sort((a, b) => b[1] - a[1])[0];
  const nunca = pesosDosErros(q).find(([, p]) => p === 0)[0];
  assert.equal(Object.entries(conta).sort((a, b) => b[1] - a[1])[0][0], maisEscolhido);
  assert.equal(conta[nunca], undefined);
  assert.equal(conta[q.correta], undefined);
});

test('distratores numa questão de 5 alternativas: 4 erradas, pesos somam 1', () => {
  for (let i = 0; i < 12; i++) {
    const pesos = pesosDosErros({ id: `q${i}`, tipo: 'multipla_escolha', correta: 'E', alternativas: ['1', '2', '3', '4', '5'] });
    assert.deepEqual(pesos.map(([l]) => l).sort(), ['A', 'B', 'C', 'D']);
    assert.ok(Math.abs(pesos.reduce((t, [, p]) => t + p, 0) - 1) < 1e-9);
  }
});

test('bimestre encerrado vira resumo por questão, sem perder respostas', () => {
  const s = simular('2026-05-10'); // passa dos 70 dias do 1º bimestre
  assert.equal(validar(s).ok, true);
  assert.ok(s.resumo_respostas.length > 0);
  assert.ok(s.resumo_respostas.every((l) => l.bimestre === 1));
  const noResumo = s.resumo_respostas.reduce((t, l) => t + l.vezes, 0);
  const total = s.dominio_habilidade.reduce((t, d) => t + d.total, 0);
  assert.equal(noResumo + s.respostas.length, total);
});

test('habilidades na ordem dos blocos antigos', () => {
  assert.equal(ordemHabilidades(questoes)[0], '9N1.5');
});

test('tipos novos: o aluno fictício responde e a resposta bate com o acerto', () => {
  const novos = ['lacuna', 'predicao', 'analise_erro', 'ordenar', 'ligar_pares', 'calculo_guiado'];
  const doTipo = questoes.filter((q) => novos.includes(q.tipo));
  assert.ok(doTipo.length > 0, 'sem questões dos tipos novos no conteúdo');
  const rng = criarRng(3);
  for (const q of doTipo) {
    const certa = escolherResposta(q, true, rng);
    for (let i = 0; i < 20; i++) {
      const errada = escolherResposta(q, false, rng);
      assert.notEqual(errada, certa, `${q.id}: a resposta errada não pode ser igual à certa`);
    }
  }
  const s = simular('2026-04-20');
  assert.equal(validar(s).ok, true);
  assert.ok(s.respostas.some((r) => novos.includes(r.tipo)), 'nenhuma resposta de tipo novo no arquivo');
});

test('sorteio dos distratores: sorteio no limite (1) cai na última resposta com peso', () => {
  const q = lerConteudo().questoes.find((x) => x.tipo === 'multipla_escolha');
  const comPeso = pesosDosErros(q).filter(([, p]) => p > 0);
  assert.equal(escolherResposta(q, false, () => 1), comPeso[comPeso.length - 1][0]);
});
