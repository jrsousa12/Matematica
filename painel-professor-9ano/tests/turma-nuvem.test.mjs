// Aba Turma (Firebase N3), regras puras: lista da chamada, códigos, montagem do que veio da nuvem e correção do painel.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { lerLista, juntarLista, novoCodigo, situacaoDaTurma, precisaDeCodigo, mensagemDoCodigo, juntarNomes, textoNovidades } from '../js/planejar/chamada.js';
import { corrigir, reconferir } from '../js/import/reconferir.js';
import { montarDaNuvem } from '../js/import/montar-da-nuvem.js';
import { PROJETOS, projetoAtual } from '../js/nuvem/config.js';
import { PROJETOS as DO_APP } from '../../app-matematica-9ano/js/nuvem/config.js';
import { separarPacotes, conferirCodigo, limparCodigo } from '../../app-matematica-9ano/js/motor/nuvem.js';

const exemplo = () => JSON.parse(readFileSync(new URL('exemplo-2.0.json', import.meta.url), 'utf8'));

test('lista da chamada: com e sem número, e os erros em português claro', () => {
  assert.deepEqual(lerLista('Ana  Lima\n\n 5. Bia\nCaio').alunos, [{ numero: 1, nome: 'Ana Lima' }, { numero: 5, nome: 'Bia' }, { numero: 6, nome: 'Caio' }]);
  const erro = (t) => lerLista(t).erro;
  assert.match(erro(' \n'), /pelo menos um nome/); assert.match(erro('1 Ana\n1 Bia'), /duas vezes/); assert.match(erro('12'), /Falta o nome/);
  assert.match(erro('0 Ana'), /começa em 1/); assert.match(erro(`Ana ${'a'.repeat(80)}`), /comprido/); assert.match(erro('Ana\n'.repeat(61)), /60 alunos/);
});

test('mudar a lista: guarda o termo e não deixa um número da nuvem passar para outro aluno', () => {
  const antiga = [{ numero: 1, nome: 'Ana', termo: true }, { numero: 2, nome: 'Bia', termo: true }, { numero: 3, nome: 'Caio', termo: false }];
  const mudar = (t, uso = []) => juntarLista(antiga, lerLista(t).alunos, new Set(uso));
  assert.deepEqual(mudar('2 ANA\n3 Davi').alunos, [{ numero: 2, nome: 'ANA', termo: true }, { numero: 3, nome: 'Davi', termo: false }]);
  assert.match(mudar('2 Ana\n1 Bia', [1]).erro, /Mantenha esse número/);
  assert.match(mudar('2 Bia', [1]).erro, /Desligue o celular/);
  const r = mudar('1 Ana Lima\n2 Bia', [1]);
  assert.match(r.confirmar, /1, de Ana para Ana Lima/); assert.equal(r.alunos[0].termo, true, 'correção do nome mantém o termo');
  assert.equal(mudar('1 Ana\n2 Bia', [1, 2]).confirmar, undefined);
});

test('código: sorteado, no formato que o app e as regras aceitam', () => {
  const codigos = Array.from({ length: 300 }, novoCodigo);
  assert.equal(new Set(codigos).size, 300);
  for (const c of codigos) { assert.match(c, /^[2-9A-HJKMNP-TV-Z]{4}(-[2-9A-HJKMNP-TV-Z]{4}){3}$/); assert.ok(conferirCodigo(limparCodigo(c)).completo); }
  assert.equal(new Set(codigos.join('').replaceAll('-', '')).size, 30, 'usa as 30 letras');
  assert.match(mensagemDoCodigo('Ana Lima', codigos[0]), new RegExp(`código de Ana no app.*${codigos[0]}`));
});

test('situação de cada aluno: ligado, código entregue, vencido ou sem código', () => {
  const agora = Date.parse('2027-03-10T12:00:00Z');
  const chamada = [1, 2, 3, 4].map((numero) => ({ numero, nome: `A${numero}`, termo: numero !== 4 }));
  const s = situacaoDaTurma(chamada, { vinculos: [{ id: 'x', aluno: '1' }], convites: [{ aluno: '2', expira_em: '2027-03-01T00:00:00Z' }, { aluno: '2', expira_em: '2027-03-11T00:00:00Z' }, { aluno: '3', expira_em: '2027-03-09T00:00:00Z' }] }, [{ numero: 1, enviado_em: 'E' }], agora);
  assert.deepEqual(s.map((a) => a.estado), ['ligado', 'codigo', 'venceu', 'sem']);
  assert.deepEqual([s[1].diasDoCodigo, s[0].enviado_em, s[1].enviado_em], [1, 'E', null]);
  assert.deepEqual(s.map(precisaDeCodigo), [false, false, true, false], 'sem termo não entra na fila dos códigos');
  assert.equal(situacaoDaTurma(chamada, {}, [])[0].estado, 'sem');
  assert.equal(juntarNomes(['Ana']), 'Ana');
  assert.match(textoNovidades([]), /Nenhuma/); assert.equal(textoNovidades(['Ana Lima']), '1 aluno com novidade: Ana.');
  assert.equal(textoNovidades(['A', 'B', 'C', 'D', 'E', 'F', 'G']), '7 alunos com novidade: A, B, C, D, E e mais 2.');
});

test('o que o app separa em pacotes volta inteiro no painel, com o nome da chamada', () => {
  const s = exemplo();
  const { situacao, dias } = separarPacotes(s);
  const doc = { ...situacao.campos, enviado_em: '2026-03-20T22:00:00.123456Z' };
  const montar = (extra = {}) => montarDaNuvem({ situacao: doc, dias: dias.map((d) => d.campos), nome: 'Ana <b>', turma: '9A-2027', ...extra });
  const r = montar();
  assert.equal(r.ok, true, r.erro);
  assert.deepEqual([r.snapshot.perfil.nome, r.snapshot.perfil.ra], ['Ana <b>', s.perfil.ra]);
  assert.deepEqual(r.snapshot.respostas.map((x) => x.id).sort(), s.respostas.map((x) => x.id).sort());
  assert.equal(r.snapshot.sessoes.length, s.sessoes.length); assert.deepEqual(r.snapshot.dominio_habilidade, s.dominio_habilidade);
  assert.equal(Date.parse(r.snapshot.exported_at), Date.parse('2026-03-20T22:00:00Z'));
  assert.match(montar({ situacao: { ...doc, extras: '{' } }).erro, /defeito/);
  assert.match(montar({ dias: [{ sessoes: '[]', respostas: '[{"id":1}]' }] }).erro, /Resposta 1/);
});

test('correção do painel: os tipos de questão, como o app grava', () => {
  const casos = [
    [{ tipo: 'multipla_escolha', correta: 'B' }, 'B', 'C'], [{ tipo: 'verdadeiro_falso', correta: false }, 'F', 'V'], [{ tipo: 'numerica', resposta: '0,75' }, '3/4', '2'],
    [{ tipo: 'analise_erro', correta: 2 }, '2', '1'], [{ tipo: 'ordenar', correta: ['1', '2'] }, '1 | 2', '2 | 1'],
    [{ tipo: 'ligar_pares', correta: [['a', '1'], ['b', '2']] }, 'b = 2 | a = 1', 'a = 2 | b = 1'], [{ tipo: 'calculo_guiado', correta: ['2', '4'] }, '2 | 4', '2 | 5']
  ];
  for (const [q, certa, errada] of casos) assert.deepEqual([corrigir(q, { tipo: q.tipo, resposta: certa }), corrigir(q, { tipo: q.tipo, resposta: errada })], [true, false], q.tipo);
  const q = casos[0][0];
  assert.equal(corrigir(undefined, { tipo: 'numerica', resposta: '1' }), null); assert.equal(corrigir(q, { tipo: 'numerica', resposta: '1' }), null);
  assert.equal(corrigir(q, { tipo: q.tipo, resposta: null }), null); assert.equal(corrigir(casos[2][0], { tipo: 'numerica', resposta: 'abc' }), null);
});

test('reconferir: vale o gabarito do painel, também no domínio, e a marca do celular não vem de fora', () => {
  const r = (id, questao_id, resposta, correta) => ({ id, questao_id, habilidade: '9N1.5', tipo: 'multipla_escolha', resposta, correta });
  const questoes = new Map([['q1', { tipo: 'multipla_escolha', correta: 'A' }], ['q2', { tipo: 'multipla_escolha', correta: 'B' }]]);
  const d = { habilidade: '9N1.5', total: 2, acertos_total: 2, situacao: 'dominada', ultimas: [{ questao_id: 'q1', correta: true }, { questao_id: 'q2', correta: true }] };
  const outra = { habilidade: '9N2.1', total: 1, acertos_total: 1, situacao: 'pratica', ultimas: [] };
  const s = reconferir({ respostas: [r('1', 'q1', 'C', true), r('2', 'q2', 'C', true), r('3', 'q9', 'C', true)], dominio_habilidade: [d, outra] }, questoes);
  assert.deepEqual(s.respostas.map((x) => [x.correta, x.celular_disse_certa]), [[false, true], [false, true], [true, undefined]]);
  assert.deepEqual([s.dominio_habilidade[0].acertos_total, s.dominio_habilidade[0].situacao, s.dominio_habilidade[1]], [0, 'reforco', outra]);
  const certa = reconferir({ respostas: [r('1', 'q1', 'A', false)], dominio_habilidade: [{ ...d, acertos_total: 0 }] }, questoes);
  assert.deepEqual([certa.respostas[0].correta, certa.respostas[0].celular_disse_certa, certa.dominio_habilidade[0].acertos_total], [true, undefined, 1]);
  const igual = reconferir({ respostas: [{ ...r('1', 'q1', 'A', true), celular_disse_certa: true }], dominio_habilidade: [d] }, questoes);
  assert.ok(!('celular_disse_certa' in igual.respostas[0])); assert.equal(igual.dominio_habilidade[0], d);
});

test('projeto do Firebase: o painel usa o mesmo do app, só com dados públicos', () => {
  for (const amb of ['teste', 'principal']) {
    assert.deepEqual([PROJETOS[amb]?.projectId, PROJETOS[amb]?.apiKey], [DO_APP[amb]?.projectId, DO_APP[amb]?.apiKey], amb);
    if (PROJETOS[amb]) { assert.deepEqual(Object.keys(PROJETOS[amb]).sort(), ['apiKey', 'clientId', 'projectId']); assert.match(PROJETOS[amb].clientId, /\.apps\.googleusercontent\.com$/); }
  }
  assert.equal(projetoAtual(true), PROJETOS.teste); assert.equal(projetoAtual(false), PROJETOS.principal);
});
