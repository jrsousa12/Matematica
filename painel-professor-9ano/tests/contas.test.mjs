// "Contas do dia" no painel (A4): nome e exemplo de cada erro, importação do treino, contas da turma e ficha do aluno.
// Rodar: cd painel-professor-9ano && node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { instalarBancoFalso } from '../../app-matematica-9ano/tests/auxiliar-banco-falso.mjs';
import { DEGRAUS, novaConta, tiposDoDegrau } from '../js/compartilhado/motor/contas.js';
import { sorteioDe } from '../js/compartilhado/motor/embaralhar.js';
import { NOMES_DOS_ERROS, erroDaConta } from '../js/analytics/contas-erros.js';
import { contasDaTurma, contasDoAluno } from '../js/analytics/contas.js';
import { htmlContasDoAluno } from '../js/ui/contas-aluno.js';
import { validarSnapshot } from '../js/import/validator.js';

instalarBancoFalso();
const { snapshotParaLinhas } = await import('../js/db/teacher-repo.js');
const exemplo = () => JSON.parse(readFileSync(new URL('exemplo-2.0.json', import.meta.url), 'utf8'));
const HOJE = '2027-04-13';
const treino = (x) => ({ degrau: 1, comecou: true, bons: [], voltam: [], ultimoDia: '', completo: false, dias: {}, erros: {}, ...x });
const dias = (degrau, ...lista) => Object.fromEntries(lista.map((d) => [`2027-04-${String(d).padStart(2, '0')}`, degrau]));
const aluno = (ra, nome, contas) => ({ aluno: { ra, nome }, liberacao: contas ? { contas: treino(contas) } : null });

test('todo erro que o motor reconhece tem nome, e nenhum nome sobra', () => {
  const doMotor = new Set();
  DEGRAUS.forEach((_, i) => tiposDoDegrau(i + 1).forEach((tipo) => {
    const prox = sorteioDe(tipo);
    for (let k = 0; k < 400; k += 1) for (const e of novaConta(tipo, prox).erros) doMotor.add(`${tipo}:${e.codigo}`);
  }));
  assert.deepEqual([...doMotor].sort(), Object.keys(NOMES_DOS_ERROS).sort());
});

test('exemplo de cada erro: conta do tipo certo, resposta errada diferente da certa, nome sem repetir', () => {
  const nomes = new Set();
  for (const chave of Object.keys(NOMES_DOS_ERROS)) {
    const e = erroDaConta(chave);
    assert.ok(e.conta && e.errada && e.errada !== e.certa, chave);
    assert.equal(NOMES_DOS_ERROS[chave][1].split(':')[0], chave.split(':')[0], chave);
    assert.ok(tiposDoDegrau(e.degrau).includes(chave.split(':')[0]), chave);
    nomes.add(`${e.degrau}|${e.nome}`);
  }
  assert.equal(nomes.size, Object.keys(NOMES_DOS_ERROS).length);
  assert.deepEqual(erroDaConta('vezes:sem_deslocar'), { nome: 'O número das dezenas foi tratado como unidade', degrau: 3, conta: '13 × 51', errada: '78', certa: '663' });
  assert.equal(erroDaConta('nada:x'), null);
  assert.equal(erroDaConta('constructor'), null);
});

test('importação: o treino entra conferido; sem o campo vale; campo que não é objeto é recusado', () => {
  const op = { turma_codigo: '9A-2027', agora: new Date('2027-04-21T12:00:00-03:00') }, validar = (s) => validarSnapshot(JSON.stringify(s), op);
  const com = { ...exemplo(), contas: treino({ degrau: 4, dias: dias(4, 1), erros: { '2027-04-01': { 'dividir:sem_zero': 2, '<b>': 1 } } }) };
  assert.equal(validar(exemplo()).ok, true);
  assert.equal(validar(com).ok, true);
  assert.equal(validar({ ...exemplo(), contas: 'x' }).ok, false);
  assert.deepEqual(snapshotParaLinhas(com, 'agora').liberacao_aluno.contas, treino({ degrau: 4, dias: dias(4, 1), erros: { '2027-04-01': { 'dividir:sem_zero': 2 } } }));
  assert.equal(snapshotParaLinhas(exemplo(), 'agora').liberacao_aluno.contas, null);
});

test('aluno: dias no degrau de agora, travado com 6 e só os erros das 4 semanas', () => {
  const c = contasDoAluno(aluno('1', 'Ana', { degrau: 4, ultimoDia: '2027-04-13', dias: { ...dias(3, 1, 2), ...dias(4, 5, 6, 7, 8, 9) },
    erros: { '2027-03-16': { 'soma:sem_vai_um': 9 }, '2027-03-17': { 'dividir:sem_zero': 1 }, '2027-04-13': { 'dividir:sem_zero': 2, 'tabuada:tabuada_vizinha': 3, 'antigo:erro': 7 } } }), HOJE);
  assert.deepEqual([c.degrau, c.nome, c.noDegrau, c.total, c.travado], [4, 'Dividir', 5, 7, false]);
  assert.deepEqual(c.erros.map((e) => [e.chave, e.vezes]), [['tabuada:tabuada_vizinha', 3], ['dividir:sem_zero', 3]]);
  const seis = { degrau: 4, dias: dias(4, 5, 6, 7, 8, 9, 10) };
  assert.equal(contasDoAluno(aluno('1', 'Ana', seis), HOJE).travado, true);
  assert.equal(contasDoAluno(aluno('1', 'Ana', { ...seis, completo: true }), HOJE).travado, false, 'quem completou não trava');
  assert.equal(contasDoAluno(aluno('1', 'Ana', { ...seis, degrau: 5 }), HOJE).noDegrau, 0, 'subiu: começa do zero');
  assert.equal(contasDoAluno(aluno('1', 'Ana'), HOJE), null);
});

test('turma: travados primeiro, semana, degraus e erros somados por aluno', () => {
  const erro = { '2027-04-10': { 'dividir:sem_zero': 2 } };
  const t = contasDaTurma([
    aluno('3', 'Davi', { degrau: 4, ultimoDia: '2027-04-10', dias: dias(4, 1, 2, 3, 4, 5, 10), erros: erro }),
    aluno('1', 'Ana', { degrau: 4, ultimoDia: '2027-04-07', dias: dias(4, 7), erros: erro }),
    aluno('4', 'Bia'), aluno('2', 'Álvaro', { degrau: 1, ultimoDia: '2027-04-06', dias: dias(1, 6) }), aluno('5', 'Caio', { degrau: 2 })
  ], HOJE);
  assert.deepEqual(t.alunos.map((a) => a.nome), ['Davi', 'Álvaro', 'Ana', 'Bia', 'Caio']);
  assert.deepEqual([t.comecaram, t.naoComecaram, t.naSemana, t.travados], [4, ['Bia'], 2, 1]);
  assert.deepEqual(t.degraus[3].alunos.map((a) => a.nome), ['Ana', 'Davi']);
  assert.deepEqual(t.erros.map((e) => [e.chave, e.vezes, e.alunos]), [['dividir:sem_zero', 4, 2]]);
  assert.equal(contasDaTurma([], HOJE).comecaram, 0);
});

test('ficha: sem treino, travado, completo e sem erro', () => {
  const html = (x) => htmlContasDoAluno(contasDoAluno(aluno('1', 'Ana', x), HOJE));
  assert.match(html(), /Ainda não fez as Contas do dia/);
  assert.match(html({ degrau: 4, dias: dias(4, 1, 2, 3, 4, 5, 6), ultimoDia: '2027-04-06', erros: { '2027-04-06': { 'dividir:sem_zero': 1 } } }), /6 dias de treino neste degrau sem subir[\s\S]*Degrau 4 de 10[\s\S]*06\/04\/2027[\s\S]*90 ÷ 3 = <s>3<\/s> <b>30<\/b>[\s\S]*1 vez</);
  const completo = html({ degrau: 10, completo: true });
  assert.match(completo, /Caminho completo[\s\S]*Nenhum erro conhecido/);
  assert.equal(completo.match(/class="ok"/g).length, 10);
});
