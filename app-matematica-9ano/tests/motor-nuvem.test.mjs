// Nuvem (Firebase N2): código digitado, separação em pacotes, o que falta enviar e textos. O arquivo remontado a partir
// dos pacotes tem de passar no validador do painel (o mesmo da importação), e o nome não pode aparecer em lugar nenhum.
import test from 'node:test';
import assert from 'node:assert/strict';
import { limparCodigo, agruparCodigo, acharCodigo, conferirCodigo, nomesDoVinculo, assinatura, separarPacotes, pendencias, campos, quandoFoi } from '../js/motor/nuvem.js';
import { PROJETOS, projetoAtual, nuvemExiste } from '../js/nuvem/config.js';
import { montarSnapshot2 } from '../js/export/montador-2.js';
import { validarSnapshot } from '../../painel-professor-9ano/js/import/validator.js';

const HOJE = '2027-03-20';
const resposta = (id, dia) => ({ id, sessao_id: 's1', questao_id: 'b01_q01', habilidade: '9N1.5', tipo: 'multipla_escolha', origem: 'missao',
  resposta: 'B', correta: true, tempo_seg: 20, respondida_em: `${dia}T19:42:10-03:00` });
const sessao = (id, dia) => ({ id, data: `${dia}T19:43:00-03:00`, tipo: 'missao', content_version: '2027.0.4', habilidades: ['9N1.5'],
  questoes_ids: ['b01_q01'], xp_ganho: 10, acertos: 1, total: 1 });
const arquivo = (extra = {}) => montarSnapshot2({ quando: `${HOJE}T20:00:00-03:00`, meta: { app_version: '1.5.0', content_version: '2027.0.4' },
  perfil: { nome: 'Ana Nomeúnico', ra: 'K7P2QM', turma_codigo: '9A-2027', criado_em: '2027-02-10T08:00:00-03:00' },
  progresso: { xp_total: 120, nivel: 2, moedas: 30, streak_atual: 2, streak_recorde: 2, freezes_usados_semana: 0, habilidade_atual: '9N1.5' },
  sessoes: [sessao('s1', '2027-03-19'), sessao('s2', HOJE)], respostas: [resposta('r1', '2027-03-19'), resposta('r2', HOJE), resposta('r3', HOJE)], ...extra });

test('código: limpa, agrupa, acha no meio da mensagem e explica o que falta', () => {
  assert.equal(agruparCodigo(limparCodigo('k7mp x4tr9bwe-3hqd99')), 'K7MP-X4TR-9BWE-3HQD');
  assert.equal(limparCodigo(null), ''); assert.equal(agruparCodigo(''), '');
  assert.equal(acharCodigo('Oi, Ana. Seu código: K7MP-X4TR-9BWE-3HQD. Abraço'), 'K7MP-X4TR-9BWE-3HQD');
  assert.equal(acharCodigo('k7mp-x4'), 'k7mp-x4', 'ainda digitando: fica como está');
  assert.match(conferirCodigo('').ajuda, /colar a mensagem/); assert.match(conferirCodigo('K7M').ajuda, /Faltam 13 letras/);
  assert.match(conferirCodigo('K7MPX4TR9BWE3HQ').ajuda, /Falta 1 letra/);
  assert.deepEqual([conferirCodigo('K7MPX4TR9BWE3HQO').completo, conferirCodigo('K7MPX4TR9BWE3HQD').completo], [false, true]);
  assert.match(conferirCodigo('K0').ajuda, /não tem "0"/);
  assert.deepEqual(nomesDoVinculo({ turma: '9A-2027', aluno: '07' }), { turma: '9A', aluno: 'número 7' });
  assert.deepEqual(nomesDoVinculo({ turma: '9A', aluno: 'K7P2QM' }), { turma: '9A', aluno: 'código K7P2QM' });
});

test('pacotes: um por dia, sem o nome, e remontados passam no validador do painel', () => {
  const p = separarPacotes(arquivo());
  assert.deepEqual(p.dias.map((d) => d.dia), ['2027-03-19', HOJE]);
  assert.equal(JSON.parse(p.dias[1].campos.respostas).length, 2);
  assert.doesNotMatch(JSON.stringify(p), /Nomeúnico|"nome"/);
  const { extras, ...situacao } = p.situacao.campos; const e = JSON.parse(extras);
  const junto = (k) => p.dias.flatMap((d) => JSON.parse(d.campos[k]));
  const volta = { ...situacao, ...e, exported_at: `${HOJE}T20:00:00-03:00`, turma_codigo: '9A-2027', perfil: { ...e.perfil, nome: 'Ana' },
    export_log: { ultima_exportacao: null, total_exportacoes: 0 }, sessoes: junto('sessoes'), respostas: junto('respostas') };
  const r = validarSnapshot(JSON.stringify(volta), { turma_codigo: '9A-2027' });
  assert.equal(r.valido ?? r.ok, true, JSON.stringify(r).slice(0, 400));
});

test('situação: números dentro dos limites da regra do banco, e a hora da exportação não conta como mudança', () => {
  const p = separarPacotes(arquivo({ progresso: { xp_total: 12.7, nivel: 999, moedas: -3, streak_atual: 401 } })).situacao.campos.progresso;
  assert.deepEqual([p.xp_total, p.nivel, p.moedas, p.streak_atual, p.streak_recorde, p.semana_ref], [12, 100, 0, 400, 0, null]);
  const marca = (x) => separarPacotes(arquivo(x)).situacao.marca;
  assert.equal(marca({ quando: '2027-03-21T10:00:00-03:00', log: { total_exportacoes: 9 } }), marca({}));
  assert.notEqual(marca({ loja: { protecoes: 1 } }), marca({}));
});

test('pendências: só o que mudou; dia já enviado e antigo não volta; dia velho demais não vai', () => {
  const p = separarPacotes(arquivo({ sessoes: [], respostas: ['2025-12-01', '2027-01-10', '2027-03-19', HOJE].map((d, i) => resposta(`r${i}`, d)) }));
  const falta = (enviados) => pendencias(p, enviados, HOJE);
  assert.deepEqual(falta(undefined).dias.map((d) => d.dia), ['2027-01-10', '2027-03-19', HOJE]); assert.equal(falta({}).situacao, true);
  const tudo = { situacao: p.situacao.marca, ...Object.fromEntries(p.dias.map((d) => [d.dia, d.marca])) };
  assert.deepEqual(falta(tudo), { situacao: false, dias: [] });
  assert.deepEqual(falta({ ...tudo, '2027-01-10': 'x', '2027-03-19': 'x' }).dias.map((d) => d.dia), ['2027-03-19']);
  assert.notEqual(assinatura('a1'), assinatura('a2')); assert.equal(assinatura(''), assinatura(''));
});

test('formato do Firestore e texto do último envio', () => {
  assert.deepEqual(campos({ a: 'x', b: 3, c: null, d: { e: undefined } }),
    { a: { stringValue: 'x' }, b: { integerValue: '3' }, c: { nullValue: null }, d: { mapValue: { fields: { e: { nullValue: null } } } } });
  assert.equal(quandoFoi(`${HOJE}T19:42:10-03:00`, HOJE), 'hoje, às 19h42');
  assert.equal(quandoFoi('2027-03-19T07:05:00-03:00', HOJE), 'ontem, às 07h05');
  assert.equal(quandoFoi('2027-03-02T07:05:00-03:00', HOJE), 'em 02/03, às 07h05');
});

test('sem projeto do Firebase a nuvem não existe; chave de conta de serviço nunca entra', () => {
  for (const [nome, p] of Object.entries(PROJETOS)) {
    if (p) { assert.deepEqual(Object.keys(p).sort(), ['apiKey', 'projectId'], nome); assert.match(p.apiKey, /^AIza/); }
  }
  assert.equal(projetoAtual(true), PROJETOS.teste); assert.equal(projetoAtual(false), PROJETOS.principal);
  assert.equal(nuvemExiste(), PROJETOS.principal !== null);
});
