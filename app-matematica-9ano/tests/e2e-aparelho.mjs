// Ponta a ponta da Etapa 1 das funcionalidades: F1.1 Instalar o app, F1.2 tema claro/escuro/automático e F1.3 tela cheia.
// Uso: servidor na porta 8080 e  node tests/e2e-aparelho.mjs [--fotos]  (fotos em ferramentas/saida/fotos-aparelho/)
import { mkdirSync } from 'node:fs';
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const FOTOS = process.argv.includes('--fotos') ? new URL('../../ferramentas/saida/fotos-aparelho/', import.meta.url).pathname : null;
if (FOTOS) mkdirSync(FOTOS, { recursive: true });
const { ok, estado } = conferidor();
const browser = await chromium.launch();
// O celular está no escuro: "Automático" fica escuro, "Claro" força o claro.
const P = await novaPessoa(browser, '2027-02-15', { viewport: { width: 360, height: 740 }, colorScheme: 'dark',
  deviceScaleFactor: FOTOS ? 2 : 1 });
const { page } = P;
const foto = async (nome) => { if (FOTOS) await page.screenshot({ path: FOTOS + nome + '.png', fullPage: true }); };
await P.abrir(); await P.cadastrar('Aluno Aparelho');

// F1.1 na tela inicial: story "Instale o app" (primeiro da fileira)
await P.abrir('#/inicio');
await page.waitForSelector('.trilha-topo');
ok(await page.locator('.stories [data-story]').first().getAttribute('data-story') === 'instalar', 'a tela inicial mostra o story "Instale o app" em primeiro');
await foto('inicio-instalar');
await page.click('[data-story="instalar"]'); await page.click('.sv__depois');
ok(await page.locator('[data-story="instalar"]').count() === 0, '"Agora não" tira o story');
await P.abrir('#/inicio'); await page.waitForSelector('.trilha-topo');
ok(await page.locator('[data-story="instalar"]').count() === 0, 'o story não volta ao reabrir (7 dias)');

// Configurações
await P.abrir('#/configuracoes');
await page.waitForSelector('[data-tema]');
ok(await page.locator('[data-instalar]').count() === 1, 'Configurações tem o cartão "Instalar o app"');
ok(await page.locator('[data-tela-cheia]').count() === 1, 'Configurações tem o botão de tela cheia');
const media = () => page.$eval('link[href="css/tokens-escuro.css"]', (l) => l.media);
const fundo = () => page.evaluate(() => getComputedStyle(document.documentElement).getPropertyValue('--cor-superficie').trim());
ok(await page.getAttribute('[data-tema="auto"]', 'aria-pressed') === 'true', 'o tema começa em Automático');
const escuroAuto = await fundo();
await page.click('[data-tema="claro"]');
ok(await media() === 'not all' && await fundo() !== escuroAuto, 'Claro tira o escuro mesmo com o celular no escuro');
await foto('configuracoes-claro');
await page.click('[data-tema="escuro"]');
ok(await media() === 'all' && await fundo() === escuroAuto, 'Escuro liga as cores escuras');
await P.abrir('#/configuracoes'); await page.waitForSelector('[data-tema]');
ok(await page.getAttribute('[data-tema="escuro"]', 'aria-pressed') === 'true' && await media() === 'all',
  'a escolha do tema continua depois de reabrir o app');
await foto('configuracoes-escuro');
await page.click('[data-tema="auto"]');
ok(await media() === '(prefers-color-scheme: dark)', 'Automático volta a seguir o celular');

await page.click('[data-tela-cheia]');
await page.waitForTimeout(300);
const emCheia = await page.evaluate(() => Boolean(document.fullscreenElement));
ok(!emCheia || await page.textContent('[data-tela-cheia]') === 'Sair da tela cheia', 'o botão de tela cheia troca o texto');
ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'sem rolagem para o lado');
ok(P.erros.length === 0, 'sem erros no console: ' + P.erros.join(' | '));

await P.ctx.close(); await browser.close();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
