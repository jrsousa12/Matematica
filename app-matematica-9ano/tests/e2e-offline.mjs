// Simula o QA de modo aviao num Android de entrada (tela pequena, CPU lenta).
// Uso: com o servidor ativo (porta 8080), node tests/e2e-offline.mjs
import { chromium, devices } from '../../ferramentas/cobertura/navegador.mjs';
import { marcarNaTela } from './auxiliar-e2e.mjs';
import { criarCodigoSimulado } from '../js/motor/codigo-simulado.js';
const URL = process.env.APP_URL || 'http://localhost:8080/';
let falhas = 0;
const ok = (c, m) => { console.log(`${c ? 'OK  ' : 'FALHA'} ${m}`); if (!c) falhas++; };

const browser = await chromium.launch();
const ctx = await browser.newContext({ ...devices['Galaxy S5'], serviceWorkers: 'allow' });
const page = await ctx.newPage();
await page.addLocatorHandler(page.locator('dialog.curiosa[open]'), (j) => j.locator('.curiosa__x').click()); // curiosidade do dia
const erros = [];
page.on('pageerror', (e) => erros.push(e.message));
await page.clock.setFixedTime(new Date('2027-02-15T10:00:00-03:00')); // dentro do calendário de exemplo
const cdp = await ctx.newCDPSession(page);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });

await page.goto(URL + 'index.html');
await page.evaluate(() => navigator.serviceWorker.ready);
await page.waitForTimeout(2500); // deixa o cache terminar
ok((await page.evaluate(() => navigator.serviceWorker.getRegistrations())).length === 1, 'service worker registrado');

await ctx.setOffline(true);
await page.reload(); await page.waitForSelector('#nome', { state: 'attached', timeout: 15000 }).catch(() => {});
ok((await page.locator('#nome').count()) === 1, 'abre sem internet (tela de cadastro)');
await page.click('#continuar');
await page.fill('#nome', 'Aluno Offline');
await page.check('input[name=aceite]'); await page.click('button[type=submit]'); await page.click('#comecar');
await page.waitForSelector('#tour-proximo');
ok((await page.locator('#tour-proximo').count()) === 1, 'cadastro offline abre o tour');
for (let i = 0; i < 3; i++) await page.click('#tour-proximo');
await page.waitForSelector('.trilha-topo');
ok((await page.locator('[data-acao=missao]').count()) === 1, 'tour termina na tela inicial');

await page.click('[data-acao=missao]'); await page.waitForSelector('#comecar'); await page.click('#comecar'); await page.waitForTimeout(500);
// Espera a tela aparecer (celular lento e máquina ocupada), em vez de um tempo fixo.
const chegou = (sel, quantos = 1) => page.waitForFunction(([q, n]) => document.querySelectorAll(q).length === n, [sel, quantos], { timeout: 15000 }).then(() => true, () => false);
const ler = (loja, chave) => page.evaluate(([l, c]) => new Promise((res) => { const q = indexedDB.open('app_matematica_9ano');
  q.onsuccess = () => { const g = q.result.transaction(l).objectStore(l).get(c); g.onsuccess = () => res(g.result); }; }), [loja, chave]);
const lerSessao = async () => (await ler('config', 'sessao_atual'))?.value;
// A questão é sorteada: pode sair qualquer tipo (ordenar, ligar pares...), não só alternativa ou número
const errar = async () => marcarNaTela(page, await ler('questoes_hab', (await lerSessao()).corrente.questao_id), false);
for (let i = 0; i < 2; i++) {
  await page.waitForSelector('[data-formato] button:enabled'); // espera a questão, não um tempo fixo
  await errar();
  await page.locator('#proxima').click(); await page.waitForTimeout(400);
}
const antes = await lerSessao();
ok(antes && antes.itens && antes.itens.length >= 2, `sessao salva a cada resposta (${antes && antes.itens ? antes.itens.length : 0} itens)`);
await page.reload(); await chegou('[data-formato], [data-acao=continuar]'); // equivale a fechar e reabrir o navegador, ainda offline
const depois = await lerSessao();
ok(depois && depois.itens.length === antes.itens.length, 'sessao continua salva apos recarregar offline');
ok((await page.locator('[data-formato]').count()) === 1 || (await page.locator('.trilha-momento [data-acao=continuar]').count()) === 1,
  'app volta a uma tela utilizavel (questao ou botao de retomar)');
await page.goto(URL + 'index.html#/mapa');
ok(await chegou('a[data-habilidade]', 11), 'mapa do ano abre offline, com o calendário guardado');
await page.goto(URL + 'index.html#/licao/b01');
ok(await chegou('.tela-licao'), 'lição abre offline');
await page.goto(URL + 'index.html#/perfil');
ok(await chegou('#cartao-colecao') && (await page.locator('body').innerText()).length > 50, 'perfil abre offline');

// Simulado com código também funciona sem internet (a prova sai só do conteúdo guardado).
await page.evaluate(() => new Promise((res) => { const q = indexedDB.open('app_matematica_9ano');
  q.onsuccess = () => { const t = q.result.transaction('config', 'readwrite');
    t.objectStore('config').put({ key: 'sessao_atual', value: null }); t.oncomplete = res; }; }));
await page.goto(URL + 'index.html#/praticar/codigo'); await chegou('#campo-codigo');
await page.fill('#campo-codigo', criarCodigoSimulado({ bimestre: 1, mascara: 3, quantidade: 5, semente: 9 }));
await page.click('#form-codigo [type=submit]'); await chegou('[data-formato]');
ok((await page.locator('#titulo-pagina').innerText()) === 'Simulado', 'simulado com código abre offline');
await errar();
await page.waitForTimeout(600);
ok((await page.locator('.feedback').count()) === 0 && (await lerSessao()).itens.length === 1, 'simulado offline grava a resposta sem corrigir na hora');

ok(erros.length === 0, `sem erros de JavaScript (${erros.slice(0, 2).join(' | ')})`);
await browser.close();
console.log(falhas ? `\n${falhas} falha(s)` : '\nTodos os testes passaram');
process.exit(falhas ? 1 : 0);
