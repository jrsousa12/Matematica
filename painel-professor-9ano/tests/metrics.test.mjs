// Testes das métricas e do detector de risco (funções puras, sem banco).
// Rodar: cd painel-professor-9ano && node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { calcularTurma, faixaDeUso, resolverPeriodo } from '../js/analytics/metrics.js';
import { detectarRisco, corSituacao } from '../js/analytics/risk-detector.js';

const CONFIG = { dias_sem_estudar: 7, meta_sessoes_semana: 3, risco_acerto_minimo: 50, risco_dias_sem_exportar: 10 };
const HOJE = '2026-03-20';

function aluno(ra, { dias = [], acertos = [], streak = 0, exportou = '2026-03-19', desafio = [] } = {}) {
  return {
    aluno: { ra, nome: `Aluno ${ra}`, exported_at: `${exportou}T10:00:00-03:00` },
    progresso: { streak_atual: streak, habilidade_atual: '9N1.5' },
    export_log: { ultima_exportacao: `${exportou}T10:00:00-03:00` },
    sessoes: [
      ...dias.map((d, i) => ({ id: `s${i}`, tipo: 'missao', data: `${d}T18:00:00-03:00` })),
      ...desafio.map((d, i) => ({ id: `d${i}`, tipo: 'desafio', data: `${d}T18:00:00-03:00` }))
    ],
    respostas: acertos.map((c, i) => ({ id: `r${i}`, correta: c, habilidade: '9N1.5', respondida_em: `${dias[0] ?? HOJE}T18:00:00-03:00` })),
    dominio_habilidade: [{ habilidade: '9N1.5', ultimas: [{ correta: true }, { correta: false }], total: 2, acertos_total: 1, situacao: 'pratica' }]
  };
}

const bem = { diasSemEstudar: 1, missoes7: 3, respostas7: 20, acerto7: 80, diasSemExportar: 2 };
const risco = (muda) => detectarRisco({ ...bem, ...muda }, CONFIG);

test('quem precisa do professor: parou de estudar ou está errando muito', () => {
  assert.deepEqual(risco({}), { motivos: [], nivel: 'ok' });
  assert.deepEqual(risco({ diasSemEstudar: null, missoes7: 0 }), { motivos: ['Ainda não começou a estudar'], nivel: 'risco' });
  assert.deepEqual(risco({ diasSemEstudar: 9, missoes7: 0 }), { motivos: ['Sem estudar há 9 dias'], nivel: 'risco' });
  const r = risco({ acerto7: 38, diasSemExportar: 12 });
  assert.equal(r.nivel, 'risco');
  assert.deepEqual(r.motivos, ['Acerta 38% nesta semana', 'Sem enviar há 12 dias']);
});

test('para acompanhar: menos que a meta, acerto baixo ou sem enviar', () => {
  assert.deepEqual(risco({ missoes7: 1 }), { motivos: ['1 de 3 missões nesta semana'], nivel: 'atencao' });
  assert.deepEqual(risco({ acerto7: 55 }), { motivos: ['Acerta 55% nesta semana'], nivel: 'atencao' });
  assert.equal(risco({ diasSemExportar: 11 }).nivel, 'atencao');
});

test('limites exatos não contam, e poucas respostas não acusam ninguém', () => {
  assert.equal(risco({ diasSemEstudar: 7, missoes7: 3, acerto7: 60, diasSemExportar: 10 }).nivel, 'ok');
  assert.equal(risco({ respostas7: 9, acerto7: 10 }).nivel, 'ok');
  assert.equal(risco({ respostas7: 0, acerto7: null }).nivel, 'ok');
});

test('cores do mini-mapa pela situação da habilidade', () => {
  assert.deepEqual([null, 'reforco', 'pratica', 'dominada'].map(corSituacao), ['cinza', 'vermelho', 'amarelo', 'verde']);
});

test('aluno: habilidade atual, domínio das últimas 10 e dominadas', () => {
  const t = calcularTurma([aluno('1', { dias: ['2026-03-19'] })], { tipo: 'inicio' }, HOJE, CONFIG);
  assert.equal(t.alunos[0].habilidadeAtual, '9N1.5');
  assert.equal(t.alunos[0].dominio['9N1.5'].percentual, 50);
  assert.equal(t.alunos[0].dominadas, 0);
});

test('faixas de uso: alta, média e baixa', () => {
  assert.deepEqual([3, 2.9, 1, 0.9].map(faixaDeUso), ['alta', 'media', 'media', 'baixa']);
});

test('período: início usa a primeira sessão; 30d e personalizado', () => {
  const itens = [aluno('1', { dias: ['2026-02-16', '2026-03-01'] })];
  assert.deepEqual(resolverPeriodo({ tipo: 'inicio' }, itens, HOJE), { inicio: '2026-02-16', fim: HOJE });
  assert.deepEqual(resolverPeriodo({ tipo: '30d' }, itens, HOJE), { inicio: '2026-02-19', fim: HOJE });
  assert.deepEqual(resolverPeriodo({ tipo: 'personalizado', de: '2026-03-10', ate: '2026-03-05' }, itens, HOJE), { inicio: '2026-03-05', fim: '2026-03-10' });
});

test('cards: ativos, sessões por semana, acerto e risco', () => {
  const itens = [
    aluno('1', { dias: ['2026-03-16', '2026-03-17', '2026-03-18', '2026-03-19'], acertos: [true, true, true, false], streak: 4 }),
    aluno('2', { dias: ['2026-03-10'], acertos: [false, false], streak: 0 }),
    aluno('3', { dias: ['2026-03-13', '2026-03-19'], acertos: [true], streak: 1, exportou: '2026-03-01' })
  ];
  const t = calcularTurma(itens, { tipo: 'personalizado', de: '2026-03-14', ate: HOJE }, HOJE, CONFIG);
  assert.equal(t.resumo.total, 3);
  assert.equal(t.resumo.ativos, 2); // 1 e 3 tiveram missão nos últimos 7 dias; o 2 não
  assert.equal(t.semanas, 1);
  assert.equal(t.resumo.sessoesPorSemana, 2.5); // (4 + 1) / 2 ativos; a sessão de 13/03 do aluno 3 fica fora
  assert.equal(t.resumo.acertoMedio, 75); // só o aluno 1 respondeu dentro do período: 3 de 4
  assert.equal(t.resumo.emRisco, 2); // aluno 2 (parou há 10 dias) e aluno 3 (1 missão de 3 e sem enviar)
  assert.deepEqual(t.alunos.map((a) => a.risco.nivel), ['ok', 'risco', 'atencao']);
  assert.deepEqual([t.alunos[1].diasSemEstudar, t.alunos[2].missoes7], [10, 1]);
});

test('card de exportação: últimos 7 dias contando hoje, independente do filtro', () => {
  const itens = [
    aluno('1', { exportou: '2026-03-20' }), // hoje
    aluno('2', { exportou: '2026-03-14' }), // 6 dias atrás: ainda conta
    aluno('3', { exportou: '2026-03-13' }), // 7 dias atrás: fora da semana
    aluno('4', { exportou: '2026-03-01' })
  ];
  const t = calcularTurma(itens, { tipo: 'inicio' }, HOJE, CONFIG);
  assert.equal(t.resumo.exportaram, 2);
  assert.equal(t.resumo.taxaExportacao, 50);
});

test('desafio diário não conta como sessão de prática', () => {
  const itens = [aluno('1', { dias: ['2026-03-19'], desafio: ['2026-03-18', '2026-03-19'] })];
  const t = calcularTurma(itens, { tipo: '30d' }, HOJE, CONFIG);
  assert.equal(t.alunos[0].sessoes, 1);
});

test('turma vazia não quebra', () => {
  const t = calcularTurma([], { tipo: 'inicio' }, HOJE, CONFIG);
  assert.deepEqual(t.resumo, { total: 0, ativos: 0, sessoesPorSemana: null, acertoMedio: null, emRisco: 0, exportaram: 0, taxaExportacao: null });
});

test('treino e simulado também são estudar', () => {
  const a = aluno('1', { dias: ['2026-03-05'], desafio: ['2026-03-18'] });
  const [r] = calcularTurma([a], { tipo: 'inicio' }, HOJE, CONFIG).alunos;
  assert.deepEqual([r.diasSemEstudar, r.risco.nivel, r.risco.motivos], [2, 'atencao', ['0 de 3 missões nesta semana']]);
  a.sessoes = []; a.respostas = [{ id: 'r', correta: true, habilidade: '9N1.5', respondida_em: `${HOJE}T09:00:00-03:00` }];
  assert.equal(calcularTurma([a], { tipo: 'inicio' }, HOJE, CONFIG).alunos[0].diasSemEstudar, 0);
});

test('férias e recessos não contam como dias sem estudar, e a meta da semana encolhe', () => {
  const com = (de, ate, dados) => calcularTurma([aluno('1', dados)], { tipo: 'inicio' }, HOJE, { ...CONFIG, liberacao: { pausas: [{ de, ate }] } }).alunos[0].risco;
  assert.deepEqual(com('2026-03-06', '2026-03-20', { dias: ['2026-03-05'], exportou: '2026-03-05' }), { motivos: [], nivel: 'ok' });
  assert.deepEqual(com('2026-03-16', '2026-03-20', { dias: ['2026-03-13'] }).motivos, ['0 de 1 missão nesta semana']);
  assert.deepEqual(com('2026-03-02', '2026-03-03', { dias: ['2026-03-01'], exportou: '2026-03-01' }).motivos,
    ['Sem estudar há 17 dias, sem contar a pausa', 'Sem enviar há 17 dias, sem contar a pausa']);
});
