// Desafio do bimestre no painel (P6c): validação do campo opcional "desafios", gravação, resultados e ficha do aluno.
// Rodar: cd painel-professor-9ano && node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { instalarBancoFalso } from '../../app-matematica-9ano/tests/auxiliar-banco-falso.mjs';
import { validarSnapshot } from '../js/import/validator.js';
import { opcoesDoBimestre } from '../js/planejar/simulados.js';
import {
  novoDesafioSalvo, folgaDasTentativas, situacaoDoAluno, resultadosDesafios, desafiosParaFicha, ehDesafio
} from '../js/planejar/desafios.js';
import { lerCodigoDesafio } from '../js/compartilhado/motor/desafio.js';
import { montarDetalhe, TIPOS_SESSAO } from '../js/analytics/detalhe-aluno.js';

instalarBancoFalso();
const { snapshotParaLinhas } = await import('../js/db/teacher-repo.js');

const aqui = join(fileURLToPath(import.meta.url), '..');
const exemplo = () => JSON.parse(readFileSync(join(aqui, 'exemplo-2.0.json'), 'utf8'));
const opcoes = { turma_codigo: '9A-2027', agora: new Date('2027-04-21T12:00:00-03:00') };
const validar = (s) => validarSnapshot(JSON.stringify(s), opcoes);
const T = (acertos, total = 10) => ({ acertos, total, dia: '2027-03-10' });
const D = (tentativas) => ({ codigo: 'D-2345-6789', bimestre: 1, tentativas });

const conteudo = {
  content_version: '2027.x',
  habilidades: [{ codigo: '9N1.1', bimestre: 1, titulo: 'A' }, { codigo: '9N1.2', bimestre: 1, titulo: 'B' }],
  questoes: Array.from({ length: 40 }, (_, i) => ({ id: `q${i}`, habilidade: i < 25 ? '9N1.1' : '9N1.2', tipo: 'numerica' }))
};

test('validação: sem o campo vale, com desafio certo vale e cada defeito é recusado', () => {
  assert.equal(validar(exemplo()).ok, true);
  assert.equal(validar({ ...exemplo(), desafios: [D([T(8), T(5)])] }).ok, true);
  assert.equal(validar({ ...exemplo(), desafios: 'x' }).ok, false);
  for (const ruim of [
    { ...D([]), codigo: 'S-2345-6789' }, { ...D([]), bimestre: 5 }, D([T(1), T(1), T(1), T(1)]), D([T(11)]), D([T(0, 0)]),
    D([{ acertos: 1, total: 2 }]), null
  ]) {
    const r = validar({ ...exemplo(), desafios: [ruim] });
    assert.equal(r.ok, false, JSON.stringify(ruim));
    assert.match(r.erros.join(' '), /Desafio 1/);
  }
});

// P6d: o app grava cada tentativa como sessão "desafio_bimestre"; o chefão (V6) gravava "chefao" e o painel recusava o arquivo.
test('sessões do chefão e do desafio do bimestre (e respostas do chefão) são aceitas e têm nome na ficha', () => {
  const e = exemplo();
  const s0 = e.sessoes[0];
  const r0 = e.respostas[0];
  const com = {
    ...e,
    sessoes: [...e.sessoes, { ...s0, id: 's_chefao', tipo: 'chefao' }, { ...s0, id: 's_desafio', tipo: 'desafio_bimestre', codigo: 'D-2345-6789' }],
    respostas: [...e.respostas, { ...r0, id: 'r_chefao', sessao_id: 's_chefao', origem: 'chefao' }]
  };
  const r = validar(com);
  assert.equal(r.ok, true, r.erros.join(' '));
  assert.equal(validar({ ...e, sessoes: [...e.sessoes, { ...s0, id: 'x', tipo: 'inventado' }] }).ok, false);
  assert.equal(TIPOS_SESSAO.chefao, 'Chefão do bimestre');
  assert.equal(TIPOS_SESSAO.desafio_bimestre, 'Desafio do bimestre');
});

test('gravação: o desafio vai para a linha de liberação do aluno (sem tabela nova)', () => {
  const linhas = snapshotParaLinhas({ ...exemplo(), desafios: [D([T(9)])] }, '2027-04-21');
  assert.deepEqual(linhas.liberacao_aluno.desafios, [D([T(9)])]);
  assert.deepEqual(snapshotParaLinhas(exemplo(), '2027-04-21').liberacao_aluno.desafios, []);
});

test('o registro do desafio tem código D-, tipo desafio e as habilidades escolhidas', () => {
  const d = novoDesafioSalvo({ nome: '  ', bimestre: 1, escolhidas: ['9N1.1', '9N1.2'], quantidade: 10, semente: 7, conteudo, agora: '2027-03-01T10:00:00-03:00' });
  assert.match(d.codigo, /^D-/);
  assert.equal(lerCodigoDesafio(d.codigo).valido, true);
  assert.equal(d.nome, 'Desafio do 1º bimestre');
  assert.deepEqual(d.habilidades, ['9N1.1', '9N1.2']);
  assert.equal(ehDesafio(d), true);
  assert.equal(ehDesafio({ codigo: 'S-1' }), false);
  assert.equal(novoDesafioSalvo({ nome: 'Meu', bimestre: 1, escolhidas: ['9N1.1'], quantidade: 5, semente: 1, conteudo, agora: 'x' }).nome, 'Meu');
});

test('folga: 3 tentativas pedem 3 vezes a quantidade e o painel diz quantas faltam', () => {
  const op = opcoesDoBimestre(conteudo, 1);
  assert.deepEqual(folgaDasTentativas(op, ['9N1.1', '9N1.2'], 10), { disponiveis: 40, precisa: 30, faltam: 0 });
  assert.deepEqual(folgaDasTentativas(op, ['9N1.2'], 10), { disponiveis: 15, precisa: 30, faltam: 15 });
});

test('situação do aluno: liberou, esgotou, tentando e não fez', () => {
  assert.equal(situacaoDoAluno([]), 'nao_fez');
  assert.equal(situacaoDoAluno([T(5)]), 'tentando');
  assert.equal(situacaoDoAluno([T(5), T(6), T(7)]), 'esgotou');
  assert.equal(situacaoDoAluno([T(5), T(8)]), 'liberou');
  assert.equal(situacaoDoAluno([T(5), T(5), T(8)]), 'liberou');
});

const aluno = (ra, nome, desafios) => ({ aluno: { ra, nome }, liberacao: desafios ? { desafios } : null });
test('resultados: todos os alunos aparecem, a melhor nota vale e a média só conta quem fez', () => {
  const base = [
    aluno('3', 'Carla', [D([T(6), T(6)])]), aluno('1', 'Ana', [D([T(5), T(9)])]), aluno('2', 'Bruno', null),
    aluno('4', 'Dani', [{ ...D([T(7)]), codigo: 'D-OUTRO' }])
  ];
  const salvos = [{ tipo: 'desafio', codigo: 'D-2345-6789', nome: 'D1', bimestre: 1, criado_em: '2027-03-01' }, { codigo: 'S-1', nome: 'sim' }];
  const [r, ...resto] = resultadosDesafios(base, salvos);
  assert.equal(resto.length, 0);
  assert.deepEqual(r.alunos.map((a) => [a.nome, a.situacao, a.percentual]), [['Ana', 'liberou', 90], ['Bruno', 'nao_fez', null], ['Carla', 'tentando', 60], ['Dani', 'nao_fez', null]]);
  assert.deepEqual([r.fizeram, r.liberaram, r.tentando, r.media], [2, 1, 1, 75]);
  assert.equal(resultadosDesafios([aluno('1', 'Ana', null)], salvos)[0].media, null);
  const dois = resultadosDesafios([], [{ ...salvos[0], criado_em: '2027-01-01' }, { ...salvos[0], codigo: 'D-B', criado_em: '2027-05-01' }]);
  assert.deepEqual(dois.map((x) => x.codigo), ['D-B', 'D-2345-6789']);
});

test('ficha do aluno: linhas por desafio e nenhuma sem desafio', () => {
  assert.deepEqual(desafiosParaFicha(aluno('1', 'Ana', null)), []);
  const item = { ...aluno('1', 'Ana', [D([T(5), T(9)])]), progresso: null, sessoes: [], respostas: [], badges: [], dominio_habilidade: [], resumo_respostas: [], export_log: null };
  assert.deepEqual(desafiosParaFicha(item), [{ codigo: 'D-2345-6789', bimestre: 1, tentativas: [T(5), T(9)], situacao: 'liberou' }]);
  const calc = { risco: { motivos: [] }, faixa: 'x' };
  assert.equal(montarDetalhe(item, calc, []).desafios.length, 1);
});
