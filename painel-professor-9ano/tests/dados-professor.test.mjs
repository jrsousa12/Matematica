// Dados do professor (Testes, etapa T3c): backup e restauração do painel, apagar dados dos alunos, PIN do aparelho
// e os links entre app e painel (tarefa do professor -> app; relatório do aluno -> painel), conferidos nos dois lados.
import test from 'node:test';
import assert from 'node:assert/strict';
import { instalarBancoFalso } from '../../app-matematica-9ano/tests/auxiliar-banco-falso.mjs';

instalarBancoFalso();
const guardado = new Map();
globalThis.localStorage = {
  getItem: (k) => (guardado.has(k) ? guardado.get(k) : null),
  setItem: (k, v) => guardado.set(k, String(v)),
  removeItem: (k) => guardado.delete(k),
};
const { db } = await import('../js/db/schema.js');
const backup = await import('../js/db/backup.js');
const pin = await import('../js/util/pin.js');
const painelLink = await import('../js/util/tarefas-link.js');
const appLink = await import('../../app-matematica-9ano/js/motor/tarefas-link.js');

async function turmaDeExemplo() {
  for (const t of Object.values(db.tabelas)) await t.clear();
  await db.config.put({ key: 'turma', value: '9A-2027' });
  await db.simulados.put({ codigo: 'S-AAAA-BBBB', titulo: 'Prova 1' });
  await db.alunos.put({ ra: '900001', nome: 'Ana' });
  await db.respostas.put({ id: 'r1', ra: '900001', correta: true });
}

test('backup leva todas as tabelas e volta igual (tudo ou nada)', async () => {
  await turmaDeExemplo();
  const b = await backup.gerarBackup('2027-03-10T10:00:00Z');
  assert.equal(b.backup_version, backup.VERSAO_BACKUP);
  assert.deepEqual(backup.validarBackup(b), []);
  await db.alunos.put({ ra: '900002', nome: 'Bruno' });
  await db.respostas.clear();
  await backup.restaurarBackup(JSON.parse(JSON.stringify(b)));
  assert.deepEqual((await db.alunos.toArray()).map((a) => a.ra), ['900001']);
  assert.equal(await db.respostas.count(), 1);
  assert.equal((await db.simulados.toArray())[0].codigo, 'S-AAAA-BBBB');
});

test('backup de antes da aba Turma ainda serve; apagar os dados leva também a lista e o que veio da nuvem', async () => {
  await turmaDeExemplo();
  await db.chamada.put({ numero: 7, nome: 'Ana', termo: true });
  await db.config.put({ key: 'nuvem_turma', value: { vinculos: [] } });
  const b = await backup.gerarBackup();
  assert.equal(b.tabelas.chamada[0].nome, 'Ana');
  assert.ok(backup.validarBackup({ ...b, tabelas: { ...b.tabelas, chamada: 'x' } })[0].includes('chamada'));
  for (const t of ['chamada', 'nuvem_alunos', 'nuvem_dias']) delete b.tabelas[t];
  assert.deepEqual(backup.validarBackup(b), []);
  await backup.restaurarBackup(b);
  assert.equal(await db.chamada.count(), 0);
  await db.chamada.put({ numero: 7, nome: 'Ana', termo: true });
  await backup.resetarDados();
  assert.deepEqual([await db.chamada.count(), await db.config.get('nuvem_turma')], [0, undefined]);
});

test('backup inválido é recusado e não mexe no banco', async () => {
  await turmaDeExemplo();
  assert.match(backup.validarBackup(null)[0], /não é um backup/);
  assert.match(backup.validarBackup({ tipo: 'outro' })[0], /não é um backup/);
  const b = await backup.gerarBackup();
  assert.match(backup.validarBackup({ ...b, backup_version: 1 })[0], /painel antigo/);
  assert.match(backup.validarBackup({ ...b, backup_version: 99 })[0], /não suportada/);
  const semAlunos = { ...b, tabelas: { ...b.tabelas } };
  delete semAlunos.tabelas.alunos;
  assert.match(backup.validarBackup(semAlunos)[0], /"alunos"/);
  await assert.rejects(backup.restaurarBackup(semAlunos), /"alunos"/);
  assert.equal(await db.alunos.count(), 1, 'o banco ficou como estava');
});

test('apagar dados dos alunos guarda a configuração e os simulados', async () => {
  await turmaDeExemplo();
  await backup.resetarDados();
  assert.equal(await db.alunos.count(), 0);
  assert.equal(await db.respostas.count(), 0);
  assert.ok(await db.config.get('turma'));
  assert.equal(await db.simulados.count(), 1);
});

test('nome e download do backup', () => {
  assert.equal(backup.nomeBackup('9A-2027', '2027-03-10'), 'backup-painel_9A-2027_2027-03-10.json');
  const baixados = [];
  globalThis.URL.createObjectURL = () => 'blob:x';
  globalThis.URL.revokeObjectURL = () => {};
  globalThis.document = { createElement: () => ({ click() { baixados.push(this.download); }, remove() {} }), body: { append() {} } };
  backup.baixarBackup({}, 'b.json');
  assert.deepEqual(baixados, ['b.json']);
});

test('PIN: guarda só o resumo (hash), confere, recusa formato errado e pode ser tirado', async () => {
  guardado.clear();
  assert.equal(pin.temPin(), false);
  assert.equal(await pin.verificarPin('0000'), true, 'sem PIN definido, abre');
  await assert.rejects(pin.definirPin('12'), /4 a 8 números/);
  await assert.rejects(pin.definirPin('abcd'), /4 a 8 números/);
  await pin.definirPin(' 4321 ');
  assert.equal(pin.temPin(), true);
  assert.equal(guardado.get('painel_pin_hash').length, 64);
  assert.ok(![...guardado.values()].includes('4321'), 'o PIN em si nunca é guardado');
  assert.equal(await pin.verificarPin('4321'), true);
  assert.equal(await pin.verificarPin('1234'), false);
  pin.removerPin();
  assert.equal(pin.temPin(), false);
  await pin.pedirPinSeNecessario();
});

test('tarefa por link: o que o painel gera, o app lê igual', () => {
  globalThis.location = { href: 'https://escola.exemplo/Matematica/painel-professor-9ano/#/tarefas' };
  const link = painelLink.gerarLinkTarefa({ titulo: 'Revisar potências', habilidades: '9N1.6', meta: '8', recado: 'Até sexta' });
  assert.ok(link.startsWith('https://escola.exemplo/Matematica/app-matematica-9ano/#/?t='));
  const t = appLink.extrairTarefaDaUrl(link);
  assert.equal(t.titulo, 'Revisar potências');
  assert.deepEqual(t.habilidades, ['9N1.6']);
  assert.equal(t.meta, 8);
  assert.equal(t.recado, 'Até sexta');
  assert.equal(appLink.extrairTarefaDaUrl('https://x/#/?t=@@@'), null, 'link estragado não quebra o app');
  assert.equal(appLink.extrairTarefaDaUrl('https://x/#/home'), null);
});

test('relatório por link: o que o app gera, o painel lê igual (com acento)', () => {
  globalThis.location = { href: 'https://escola.exemplo/Matematica/app-matematica-9ano/#/perfil' };
  const link = appLink.gerarLinkRelatorio({ nome: 'João Conceição', turma: '9A', xp: 340, questoes: 40, acertos: 31, streak: 4, dia: '2027-03-10' });
  assert.ok(link.startsWith('https://escola.exemplo/Matematica/painel-professor-9ano/#/?r='));
  const r = painelLink.decodificarRelatorio(link);
  assert.equal(r.nome, 'João Conceição');
  assert.equal(r.acertos, 31);
  assert.equal(painelLink.decodificarRelatorio(link.split('r=')[1]).xp, 340, 'aceita só o código colado');
  assert.equal(painelLink.decodificarRelatorio(''), null);
  assert.throws(() => painelLink.decodificarRelatorio('#r=e30'), /inválido/);
});

test('resumo da semana conta só os últimos 7 dias e deixa a diagnóstica de fora', () => {
  const sessoes = [{ data: '2027-03-10' }, { data: '2027-03-08' }, { data: '2027-02-01' }];
  const respostas = [
    { respondida_em: '2027-03-10T10:00', correta: true },
    { respondida_em: '2027-03-09T10:00', correta: false },
    { respondida_em: '2027-03-04T10:00', correta: true },
    { respondida_em: '2027-03-02T10:00', correta: true },
    { respondida_em: '2027-03-10T11:00', correta: false, origem: 'diagnostica' },
  ];
  assert.deepEqual(appLink.resumoSemana(sessoes, respostas, '2027-03-10'), { dias: 2, questoes: 3, pct: 67 });
  assert.deepEqual(appLink.resumoSemana([], [], '2027-03-10'), { dias: 0, questoes: 0, pct: null });
});

test('janela do PIN: senha errada avisa; a certa (Enter) fecha e libera o painel', async () => {
  guardado.clear();
  await pin.definirPin('2468');
  const els = {};
  const el = (id) => (els[id] ??= { value: '', textContent: '', focus() {}, ao: {}, addEventListener(t, f) { this.ao[t] = f; } });
  let fechou = false;
  globalThis.document = {
    createElement: () => ({ className: '', innerHTML: '', querySelector: (sel) => el(sel.slice(1)), remove() { fechou = true; } }),
    body: { appendChild() {} },
  };
  const liberado = pin.pedirPinSeNecessario();
  el('pin-entrada').value = '1111';
  await el('pin-entrar').ao.click();
  assert.equal(el('pin-erro').textContent, 'PIN incorreto.');
  assert.equal(fechou, false);
  el('pin-entrada').value = '2468';
  await el('pin-entrada').ao.keydown({ key: 'Enter' });
  await liberado;
  assert.equal(fechou, true);
});
