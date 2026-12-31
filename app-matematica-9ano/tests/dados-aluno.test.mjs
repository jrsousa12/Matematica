// Dados do aluno (Testes, etapa T3b): moedas e Loja, zerar progresso, identificadores e as saídas da exportação
// (baixar, compartilhar, copiar e registrar). Banco falso em memória; navegador imitado só no que cada função usa.
import test, { mock } from 'node:test';
import assert from 'node:assert/strict';
import { instalarBancoFalso, carregarConteudo2027 } from './auxiliar-banco-falso.mjs';

process.env.TZ = 'America/Sao_Paulo';
instalarBancoFalso();
globalThis.document = { documentElement: { dataset: {} } };
const { db } = await import('../js/db/schema.js');
const repo = await import('../js/db/progress-repo.js');
const lojaRepo = await import('../js/db/loja-repo.js');
const { zerarProgresso } = await import('../js/db/zerar.js');
const { ITENS, precoHoje } = await import('../js/motor/loja.js');
const { novoId, embaralhar } = await import('../js/util/ids.js');
const snap = await import('../js/export/snapshot.js');

const em = (iso) => new Date(`${iso}T10:00:00-03:00`).getTime();
const item = (id) => ITENS.find((i) => i.id === id);
async function limpar(moedas = 0, xp = 0) {
  for (const t of Object.values(db.tabelas)) await t.clear();
  await repo.salvarProgresso({ ...(await repo.obterProgresso()), moedas, xp_total: xp });
}
test.beforeEach(() => mock.timers.enable({ apis: ['Date'], now: em('2027-03-10') }));
test.afterEach(() => mock.timers.reset());

test('comprar dica desconta as moedas, guarda no estoque e registra o evento', async () => {
  await limpar(100);
  const preco = precoHoje(item('dica'), '2027-03-10');
  await lojaRepo.comprarItem(item('dica'));
  assert.equal((await repo.obterProgresso()).moedas, 100 - preco);
  assert.equal((await lojaRepo.obterLoja()).dicas, 1);
  assert.ok((await db.eventos.toArray()).some((e) => e.tipo === 'loja_compra' && e.payload.item === 'dica'));
});

test('sem moedas a compra é recusada e nada muda', async () => {
  await limpar(5);
  await assert.rejects(lojaRepo.comprarItem(item('dica')));
  assert.equal((await repo.obterProgresso()).moedas, 5);
  assert.equal((await lojaRepo.obterLoja()).dicas, 0);
});

test('tema comprado vira a marca do céu; usar outro tema troca; nenhum tema tira a marca', async () => {
  await limpar(500, 99999);
  await lojaRepo.comprarItem(item('aurora'));
  assert.equal(document.documentElement.dataset.temaCeu, 'aurora');
  await lojaRepo.usarTema(null);
  assert.equal(document.documentElement.dataset.temaCeu, undefined);
  await lojaRepo.usarTema('aurora');
  await lojaRepo.aplicarTemaGuardado();
  assert.equal(document.documentElement.dataset.temaCeu, 'aurora');
});

test('dicas grátis: creditadas uma vez por dia e gastas antes das compradas', async () => {
  await limpar(100);
  await lojaRepo.comprarItem(item('dica'));
  const dia1 = await lojaRepo.lojaDoDia();
  assert.equal(dia1.dicas_gratis, 1);
  assert.equal((await lojaRepo.lojaDoDia()).dicas_gratis, 1, 'abrir de novo no mesmo dia não soma');
  await lojaRepo.usarDica('q1');
  const depois = await lojaRepo.obterLoja();
  assert.equal(depois.dicas_gratis, 0);
  assert.equal(depois.dicas, 1, 'a comprada fica guardada');
  assert.ok((await db.eventos.toArray()).some((e) => e.tipo === 'dica_usada' && e.payload.gratis === true));
});

test('avatar: só escolhe o que o aluno tem', async () => {
  await limpar();
  const loja = await lojaRepo.usarAvatar('nao-existe');
  assert.notEqual(loja.avatar, 'nao-existe');
});

test('zerar progresso apaga o que é do aluno e guarda conteúdo, calendário e a marca da migração', async () => {
  await limpar(50, 300);
  await carregarConteudo2027(db);
  await repo.salvarPerfil({ nome: 'Ana', ra: 'R1' });
  await db.respostas.put({ id: 'r1', questao_id: 'b01_q01' });
  await repo.definirConfig('loja', { dicas: 2, tema: 'aurora' });
  document.documentElement.dataset.temaCeu = 'aurora';
  await repo.definirConfig('calendario_nuvem', { publicado_em: '2027-03-01T00:00:00Z', calendario: {} });
  await zerarProgresso();
  assert.ok(await db.config.get('calendario_nuvem'), 'a liberação publicada pelo painel continua');
  assert.equal(await repo.obterPerfil(), undefined);
  assert.equal(await db.respostas.count(), 0);
  assert.equal((await repo.obterProgresso()).xp_total, 0);
  assert.equal((await db.config.get('loja')), undefined);
  assert.ok(await db.config.get('calendario'), 'calendário continua');
  assert.equal((await db.config.get('migracao_habilidades')).value, true);
  assert.ok((await db.questoes_hab.count()) > 0, 'questões continuam');
  assert.equal(document.documentElement.dataset.temaCeu, undefined);
});

test('novoId: com prefixo, sem repetir, e funciona sem crypto.randomUUID', () => {
  assert.match(novoId('s'), /^s_/);
  assert.notEqual(novoId(), novoId());
  const original = globalThis.crypto.randomUUID;
  globalThis.crypto.randomUUID = undefined;
  try { assert.match(novoId('r'), /^r_[a-z0-9]+-[a-z0-9]+$/); } finally { globalThis.crypto.randomUUID = original; }
});

test('embaralhar devolve os mesmos itens sem mexer na lista original', () => {
  const lista = [1, 2, 3, 4, 5];
  const nova = embaralhar(lista);
  assert.deepEqual([...nova].sort(), lista);
  assert.deepEqual(lista, [1, 2, 3, 4, 5]);
});

const exemplo = { schema_version: '2.1', turma_codigo: '9A 2027!', perfil: { ra: 'K7/Q2' }, exported_at: '2027-03-10T10:00:00-03:00' };

test('nome do arquivo limpa símbolos e leva a data de hoje', () => {
  assert.equal(snap.nomeArquivo(exemplo), '9A2027_K7Q2_2027-03-10.json');
});

test('baixar monta o link do arquivo e clica; sem navegador devolve false', () => {
  const clicados = [];
  globalThis.URL.createObjectURL = () => 'blob:x';
  globalThis.URL.revokeObjectURL = () => {};
  globalThis.document.createElement = () => ({ click() { clicados.push(this.download); }, remove() {} });
  globalThis.document.body = { appendChild() {} };
  assert.equal(snap.baixar(exemplo), true);
  assert.deepEqual(clicados, ['9A2027_K7Q2_2027-03-10.json']);
  globalThis.document.createElement = () => { throw new Error('sem DOM'); };
  assert.equal(snap.baixar(exemplo), false);
});

test('compartilhar: só oferece quando o celular sabe, e manda o arquivo', async () => {
  const nav = {};
  Object.defineProperty(globalThis, 'navigator', { value: nav, configurable: true });
  assert.equal(snap.podeCompartilhar(exemplo), false);
  nav.canShare = () => true;
  assert.equal(snap.podeCompartilhar(exemplo), true);
  nav.canShare = () => { throw new Error('x'); };
  assert.equal(snap.podeCompartilhar(exemplo), false);
  let enviado;
  nav.share = async (d) => { enviado = d; };
  assert.equal(await snap.compartilhar(exemplo), true);
  assert.equal(enviado.files[0].name, '9A2027_K7Q2_2027-03-10.json');
});

test('copiar: usa a área de transferência; se não der, seleciona o texto; sem nada, false', async () => {
  const nav = { clipboard: { texto: '', async writeText(t) { this.texto = t; } } };
  Object.defineProperty(globalThis, 'navigator', { value: nav, configurable: true });
  globalThis.window = { isSecureContext: true };
  assert.equal(await snap.copiarTexto('abc'), true);
  assert.equal(nav.clipboard.texto, 'abc');
  globalThis.window.isSecureContext = false;
  const caixa = { focus() {}, select() {} };
  globalThis.document.execCommand = () => true;
  assert.equal(await snap.copiarTexto('abc', caixa), true);
  assert.equal(await snap.copiarTexto('abc'), false);
});

test('confirmar a exportação grava o registro e o evento', async () => {
  await limpar();
  const log = await snap.confirmarExportacao(exemplo, 'arquivo');
  assert.equal(log.ultima_exportacao, exemplo.exported_at);
  assert.equal(log.total_exportacoes, 1);
  assert.ok((await db.eventos.toArray()).some((e) => e.tipo === 'exportacao' && e.payload.meio === 'arquivo'));
});

test('sem internet ao abrir: segue com o conteúdo do banco; sem nada no banco, avisa o erro', async () => {
  const { carregarConteudo } = await import('../js/db/seed.js');
  const fetchOriginal = globalThis.fetch;
  globalThis.fetch = async () => { throw new Error('sem rede'); };
  try {
    await db.questoes.put({ id: 'b01_q01', bloco_id: 'b01' }); // conteúdo antigo (blocos) já guardado no celular
    assert.deepEqual(await carregarConteudo('1.0.0'), { atualizado: false });
    await db.questoes.clear();
    await assert.rejects(carregarConteudo('1.0.0'), /sem rede/);
  } finally {
    globalThis.fetch = fetchOriginal;
  }
});
