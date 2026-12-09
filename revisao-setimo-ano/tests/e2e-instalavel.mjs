// Confere que a Revisão 7º ano é instalável (manifesto, ícones, service worker) e abre sem internet.
// Rodar: cd revisao-setimo-ano && node tests/e2e-instalavel.mjs   (sobe o próprio servidor na porta 8086)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = join(fileURLToPath(import.meta.url), '..', '..', '..');
let falhas = 0;
const confere = (nome, ok, extra = '') => { console.log(`${ok ? 'OK    ' : 'FALHA '} ${nome}${ok ? '' : ` ${extra}`}`); if (!ok) falhas++; };

const servidor = spawn('python3', ['-m', 'http.server', '8086'], { cwd: raiz, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1000));
const URL = 'http://localhost:8086/revisao-setimo-ano/';
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 } });
  const page = await ctx.newPage();
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  await page.goto(URL + 'index.html');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForTimeout(1500);

  const manifesto = await (await page.request.get(URL + 'manifest.webmanifest')).json();
  confere('manifesto: nome, início e modo app', Boolean(manifesto.name && manifesto.short_name && manifesto.start_url && manifesto.display === 'standalone'));
  const tamanhos = manifesto.icons.map((i) => `${i.sizes}:${i.purpose}`);
  confere('manifesto: ícones 192, 512 e maskable', ['192x192:any', '512x512:any', '512x512:maskable'].every((t) => tamanhos.includes(t)), tamanhos.join(' '));
  for (const icone of manifesto.icons) {
    const r = await page.request.get(URL + icone.src);
    confere(`ícone ${icone.src} abre`, r.ok() && r.headers()['content-type'].includes('png'));
  }
  const ativo = await page.evaluate(async () => Boolean((await navigator.serviceWorker.getRegistration())?.active));
  confere('service worker ativo', ativo);

  await page.reload();
  await page.waitForTimeout(800);
  await ctx.setOffline(true);
  await page.reload();
  await page.waitForSelector('.temas-chips li', { timeout: 5000 });
  confere('sem internet: tela inicial com os temas', true);
  await page.goto(URL + 'index.html#atividades-juros');
  await page.waitForSelector('[data-acao="responder"]', { timeout: 5000 });
  confere('sem internet: atividade abre', true);
  await page.goto(URL + 'index.html#jogos-memoria');
  confere('sem internet: jogo da memória abre', (await page.locator('.carta').count()) === 12);
  confere('sem erros na página', erros.length === 0, erros.join(' | '));
} catch (e) {
  confere('teste rodou até o fim', false, e.message);
} finally {
  await browser.close();
  servidor.kill();
}
console.log(falhas ? `${falhas} falha(s)` : 'Tudo certo: instalável e funciona sem internet.');
process.exit(falhas ? 1 : 0);
