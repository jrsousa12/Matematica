// Confere que um celular com uma versão antiga instalada passa para a nova já na primeira abertura.
// Simula o GitHub Pages (manda guardar os arquivos por 10 min) e uma versão antiga cujo código não sabe se recarregar.
// Rodar: cd revisao-setimo-ano && node tests/e2e-atualizacao.mjs   (sobe o próprio servidor na porta 8099)
import { createRequire } from 'node:module';
import { createServer } from 'node:http';
import { cpSync, mkdtempSync, readFileSync, rmSync, writeFileSync, readFile } from 'node:fs';
import { tmpdir } from 'node:os';
import { join, extname } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const app = join(fileURLToPath(import.meta.url), '..', '..');
const ARQ = ['index.html', 'manifest.webmanifest', 'sw.js', 'css', 'js', 'icons', 'vendor'];
const pasta = mkdtempSync(join(tmpdir(), 'revisao7-'));
const site = join(pasta, 'revisao-setimo-ano');
const ANTIGO = 'https://exemplo.invalid/versao-antiga';
const novo = readFileSync(join(app, 'js/ui/tela-inicio.js'), 'utf8').match(/ENDERECO = '([^']*)'/)[1];

function publicar(antiga) {
  rmSync(site, { recursive: true, force: true });
  ARQ.forEach((a) => cpSync(join(app, a), join(site, a), { recursive: true }));
  if (!antiga) return;
  const trocar = (arq, de, para) => writeFileSync(join(site, arq), readFileSync(join(site, arq), 'utf8').replace(de, para));
  trocar('js/ui/tela-inicio.js', /ENDERECO = '[^']*'/, `ENDERECO = '${ANTIGO}'`);
  trocar('sw.js', /const VERSAO = '[^']*'/, "const VERSAO = 'versao-antiga'");
  trocar('js/app.js', /\/\/ Chegou versão nova[\s\S]*?\n {2}\}\);\n/, ''); // a versão antiga não se recarregava sozinha
}

const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.webmanifest': 'application/manifest+json', '.png': 'image/png', '.svg': 'image/svg+xml' };
const servidor = createServer((req, res) => {
  let f = join(pasta, decodeURIComponent(req.url.split('?')[0]));
  if (f.endsWith('/')) f += 'index.html';
  readFile(f, (e, dados) => {
    if (e) { res.writeHead(404); return res.end(); }
    res.writeHead(200, { 'Content-Type': TIPOS[extname(f)] || 'application/octet-stream', 'Cache-Control': 'max-age=600' });
    res.end(dados);
  });
}).listen(8099);

let falhas = 0;
const confere = (nome, ok, extra = '') => { console.log(`${ok ? 'OK    ' : 'FALHA '} ${nome}${ok ? '' : ` ${extra}`}`); if (!ok) falhas++; };
const browser = await chromium.launch();
try {
  const page = await (await browser.newContext()).newPage();
  const URL = 'http://localhost:8099/revisao-setimo-ano/';
  const qr = () => page.evaluate(() => document.querySelector('.qr__link')?.textContent ?? '').catch(() => '');
  publicar(true);
  await page.goto(URL);
  await page.evaluate(() => navigator.serviceWorker.ready);
  await page.reload();
  await page.waitForSelector('.qr__link');
  confere('versão antiga instalada', (await qr()) === ANTIGO, await qr());
  publicar(false);
  await page.goto(URL);
  let visto = '';
  for (let i = 0; i < 20 && visto !== novo; i++) { await page.waitForTimeout(500); visto = await qr(); }
  confere('primeira abertura depois da atualização já mostra o QR novo (até 10 s)', visto === novo, visto);
} catch (e) {
  confere('teste rodou até o fim', false, e.message);
} finally {
  await browser.close();
  servidor.close();
  rmSync(pasta, { recursive: true, force: true });
}
console.log(falhas ? `${falhas} falha(s)` : 'Tudo certo: a versão nova substitui a antiga sozinha.');
process.exit(falhas ? 1 : 0);
