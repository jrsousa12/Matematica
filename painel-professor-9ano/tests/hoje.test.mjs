import test from 'node:test';
import assert from 'node:assert/strict';
import { porNivel, retomar, pendencias, resumoDaSemana } from '../js/analytics/hoje.js';
import { buscar, simplificar } from '../js/analytics/busca.js';

const HOJE = '2027-03-20';
const resp = (habilidade, questao_id, correta, dia = '2027-03-19') => ({ habilidade, questao_id, correta, respondida_em: `${dia}T10:00:00-03:00` });
const item = (ra, respostas) => ({ aluno: { ra }, respostas });
const varias = (n, ...r) => Array.from({ length: n }, () => resp(...r));

test('retomar em aula: as habilidades com menor acerto na semana e as questões mais erradas', () => {
  const base = [item('1', [...varias(6, '9N1.1', 'q1', false), ...varias(2, '9N1.1', 'q2', false), ...varias(2, '9N1.1', 'q3', true)]),
    item('2', [...varias(5, '9N1.2', 'q4', true), ...varias(5, '9N1.2', 'q5', false), ...varias(8, '9N1.3', 'q6', true), ...varias(3, '9N1.4', 'q7', false),
      resp('9N1.5', 'q8', false, '2027-04-01')])];
  const r = retomar(base, HOJE);
  assert.equal(r.semana, true);
  assert.deepEqual(r.lista.map((h) => [h.codigo, h.acerto, h.alunos]), [['9N1.1', 20, 1], ['9N1.2', 50, 1]]);
  assert.deepEqual(r.lista[0].questoes, ['q1', 'q2']);
});

test('retomar em aula: sem respostas na semana, vale desde o começo', () => {
  const r = retomar([item('1', varias(10, '9N1.1', 'q1', false, '2027-02-01'))], HOJE);
  assert.equal(r.semana, false);
  assert.equal(r.lista[0].codigo, '9N1.1');
  assert.deepEqual(retomar([], HOJE), { semana: false, medidas: 0, lista: [] });
  const firme = retomar([item('1', [...varias(8, '9N1.1', 'q1', true), ...varias(2, '9N1.1', 'q2', false)])], HOJE);
  assert.deepEqual([firme.medidas, firme.lista], [1, []], 'com 80% de acerto não entra');
});

test('para fazer: só entra o que tem número, no singular e no plural', () => {
  assert.deepEqual(pendencias({ paraCorrigir: 0, avisos: 0, semEnviar: 0 }), []);
  assert.deepEqual(pendencias({ paraCorrigir: 1, avisos: 2, semEnviar: 1 }).map((p) => p.texto),
    ['resposta aberta para corrigir', 'avisos de erro em questões', 'aluno sem enviar o progresso']);
  assert.deepEqual(pendencias({ paraCorrigir: 2, avisos: 1, semEnviar: 3 }).map((p) => p.n), [2, 1, 3]);
});

const aluno = (nome, nivel, extra = {}) => ({ nome, missoes7: 2, respostas7: 10, acerto7: 70, risco: { nivel, motivos: ['Sem estudar há 9 dias'] }, ...extra });
const turma = { alunos: [aluno('Caio', 'ok'), aluno('Ana', 'risco'), aluno('Bia', 'risco', { missoes7: 0, respostas7: 0, acerto7: null })] };

test('quem vem primeiro: precisa de você, depois acompanhar, depois em dia', () => {
  assert.deepEqual(porNivel(turma.alunos).map((a) => a.nome), ['Ana', 'Bia', 'Caio']);
});

test('resumo da semana: sem nomes, a não ser que o professor peça', () => {
  const dados = { turmaNome: '9º A', turma, retomar: { lista: [{ codigo: '9N1.1', acerto: 20 }] }, titulos: new Map([['9N1.1', 'Frações']]), hojeDia: HOJE };
  const texto = resumoDaSemana(dados);
  assert.match(texto, /semana de 14\/03 a 20\/03/);
  assert.match(texto, /Estudaram: 2 de 3 alunos/);
  assert.match(texto, /Acerto da turma: 70% em 20 respostas/);
  assert.match(texto, /9N1\.1 Frações: 20% de acerto/);
  assert.match(texto, /Precisam de atenção: 2 alunos\./);
  assert.doesNotMatch(texto, /Ana/);
  assert.match(resumoDaSemana({ ...dados, comNomes: true }), /- Ana: sem estudar há 9 dias/);
  const vazio = resumoDaSemana({ ...dados, turma: { alunos: [aluno('Ana', 'risco', { respostas7: 0, missoes7: 0 })] }, retomar: { lista: [] }, titulos: new Map() });
  assert.match(vazio, /Ninguém respondeu nesta semana/);
  assert.match(vazio, /1 aluno\./);
  assert.doesNotMatch(vazio, /Retomar/);
});

test('busca: sem texto mostra as ações; com texto acha aluno, habilidade, ação e questão, sem ligar para acento', () => {
  const dados = {
    alunos: [{ ra: '700001', nome: 'Ana Lúcia' }],
    habilidades: [{ codigo: '9N1.7', titulo: 'Frações e figuras', bimestre: 1 }],
    questoes: [{ id: '9N1.7_q001', enunciado: '<p>Que fração foi pintada?</p>' }]
  };
  assert.ok(buscar('', dados).every((r) => r.grupo === 'Ir para'));
  assert.equal(buscar('lucia', dados)[0].onde, '#/painel?aluno=700001');
  assert.deepEqual(buscar('fracao', dados).map((r) => r.grupo), ['Habilidades', 'Questões']);
  assert.equal(buscar('9n1.7', dados)[1].titulo, '9N1.7_q001');
  assert.equal(buscar('simulado', dados)[0].onde, '#/codigos?parte=simulado');
  assert.deepEqual(buscar('zzz'), []);
  assert.equal(simplificar(null), '');
});
