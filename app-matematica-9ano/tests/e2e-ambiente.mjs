// Ponta a ponta do app tester (/teste/): no mesmo navegador, o principal e o tester não se misturam (aluno,
// visual escolhido, banco e caches), o tester mostra a faixa "Versão de TESTE" e o painel não apaga o cache do app.
// Sobe o próprio servidor (porta 8093) numa pasta temporária com os dois endereços apontando para este código.
// Uso: node tests/e2e-ambiente.mjs
import { mkdtempSync, symlinkSync, mkdirSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { spawn } from 'node:child_process';

const RAIZ = new URL('../../', import.meta.url).pathname;
const pasta = mkdtempSync(join(tmpdir(), 'mat9-ambiente-'));
mkdirSync(join(pasta, 'teste'));
for (const d of ['app-matematica-9ano', 'painel-professor-9ano']) {
  symlinkSync(join(RAIZ, d), join(pasta, d));
  symlinkSync(join(RAIZ, d), join(pasta, 'teste', d));
}
const servidor = spawn('python3', ['-m', 'http.server', '8093'], { cwd: pasta, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 800));
const BASE = 'http://localhost:8093/';
process.env.APP_URL = `${BASE}app-matematica-9ano/`;
const { chromium, conferidor, novaPessoa } = await import('./auxiliar-e2e.mjs');
const { ok, estado } = conferidor();
const browser = await chromium.launch();
try {
  const P = await novaPessoa(browser, '2027-02-15', { viewport: { width: 360, height: 740 } });
  const { page } = P;
  const ir = async (url) => { await page.goto(url); await page.waitForTimeout(1200); };
  const visual = () => page.evaluate(() => document.documentElement.dataset.visual);
  const guardado = (k) => page.evaluate((c) => localStorage.getItem(c), k);
  // Principal: cadastra. Repaginação P1e: só a Constelação; quem tinha o Caderno passa para ela com um aviso único.
  await P.abrir(); await P.cadastrar('Aluno Principal');
  ok(await page.locator('.faixa-teste').count() === 0, 'principal: sem faixa de teste');
  ok(await page.locator('[data-aviso-visuais], [data-aviso-passagem]').count() === 0, 'principal: aluno novo não vê aviso de visual');
  await page.evaluate(() => localStorage.setItem('mat9_visual', 'caderno')); // escolha feita antes da P1e
  await P.abrir('#/home');
  ok(await visual() === 'ceu', 'principal: quem tinha o Caderno abre na Constelação');
  ok(await page.locator('[data-aviso-passagem]').count() === 1 && await page.locator('[data-aviso-visuais]').count() === 0,
    'principal: aviso "O app ganhou um visual novo" (e nada de "Novos visuais")');
  ok(/progresso, suas moedas e suas medalhas continuam iguais/.test(await page.textContent('[data-aviso-passagem]')), 'principal: o aviso diz que nada se perde');
  await page.click('[data-aviso-passagem-ok]');
  ok(await page.locator('[data-aviso-passagem]').count() === 0, 'principal: "Entendi" tira o aviso');
  await P.abrir('#/home');
  ok(await page.locator('[data-aviso-passagem]').count() === 0, 'principal: o aviso aparece uma vez só');
  ok(await guardado('mat9_visual') === 'caderno', 'principal: a escolha antiga fica guardada, sem uso');
  await P.abrir('#/configuracoes');
  ok(await page.getByText('Visual do app').count() === 0, 'principal: Configurações sem "Visual do app"');
  await P.abrir('#/visual');
  ok(page.url().endsWith('#/configuracoes') && await visual() === 'ceu', 'principal: #/visual leva a Configurações');
  // Tester: começa vazio, com faixa e título marcados, e no visual padrão
  await ir(`${BASE}teste/app-matematica-9ano/index.html`);
  ok(await page.locator('.faixa-teste').isVisible(), 'tester: faixa "Versão de TESTE" visível');
  ok((await page.title()).startsWith('TESTE'), 'tester: "TESTE" no título da aba');
  ok(await page.locator('#nome, #continuar').count() > 0, 'tester: abre no cadastro (não vê o aluno do principal)');
  ok(await page.evaluate(() => document.documentElement.dataset.visual) === 'ceu', 'tester: não herda o visual escolhido no principal');
  await P.cadastrar('Aluno Tester');
  ok(await page.locator('[data-aviso-passagem]').count() === 0 && await page.locator('[data-aviso-visuais]').count() === 1,
    'tester: aviso "Novos visuais" (e não o da passagem)');
  await ir(`${BASE}teste/app-matematica-9ano/index.html#/configuracoes`);
  ok(await page.getByText('Visual do app').count() === 1, 'tester: Configurações com "Visual do app"');
  await page.click('a[href="#/visual"]'); await page.waitForSelector('[data-vis="arquipelago"]');
  await page.click('[data-vis="arquipelago"]');
  ok(await visual() === 'arquipelago', 'tester: Arquipélago escolhido e aplicado');
  ok(await guardado('teste_mat9_visual') === 'arquipelago' && await guardado('mat9_visual') === 'caderno',
    'preferências separadas (mat9_ e teste_mat9_)');
  // De volta ao principal: aluno e visual intactos
  await P.abrir('#/perfil');
  ok((await page.textContent('#conteudo')).includes('Aluno Principal'), 'principal: continua com o próprio aluno');
  ok(await visual() === 'ceu', 'principal: continua na Constelação (o Arquipélago do tester não vaza)');
  const bancos = (await page.evaluate(() => indexedDB.databases())).map((d) => d.name);
  ok(bancos.includes('app_matematica_9ano') && bancos.includes('app_matematica_9ano_teste'), `bancos separados (${bancos.join(', ')})`);
  // Caches: cada um com o seu; abrir o painel não apaga o do app
  await ir(`${BASE}painel-professor-9ano/index.html`); await page.waitForTimeout(1500);
  await ir(`${BASE}teste/painel-professor-9ano/index.html`); await page.waitForTimeout(1500);
  ok(await page.locator('.faixa-teste').isVisible(), 'painel tester: faixa visível');
  const caches = await page.evaluate(() => caches.keys());
  const tem = (re) => caches.some((c) => re.test(c));
  ok(tem(/^mat9-v/) && tem(/^teste-mat9-v/), `caches do app principal e do tester existem (${caches.join(', ')})`);
  ok(tem(/^painel-v/) && tem(/^teste-painel-v/), 'caches do painel principal e do tester existem, e o painel não apagou o do app');
  ok(P.erros.length === 0, `sem erros no console ${P.erros.join(' | ')}`);
  await P.ctx.close();
} finally {
  await browser.close();
  servidor.kill();
  rmSync(pasta, { recursive: true, force: true });
}
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
