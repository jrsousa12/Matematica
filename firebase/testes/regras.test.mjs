// Ataques às regras do banco (firebase/firestore.rules), no emulador oficial. Uso: node --test firebase/testes/regras.test.mjs
// Cada recusa tem ao lado o caso igual que é aceito: assim uma recusa por outro motivo não passa por acerto.
import test, { before, after, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { ligar, carregarRegras, limpar, entrar, gravar, ler, listar, DONO, AGORA } from './emulador.mjs';

const DIA = 86400000;
const emDias = (n) => new Date(Date.now() + n * DIA);
const iso = (n) => emDias(n).toISOString().slice(0, 10);
const COD = (n) => `ABCD-EFGH-JKMN-222${n}`;
const ana = entrar('ana', 'anonymous');
const bia = entrar('bia', 'anonymous');
const prof = entrar('prof', 'google.com');
const convite = (extra = {}) => ({ turma: '9A-2027', aluno: 'A1', criado_em: AGORA, expira_em: emDias(30), usado_por: null, usado_em: null, ...extra });
const vinculo = (cod, extra = {}) => ({ turma: '9A-2027', aluno: 'A1', convite: cod, criado_em: AGORA, ...extra });
const usar = (uid, extra = {}) => convite({ criado_em: emDias(-1), usado_por: uid, usado_em: AGORA, ...extra });
const situacao = (extra = {}, prog = {}) => ({ schema_version: '2.1', app_version: '2.46.0', content_version: '2027.1.0', enviado_em: AGORA, extras: '{}',
  progresso: { xp_total: 10, nivel: 1, moedas: 5, streak_atual: 1, streak_recorde: 1, freezes_usados_semana: 0,
    semana_ref: null, ultima_missao_data: null, habilidade_atual: '9N1.5', ...prog }, ...extra });
const estudo = (extra = {}) => ({ schema_version: '2.1', enviado_em: AGORA, sessoes: '[]', respostas: '[]', ...extra });
const A1 = 'turmas/9A-2027/alunos/A1';
const A2 = 'turmas/9A-2027/alunos/A2';

const sim = async (p, m) => assert.equal(await p, 'permitido', m);
const nao = async (p, m) => assert.equal(await p, 'negado', m);

let emu;
before(async () => { emu = await ligar(); await carregarRegras(readFileSync(process.env.REGRAS || new URL('../firestore.rules', import.meta.url), 'utf8')); });
after(() => emu?.desligar());
beforeEach(async () => {
  await limpar();
  const antes = emDias(-1);
  await sim(gravar(DONO, ['professores/prof', { ativo: true }],
    ['vinculos/ana', { turma: '9A-2027', aluno: 'A1', convite: COD(8), criado_em: antes }],
    ['vinculos/bia', { turma: '9A-2027', aluno: 'A2', convite: COD(9), criado_em: antes }],
    [A2, { ...situacao(), enviado_em: antes }], [`${A2}/dias/${iso(-1)}`, { ...estudo(), enviado_em: antes }]));
});

test('sem login, ou com login de outro tipo, nada abre', async () => {
  const outros = [null, entrar('ana', 'password'), entrar('x', 'google.com'), entrar('novo', 'anonymous')];
  for (const c of outros) {
    for (const d of [A1, A2, `${A2}/dias/${iso(-1)}`, 'vinculos/bia', 'professores/prof', 'segredo/x']) await nao(ler(c, d), d);
    for (const l of ['convites', 'vinculos', 'professores', 'turmas/9A-2027/alunos', `${A2}/dias`]) await nao(listar(c, l), l);
    await nao(gravar(c, [A1, situacao()]));
  }
});

test('o aluno grava e lê o que é dele, e nada do colega', async () => {
  await sim(gravar(ana, [A1, situacao()], [`${A1}/dias/${iso(0)}`, estudo()]));
  await sim(ler(ana, A1)); await sim(listar(ana, `${A1}/dias`)); await sim(ler(ana, 'vinculos/ana'));
  await nao(ler(ana, A2)); await nao(listar(ana, `${A2}/dias`)); await nao(ler(ana, `${A2}/dias/${iso(-1)}`)); await nao(ler(ana, 'vinculos/bia'));
  await nao(gravar(ana, [A2, situacao()])); await nao(gravar(ana, [`${A2}/dias/${iso(0)}`, estudo()]));
  await nao(gravar(ana, ['turmas/9B-2027/alunos/A1', situacao()]), 'mesmo código em outra turma');
  await nao(listar(ana, 'turmas/9A-2027/alunos')); await nao(listar(ana, 'alunos', true)); await nao(listar(ana, 'dias', true));
});

test('o aluno não apaga, não vira professor e não troca de vínculo', async () => {
  await sim(gravar(ana, [A1, situacao()]));
  await nao(gravar(ana, [A1, null])); await nao(gravar(ana, ['vinculos/ana', null]));
  await nao(gravar(ana, ['professores/ana', { ativo: true }]));
  await nao(gravar(ana, ['vinculos/ana', vinculo(COD(8), { aluno: 'A2' })]));
  await nao(gravar(ana, [`convites/${COD(2)}`, convite()]));
});

test('situação: campo a mais (como o nome), tipo errado, exagero e hora inventada são recusados', async () => {
  const ruins = [situacao({ nome: 'Ana' }), situacao({}, { nome: 'Ana' }), situacao({}, { xp_total: '<img src=x>' }), situacao({}, { xp_total: -1 }),
    situacao({}, { xp_total: 1.5 }), situacao({}, { streak_atual: 500 }), situacao({}, { habilidade_atual: 'x'.repeat(11) }), situacao({ progresso: [] }),
    situacao({ extras: {} }), situacao({ extras: 'x'.repeat(600001) }), situacao({ schema_version: 2 }), situacao({ app_version: 'x'.repeat(21) }),
    situacao({ enviado_em: emDias(-1) }), situacao({ enviado_em: emDias(1) })];
  for (const [i, r] of ruins.entries()) await nao(gravar(ana, [A1, r]), `caso ${i}`);
  const { extras, ...falta } = situacao();
  await nao(gravar(ana, [A1, falta]), 'campo que falta');
  await sim(gravar(ana, [A1, situacao({ extras: 'x'.repeat(600000), content_version: null })]));
});

test('dia de estudo: data, tamanho e passado protegidos', async () => {
  const dia = (d, e) => gravar(ana, [`${A1}/dias/${d}`, estudo(e)]);
  await sim(dia(iso(0))); await sim(dia(iso(-390)), 'dia antigo que ainda não tinha sido enviado');
  for (const d of [iso(3), iso(-402), '2027-13-01', '2027-1-1', 'hoje', `${iso(0)}x`]) await nao(dia(d), d);
  await nao(dia(iso(-2), { respostas: 'x'.repeat(200001) })); await nao(dia(iso(-2), { sessoes: 'x'.repeat(60001) }));
  await nao(dia(iso(-2), { respostas: [] })); await nao(dia(iso(-2), { nome: 'Ana' })); await sim(dia(iso(-2)));
  const velho = { ...estudo(), enviado_em: emDias(-40) };
  await sim(gravar(DONO, [`${A1}/dias/${iso(-20)}`, velho], [`${A1}/dias/${iso(-40)}`, velho]));
  await sim(dia(iso(-20)), 'recente pode ser completado'); await nao(dia(iso(-40)), 'antigo não muda');
});

test('gravações seguidas no mesmo documento esperam 3 segundos', async () => {
  await sim(gravar(ana, [A1, situacao()])); await nao(gravar(ana, [A1, situacao()]));
  await sim(gravar(DONO, [A1, { ...situacao(), enviado_em: new Date(Date.now() - 5000) }])); await sim(gravar(ana, [A1, situacao()]));
});

test('código de acesso: vale uma vez, só com o vínculo junto', async () => {
  const c = `convites/${COD(2)}`;
  const novo = entrar('novo', 'anonymous'); const outro = entrar('outro', 'anonymous');
  const pronto = convite({ criado_em: emDias(-1) });
  const fixo = pronto.expira_em;
  await sim(gravar(DONO, [c, pronto]));
  const uso = (uid, e) => usar(uid, { criado_em: pronto.criado_em, expira_em: fixo, ...e });
  await sim(ler(novo, c)); await nao(listar(novo, 'convites')); await nao(ler(novo, `convites/${COD(3)}`), 'código que não existe');
  await nao(gravar(novo, [c, uso('novo')]), 'gastar sem vínculo'); await nao(gravar(novo, ['vinculos/novo', vinculo(COD(2))]), 'vínculo sem gastar');
  await nao(gravar(novo, [c, uso('novo')], ['vinculos/novo', vinculo(COD(2), { aluno: 'A2' })]), 'outro aluno');
  await nao(gravar(novo, [c, uso('novo')], ['vinculos/outro', vinculo(COD(2))]), 'vínculo para outro celular');
  await nao(gravar(novo, [c, uso('outro')], ['vinculos/novo', vinculo(COD(2))]), 'gastar em nome de outro');
  await nao(gravar(novo, [c, uso('novo', { aluno: 'A2' })], ['vinculos/novo', vinculo(COD(2), { aluno: 'A2' })]), 'trocar o aluno do código');
  await nao(gravar(novo, [c, uso('novo', { expira_em: emDias(300) })], ['vinculos/novo', vinculo(COD(2))]), 'esticar a validade');
  await nao(gravar(novo, [c, uso('novo')], ['vinculos/novo', vinculo(`${COD(2)}/../x`)]), 'caminho no lugar do código');
  await nao(gravar(ana, [c, uso('ana')], ['vinculos/ana', vinculo(COD(2))]), 'celular que já tem vínculo');
  await sim(gravar(novo, [c, uso('novo')], ['vinculos/novo', vinculo(COD(2))]));
  await nao(gravar(outro, [c, uso('outro')], ['vinculos/outro', vinculo(COD(2))]), 'segunda vez'); await nao(ler(outro, c), 'código gasto');
  await sim(gravar(novo, [A1, situacao()]), 'depois do código, grava o que é dele');
});

test('código vencido não serve', async () => {
  const v = { criado_em: emDias(-31), expira_em: emDias(-1) };
  await sim(gravar(DONO, [`convites/${COD(4)}`, convite(v)]));
  const novo = entrar('novo', 'anonymous');
  await nao(ler(novo, `convites/${COD(4)}`));
  await nao(gravar(novo, [`convites/${COD(4)}`, usar('novo', v)], ['vinculos/novo', vinculo(COD(4))]));
});

test('professor: vê a turma, cria e cancela códigos, e corta o acesso de um celular', async () => {
  await sim(ler(prof, 'professores/prof')); await sim(listar(prof, 'turmas/9A-2027/alunos')); await sim(listar(prof, `${A2}/dias`));
  await sim(listar(prof, 'vinculos')); await sim(gravar(prof, [`convites/${COD(5)}`, convite()])); await sim(listar(prof, 'convites'));
  await nao(gravar(prof, ['convites/1234', convite()]), 'código curto'); await nao(gravar(prof, [`convites/${COD(6)}`, convite({ expira_em: emDias(61) })]));
  await nao(gravar(prof, [`convites/${COD(6)}`, convite({ nome: 'Ana' })])); await nao(gravar(prof, [`convites/${COD(6)}`, convite({ turma: '9A/x' })]));
  await nao(gravar(prof, [`convites/${COD(5)}`, convite({ aluno: 'A2' })]), 'mudar código já criado'); await sim(gravar(prof, [`convites/${COD(5)}`, null]));
  await nao(gravar(prof, [A2, situacao()]), 'nem o professor muda o progresso'); await nao(gravar(prof, ['professores/x', { ativo: true }]));
  await sim(gravar(ana, [A1, situacao()])); await sim(gravar(prof, ['vinculos/ana', null]));
  await nao(ler(ana, A1), 'vínculo apagado: acesso cortado na hora');
});

test('apagar dados pede login do professor na última hora', async () => {
  const antigo = entrar('prof', 'google.com', { minutosAtras: 61 });
  await sim(ler(antigo, A2)); await nao(gravar(antigo, [A2, null])); await nao(gravar(antigo, [`${A2}/dias/${iso(-1)}`, null]));
  await sim(gravar(prof, [`${A2}/dias/${iso(-1)}`, null], [A2, null]));
  await nao(gravar(entrar('prof', 'anonymous'), [`convites/${COD(5)}`, convite()]), 'número do professor sem a conta Google');
});

// Os testes daqui em diante cobrem cada condição sozinha. Conferido em 26/12/2026 afrouxando as 105 condições, uma
// por vez: só passam as que têm outra trava para o mesmo ataque.
test('atualizar passa pelas mesmas conferências de criar', async () => {
  const velho = { enviado_em: new Date(Date.now() - 60000) }; const dia = `${A1}/dias/${iso(0)}`;
  const repor = () => sim(gravar(DONO, [A1, { ...situacao(), ...velho }], [dia, { ...estudo(), ...velho }]));
  await repor();
  const ruins = [situacao({ nome: 'Ana' }), situacao({ enviado_em: emDias(1) }), situacao({ schema_version: 'x' }), situacao({ schema_version: 2 }),
    situacao({ content_version: 'x'.repeat(21) }), situacao({ progresso: 'x' }),
    ...['xp_total', 'nivel', 'moedas', 'streak_atual', 'streak_recorde', 'freezes_usados_semana'].flatMap((k) => ['9', -1, 99999999].map((v) => situacao({}, { [k]: v }))),
    ...['semana_ref', 'ultima_missao_data', 'habilidade_atual'].flatMap((k) => [7, 'x'.repeat(11)].map((v) => situacao({}, { [k]: v })))];
  for (const r of ruins) await nao(gravar(ana, [A1, r]), JSON.stringify(r));
  const diasRuins = [{ nome: 'Ana' }, { enviado_em: emDias(1) }, { schema_version: 'x' }, { schema_version: 2 }, { sessoes: 1 }];
  for (const r of diasRuins) { await nao(gravar(ana, [dia, estudo(r)]), JSON.stringify(r)); await nao(gravar(ana, [`${A1}/dias/${iso(-1)}`, estudo(r)])); }
  // o colega, e o mesmo número com outro tipo de login, também não atualizam nem criam
  for (const c of [bia, entrar('ana', 'password'), entrar('ana', 'google.com')]) {
    await nao(gravar(c, [A1, situacao()])); await nao(gravar(c, [dia, estudo()])); await nao(gravar(c, [`${A1}/dias/${iso(-1)}`, estudo()]));
    await nao(ler(c, A1)); await nao(ler(c, dia)); await nao(listar(c, `${A1}/dias`)); await nao(ler(c, 'vinculos/ana'));
  }
  await sim(gravar(ana, [A1, situacao()], [dia, estudo()])); await nao(gravar(ana, [dia, estudo()]), 'dia também espera 3 segundos');
});

test('convite e vínculo: cada campo conferido', async () => {
  const c = `convites/${COD(7)}`;
  const ruins = [{ aluno: 'A/1' }, { aluno: 1 }, { criado_em: emDias(-1) }, { expira_em: emDias(-1) }, { expira_em: 'nunca' }, { usado_por: 'x' }, { usado_em: emDias(0) }];
  for (const r of ruins) await nao(gravar(prof, [c, convite(r)]), JSON.stringify(r));
  await nao(ler(entrar('prof', 'anonymous'), 'professores/prof'), 'lista de professores só com conta Google');
  const base = { criado_em: emDias(-1), expira_em: emDias(30) };
  await sim(gravar(DONO, [c, convite(base)], [`convites/${COD(8)}`, convite(base)]));
  const gasto = (uid, e) => [c, usar(uid, { ...base, ...e })];
  const novo = entrar('novo', 'anonymous');
  await nao(gravar(novo, gasto('novo'), ['vinculos/novo', vinculo(COD(7))], ['vinculos/amigo', vinculo(COD(7))]), 'ligar dois celulares de uma vez');
  await nao(gravar(novo, gasto('novo'), ['vinculos/novo', vinculo(COD(7), { nome: 'Ana' })]), 'campo a mais');
  await nao(gravar(novo, gasto('novo'), ['vinculos/novo', vinculo(COD(7), { criado_em: emDias(-9) })]), 'data inventada');
  await nao(gravar(novo, gasto('novo'), ['vinculos/novo', vinculo(COD(7), { turma: '9B-2027' })]), 'outra turma');
  await nao(gravar(novo, gasto('novo', { usado_em: emDias(-9) }), ['vinculos/novo', vinculo(COD(7))]), 'data de uso inventada');
  await nao(gravar(entrar('novo', 'google.com'), gasto('novo'), ['vinculos/novo', vinculo(COD(7))]), 'conta Google não vira aluno');
  await nao(gravar(ana, [`convites/${COD(8)}`, usar('ana', base)]), 'quem já está ligado não gasta outro código');
  await sim(gravar(novo, gasto('novo'), ['vinculos/novo', vinculo(COD(7))]));
  // vínculo apagado pelo professor: o código gasto não religa, nem para o mesmo celular
  await sim(gravar(prof, ['vinculos/novo', null])); await nao(gravar(novo, ['vinculos/novo', vinculo(COD(7))]));
  await nao(gravar(novo, gasto('novo'), ['vinculos/novo', vinculo(COD(7))]));
});

test('correção de atividade aberta: só o professor escreve, só o aluno dono lê', async () => {
  const c = `${A2}/correcoes/9N2.3_a01`;
  const boa = (extra = {}) => ({ marca: 'parte', comentario: 'Mostre a conta.', resposta_em: '2027-03-10T14:10:00-03:00', corrigida_em: AGORA, ...extra });
  await sim(gravar(prof, [c, boa()])); await sim(gravar(prof, [c, boa({ marca: 'certo', comentario: '' })]), 'mudar a correção');
  await sim(ler(bia, c)); await sim(listar(bia, `${A2}/correcoes`)); await sim(ler(prof, c)); await sim(listar(prof, `${A2}/correcoes`));
  for (const quem of [null, ana, entrar('prof', 'anonymous'), entrar('bia', 'google.com'), entrar('outro', 'google.com')]) {
    await nao(ler(quem, c)); await nao(listar(quem, `${A2}/correcoes`)); await nao(gravar(quem, [c, boa()])); await nao(gravar(quem, [c, null]));
  }
  await nao(gravar(bia, [c, boa()]), 'o aluno não corrige a si mesmo'); await nao(gravar(bia, [c, null]), 'nem apaga');
  for (const r of [{ marca: 'nota 10' }, { marca: 1 }, { comentario: 'x'.repeat(301) }, { comentario: null }, { resposta_em: 'x'.repeat(41) }, { resposta_em: 5 },
    { corrigida_em: emDias(-1) }, { nome: 'Bia' }]) await nao(gravar(prof, [c, boa(r)]), JSON.stringify(r));
  await sim(gravar(prof, [c, boa({ marca: 'ainda', comentario: 'x'.repeat(300) })]), 'no limite');
  for (const id of ['9N2.3_q01', '9N2.3_a1', '9X2.3_a01', 'x9N2.3_a01']) await nao(gravar(prof, [`${A2}/correcoes/${id}`, boa()]), id);
  await sim(gravar(prof, [`${A2}/correcoes/9A1.12_a02`, boa()]));
  await nao(gravar(prof, [`${A1}/correcoes/9N2.3_a01`, boa()]), 'aluno sem nada na nuvem');
  await nao(gravar(entrar('prof', 'google.com', { minutosAtras: 61 }), [c, null]), 'apagar pede login recente'); await sim(gravar(prof, [c, null]));
});

test('liberação publicada: só o professor escreve; o celular ligado à turma lê', async () => {
  const c = 'turmas/9A-2027/publico/calendario';
  const boa = (extra = {}) => ({ texto: '{"versao":"2027-03-10","habilidades":[]}', publicado_em: AGORA, ...extra });
  await sim(gravar(prof, [c, boa()])); await sim(gravar(prof, [c, boa()]), 'publicar de novo');
  await sim(ler(ana, c)); await sim(ler(bia, c)); await sim(ler(prof, c));
  for (const quem of [null, entrar('outro', 'anonymous'), entrar('ana', 'password'), entrar('outro', 'google.com')]) {
    await nao(ler(quem, c)); await nao(gravar(quem, [c, boa()])); await nao(gravar(quem, [c, null]));
  }
  await nao(ler(ana, 'turmas/9B-2027/publico/calendario'), 'outra turma');
  await nao(gravar(ana, [c, boa()]), 'aluno não publica'); await nao(gravar(ana, [c, null]));
  for (const r of [{ texto: 'x'.repeat(20001) }, { texto: 5 }, { publicado_em: emDias(-1) }, { nome: 'Ana' }]) await nao(gravar(prof, [c, boa(r)]), Object.keys(r)[0]);
  await nao(gravar(prof, ['turmas/9A-2027/publico/outra', boa()]), 'só o calendário');
  await nao(gravar(entrar('prof', 'google.com', { minutosAtras: 61 }), [c, null]), 'apagar pede login recente'); await sim(gravar(prof, [c, null]));
});
