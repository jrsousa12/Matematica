// Ponta a ponta do botão "Anterior" (F3.2): só leitura na missão, ausente na primeira questão e nas provas.
// Uso: servidor na porta 8080 e  node tests/e2e-anterior.mjs
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-02-15', { viewport: { width: 360, height: 740 } });
const { page } = P;
await P.abrir(); await P.cadastrar('Aluno Anterior');
await page.click('[data-acao=missao]');
await page.waitForSelector('#comecar'); await page.click('#comecar');
await page.waitForSelector('[data-formato]');
ok(await page.locator('#ver-anterior').count() === 0, 'na 1ª questão não há botão Anterior');

await P.responder(false); await page.click('#proxima'); // erra a 1ª
await page.waitForSelector('#ver-anterior');
const antes = (await P.ler('respostas')).length;
await page.click('#ver-anterior'); await page.waitForSelector('.rever');
ok(await page.locator('.rever').count() === 1, 'abre o painel de leitura');
ok((await page.textContent('.rever')).includes('A certa é:'), 'mostra a resposta certa da questão errada');
ok(await page.locator('.rever #rever-antes[disabled]').count() === 1, 'na 1ª questão o Anterior do painel fica desligado');
ok(await page.locator('.card--questao').isHidden(), 'a questão atual fica escondida');
await page.click('#rever-voltar');
ok(await page.locator('.rever').count() === 0 && await page.locator('.card--questao').isVisible(), 'voltar mostra a questão atual');
ok((await P.ler('respostas')).length === antes, 'ler não grava resposta');
await P.responder(true);
ok(await page.locator('#ver-anterior').isHidden(), 'depois de responder, o botão some');

// provas: nunca aparece
await page.click('#proxima'); await P.responderSessao();
await P.abrir('#/home');
ok(P.erros.length === 0, 'sem erros no console: ' + P.erros.join(' | '));
await P.ctx.close(); await browser.close();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
