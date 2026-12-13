// Testes das funções puras da Fase 5: domínio por habilidade, liberação, simulados e distratores.
// Rodar: cd painel-professor-9ano && node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { resumoPorHabilidade, percentualUltimas } from '../js/analytics/habilidades.js';
import { abertasNaOrdem, montarCalendario, codigoDoEstado, avisosDatas, mesmaData, alunosAtrasados } from '../js/planejar/calendario.js';
import { opcoesDoBimestre, novoSimulado, provaDoCodigo, resultadosSimulados, sementeAleatoria } from '../js/planejar/simulados.js';
import { questoesComAviso } from '../js/analytics/distratores.js';
import { lerCodigo } from '../js/compartilhado/motor/liberacao.js';

const HABS = [
  { codigo: '9N2.1', titulo: 'Problemas', bimestre: 1, ordem: 2 },
  { codigo: '9N1.5', titulo: 'Operações', bimestre: 1, ordem: 1 },
  { codigo: '9N1.1', titulo: 'Racionais', bimestre: 1, ordem: 3 },
  { codigo: '9E1.2', titulo: 'Gráficos', bimestre: 2, ordem: 1 }
];
const q = (id, habilidade, dificuldade, extra = {}) => ({ id, habilidade, dificuldade, tipo: 'multipla_escolha', alternativas: ['1', '2', '3', '4'], correta: 'A', uso: 'pratica', ativa: true, enunciado: id, ...extra });
const QUESTOES = [
  ...['facil', 'media', 'dificil', 'facil', 'media'].map((d, i) => q(`a${i}`, '9N1.5', d)),
  ...['facil', 'media', 'dificil'].map((d, i) => q(`b${i}`, '9N2.1', d)),
  q('d0', '9N2.1', 'facil', { uso: 'diagnostica' })
];
const CONTEUDO = { habilidades: HABS, questoes: QUESTOES, content_version: '2027.0.9' };

const ultimas = (acertos, total) => Array.from({ length: total }, (_, i) => ({ correta: i < acertos }));
const item = (ra, nome, dominio, respostas = [], extra = {}) => ({
  aluno: { ra, nome }, dominio_habilidade: dominio, respostas, resumo_respostas: [], sessoes: [], ...extra
});

test('percentual das últimas 10 e sem dados', () => {
  assert.equal(percentualUltimas({ ultimas: ultimas(7, 10) }), 70);
  assert.equal(percentualUltimas(undefined), null);
  assert.equal(percentualUltimas({ ultimas: [] }), null);
});

test('turma x habilidade: conta situações, sem dados e acerto com resumos, na ordem do ano', () => {
  const itens = [
    item('1', 'Bia', [{ habilidade: '9N2.1', ultimas: ultimas(9, 10), situacao: 'dominada', total: 20 }, { habilidade: '9N1.5', ultimas: ultimas(3, 10), situacao: 'reforco', total: 10 }],
      [{ habilidade: '9N1.5', correta: true }, { habilidade: '9N1.5', correta: false }]),
    item('2', 'Ana', [{ habilidade: '9N2.1', ultimas: ultimas(6, 10), situacao: 'pratica', total: 10 }], [],
      { resumo_respostas: [{ habilidade: '9N1.5', vezes: 2, acertos: 2 }] })
  ];
  const r = resumoPorHabilidade(itens, HABS, new Set(['9N1.5', '9N2.1', '9N1.1']));
  assert.deepEqual(r.map((h) => h.codigo), ['9N1.5', '9N2.1', '9N1.1']);
  const [h15, h21, h11] = r;
  assert.deepEqual([h15.reforco, h15.semDados, h15.acerto, h15.respostas], [1, 1, 75, 4]);
  assert.deepEqual([h21.dominada, h21.pratica, h21.semDados], [1, 1, 0]);
  assert.equal(h11.semDados, 2);
  assert.deepEqual(h21.porAluno.map((a) => a.nome), ['Ana', 'Bia']);
  assert.equal(resumoPorHabilidade(itens, HABS).length, 2); // sem liberação: só as com dados
});

test('liberação: N primeiras na ordem do ano, data padrão hoje, código que o app entende', () => {
  const estado = { ate: 2, datas: { '9N1.5': '2027-02-01' } };
  assert.deepEqual(abertasNaOrdem(HABS, estado, '2027-02-10').map((h) => [h.codigo, h.desde]), [['9N1.5', '2027-02-01'], ['9N2.1', '2027-02-10']]);
  const cal = montarCalendario(HABS, estado, '2027-02-10');
  assert.equal(cal.versao, '2027-02-10');
  assert.deepEqual(cal.habilidades, [{ codigo: '9N1.5', desde: '2027-02-01' }, { codigo: '9N2.1', desde: '2027-02-10' }]);
  assert.equal(lerCodigo(codigoDoEstado(estado)).qtd, 2);
  assert.equal(montarCalendario(HABS, { ate: 0, datas: {} }, '2027-02-10').habilidades.length, 0);
});

test('liberação: aviso de data fora de ordem e mesma data para todas', () => {
  const fora = abertasNaOrdem(HABS, { ate: 2, datas: { '9N1.5': '2027-03-01', '9N2.1': '2027-02-01' } }, '2027-02-10');
  assert.equal(avisosDatas(fora).length, 1);
  const todas = mesmaData(HABS, { ate: 3, datas: {} }, '2027-02-15');
  assert.deepEqual(todas.datas, { '9N1.5': '2027-02-15', '9N2.1': '2027-02-15', '9N1.1': '2027-02-15' });
});

test('liberação atrasada: compara o celular com o que o calendário abre até hoje', () => {
  const cal = montarCalendario(HABS, { ate: 2, datas: { '9N1.5': '2027-02-01', '9N2.1': '2027-03-01' } }, '2027-02-10');
  const itens = [
    item('1', 'Em dia', [], [], { liberacao: { habilidades: [{ codigo: '9N1.5' }] } }),
    item('2', 'Atrasado', [], [], { liberacao: { habilidades: [] } }),
    { ...item('3', 'Antigo', []), aluno: { ra: '3', nome: 'Antigo', convertido_de: '1.0' } }
  ];
  const r = alunosAtrasados(itens, HABS, cal, '2027-02-10');
  assert.deepEqual(r.map((a) => [a.nome, a.faltam]), [['Atrasado', 1]]);
});

test('simulado: opções do bimestre, código igual ao do motor e prova sem diagnóstica', () => {
  const op = opcoesDoBimestre(CONTEUDO, 1);
  assert.deepEqual(op.map((o) => [o.codigo, o.questoes]), [['9N1.5', 5], ['9N2.1', 3], ['9N1.1', 0]]);
  const sim = novoSimulado({ nome: ' ', bimestre: 1, escolhidas: ['9N1.5', '9N2.1'], quantidade: 5, semente: 77, conteudo: CONTEUDO, agora: '2027-03-01T10:00:00-03:00' });
  assert.match(sim.codigo, /^S-[2-9A-Z]{4}-[2-9A-Z]{4}$/);
  assert.equal(sim.nome, 'Simulado do 1º bimestre');
  assert.deepEqual(sim.habilidades, ['9N1.5', '9N2.1']);
  const prova = provaDoCodigo(CONTEUDO, sim.codigo);
  assert.equal(prova.questoes.length, 5);
  assert.ok(prova.questoes.every((x) => x.questao && x.questao.uso !== 'diagnostica'));
  assert.deepEqual(provaDoCodigo(CONTEUDO, sim.codigo).itens, prova.itens); // repetível
  assert.ok([0, 0.5, 0.9999].map((x) => sementeAleatoria(() => x)).every((s) => s >= 0 && s <= 1023));
});

test('resultados do simulado: junta pelo código, por aluno e por habilidade; código desconhecido sem nome', () => {
  const sim = novoSimulado({ nome: 'Bimestral', bimestre: 1, escolhidas: ['9N1.5'], quantidade: 5, semente: 3, conteudo: CONTEUDO, agora: '2027-03-01T10:00:00-03:00' });
  const sessao = (codigo, id = 's1') => ({ id, tipo: 'simulado_codigo', codigo, data: '2027-03-02T10:00:00-03:00', acertos: 1, total: 2 });
  const resp = (id, hab, correta, sessaoId = 's1') => ({ id, sessao_id: sessaoId, habilidade: hab, correta });
  const itens = [
    { ...item('1', 'Bia', [], [resp('r1', '9N1.5', true), resp('r2', '9N2.1', false)]), sessoes: [sessao(sim.codigo.toLowerCase().replace(/-/g, ''))] },
    { ...item('2', 'Ana', [], [resp('r3', '9N1.5', false, 'x')]), sessoes: [sessao('S-ZZZZ-ZZZZ', 'x')] }
  ];
  const r = resultadosSimulados(itens, [sim]);
  assert.equal(r.length, 2);
  const conhecido = r.find((x) => x.conhecido);
  assert.equal(conhecido.alunos.length, 1);
  assert.equal(conhecido.media, 50);
  assert.deepEqual(conhecido.porHabilidade.map((h) => [h.codigo, h.percentual]), [['9N1.5', 100], ['9N2.1', 0]]);
  assert.equal(r.find((x) => !x.conhecido).nome, 'Simulado sem nome');
});

test('distratores: só questões com aviso e com o mínimo de respostas; fortes primeiro', () => {
  const resp = (questao, resposta) => ({ questao_id: questao, resposta, correta: resposta === 'A' });
  const muitas = (id, letras) => letras.split('').map((l) => resp(id, l));
  const itens = [item('1', 'X', [], [...muitas('a0', 'AAAAABBBBB'), ...muitas('a1', 'AAAAAAAABB'), ...muitas('a2', 'AAAAABBCDA'), ...muitas('a3', 'BBBB')])];
  const r = questoesComAviso(itens, QUESTOES);
  assert.deepEqual(r.map((l) => [l.id, l.forte]), [['a0', true], ['a1', false]]);
  assert.deepEqual(r[1].nunca, ['C', 'D']);
  assert.equal(r[0].pctErrada, 50);
  assert.equal(r[0].habilidade, '9N1.5');
});

test('datas das provas (F5.1): só as preenchidas, em ordem, dentro do calendario.json', async () => {
  const { provasDoEstado, montarCalendario } = await import('../js/planejar/calendario.js');
  const estado = { ate: 0, datas: {}, provas: { b2: '2027-06-30', b1: '2027-04-20', saeb: '', b3: 'torta' } };
  assert.deepEqual(provasDoEstado(estado).map((p) => [p.id, p.data]), [['b1', '2027-04-20'], ['b2', '2027-06-30']]);
  const cal = montarCalendario([], estado, '2027-02-01');
  assert.equal(cal.provas.length, 2);
  assert.equal(cal.provas[0].nome, 'a prova do 1º bimestre');
  assert.deepEqual(montarCalendario([], { ate: 0, datas: {} }, '2027-02-01').provas, []); // estado antigo, sem provas
});

test('gabarito da prova impressa (F12.2): letra, texto e Verdadeiro/Falso na ordem', async () => {
  const { gabaritoDaProva } = await import('../js/planejar/simulados.js');
  const prova = { questoes: [
    { questao: { tipo: 'multipla_escolha', correta: 'C' } }, { questao: { tipo: 'numerica', resposta: '3/4' } },
    { questao: { tipo: 'verdadeiro_falso', correta: false } }, { questao: null }] };
  assert.deepEqual(gabaritoDaProva(prova), ['1) C', '2) 3/4', '3) Falso', '4) ?']);
});
