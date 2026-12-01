// Confere que o painel é instalável (manifesto, ícones, service worker) e abre sem internet.
// Rodar: cd painel-professor-9ano && node tests/e2e-instalavel.mjs   (sobe o próprio servidor na porta 8085)
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = join(fileURLToPath(import.meta.url), '..', '..', '..');
let falhas = 0;
const confere = (nome, ok, extra = '') => { console.log(`${ok ? 'OK    ' : 'FALHA '} ${nome}${ok ? '' : ` ${extra}`}`); if (!ok) falhas++; };

const servidor = spawn('python3', ['-m', 'http.server', '8085'], { cwd: raiz, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1000));
const URL = 'http://localhost:8085/painel-professor-9ano/';
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 1280, height: 900 } });
  const page = await ctx.newPage();
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  await page.goto(URL + 'index.html');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.waitForTimeout(1500);

  const href = await page.getAttribute('link[rel=manifest]', 'href');
  confere('index.html aponta para o manifesto', href === 'manifest.webmanifest');
  const m = await (await ctx.request.get(URL + 'manifest.webmanifest')).json();
  confere('manifesto: nome, início, escopo e modo standalone', m.name && m.short_name && m.start_url && m.scope === './' && m.display === 'standalone');
  const tamanhos = m.icons.map((i) => i.sizes);
  confere('manifesto: ícones de 192 e 512 e um maskable', tamanhos.includes('192x192') && tamanhos.includes('512x512') && m.icons.some((i) => i.purpose === 'maskable'));
  for (const i of m.icons) confere(`ícone ${i.src} responde`, (await ctx.request.get(URL + i.src)).ok());

  const cdp = await ctx.newCDPSession(page);
  const { installabilityErrors } = await cdp.send('Page.getInstallabilityErrors');
  confere('o Chrome não aponta erro de instalação', installabilityErrors.length === 0, JSON.stringify(installabilityErrors));

  const sw = await page.evaluate(() => navigator.serviceWorker.getRegistrations().then((r) => r.length));
  confere('service worker registrado', sw === 1);
  const cacheados = await page.evaluate(async () => {
    const nomes = await caches.keys();
    const cache = await caches.open(nomes[0]);
    return (await cache.keys()).map((r) => new URL(r.url).pathname.split('/painel-professor-9ano/')[1] || './');
  });
  confere('cache guarda as bibliotecas de PDF, os ícones e os documentos', ['vendor/jspdf.umd.min.js', 'vendor/jspdf.plugin.autotable.min.js', 'vendor/dexie.min.js', 'icons/icone-512.png', 'documentos/termo-lgpd.pdf', 'documentos/avaliacao-diagnostica-versao-a-pre.pdf'].every((a) => cacheados.includes(a)), cacheados.join(','));

  await ctx.setOffline(true);
  await page.reload();
  await page.waitForTimeout(1200);
  confere('abre sem internet', (await page.title()).includes('Painel do Professor') && (await page.locator('.topo__titulo').count()) === 1);
  await page.evaluate(() => { location.hash = '#/config'; });
  await page.waitForTimeout(600);
  confere('aba Configurações abre sem internet', (await page.locator('#conteudo').innerText()).includes('Código da turma') || (await page.locator('#conteudo').innerText()).length > 50);
  confere('sem erros de JavaScript', erros.length === 0, erros.slice(0, 2).join(' | '));
} finally {
  await browser.close();
  servidor.kill();
}
console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.');
process.exit(falhas ? 1 : 0);
