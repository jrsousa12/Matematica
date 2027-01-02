// Velocidade da abertura (organização do app, etapa 2), com um servidor igual ao do GitHub Pages (comprimido, ETag, 10 min de validade).
// Confere: na 1ª visita cada arquivo é baixado uma vez só (a página e o service worker dividem o download); desenhos de
// medalhas, jogos, laboratórios e as outras telas ficam fora da abertura; as telas abrem depois, também sem internet;
// com versão nova já no controle, a tela que ainda não tinha sido lida abre recarregando a página (sem misturar versões).
// RODA SOZINHO na bateria (ferramentas/cobertura/medicao.mjs): mede tempo de tela.
// Uso (na pasta app-matematica-9ano): node tests/e2e-abertura-rapida.mjs
import { createServer } from 'node:http';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';
import { extname, join } from 'node:path';
import { gzipSync } from 'node:zlib';
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const raiz = new URL('..', import.meta.url).pathname;
const TIPOS = { '.html': 'text/html', '.js': 'text/javascript', '.css': 'text/css', '.json': 'application/json', '.svg': 'image/svg+xml',
  '.webp': 'image/webp', '.png': 'image/png', '.woff2': 'font/woff2', '.webmanifest': 'application/manifest+json', '.txt': 'text/plain' };

let pedidos = []; // { arquivo, baixou, bytes, sw }
let versao = null; // versão "publicada" no meio do teste
const prontos = new Map();
function preparar(arquivo) {
  const chave = `${arquivo}|${arquivo === 'sw.js' ? versao : ''}`;
  if (!prontos.has(chave)) {
    let corpo = readFileSync(join(raiz, arquivo));
    if (arquivo === 'sw.js' && versao) corpo = Buffer.from(String(corpo).replace(/VERSAO = '([^']*-v)[^']+'/, `VERSAO = '$1${versao}'`));
    prontos.set(chave, { corpo: gzipSync(corpo), etag: `"${createHash('sha1').update(corpo).digest('hex')}"` });
  }
  return prontos.get(chave);
}
const servidor = createServer((req, res) => {
  const arquivo = decodeURIComponent(new URL(req.url, 'http://x').pathname).slice(1) || 'index.html';
  let pronto;
  try { pronto = preparar(arquivo); } catch (e) { res.writeHead(404).end(); return; }
  const igual = req.headers['if-none-match'] === pronto.etag;
  pedidos.push({ arquivo, baixou: !igual, bytes: igual ? 0 : pronto.corpo.length, sw: /\/sw\.js$/.test(req.headers.referer ?? '') });
  res.writeHead(igual ? 304 : 200, { 'Content-Type': TIPOS[extname(arquivo)] ?? 'application/octet-stream', 'Content-Encoding': 'gzip',
    ETag: pronto.etag, 'Cache-Control': 'max-age=600' });
  res.end(igual ? undefined : pronto.corpo);
});
await new Promise((r) => { servidor.listen(8117, r); });
const url = 'http://localhost:8117/';

const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-03-01', { url, serviceWorkers: 'allow', viewport: { width: 360, height: 640 } });
const { page } = P;
const cdp = await page.context().newCDPSession(page);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 4 });
const abrir = async () => {
  const t0 = Date.now();
  await page.goto(url, { waitUntil: 'commit' });
  await page.waitForSelector('#carga', { state: 'detached', timeout: 60000 });
  return Date.now() - t0;
};
const noControle = () => page.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 60000 });
const mb = (lista) => (lista.reduce((s, p) => s + p.bytes, 0) / 1048576).toFixed(2);

const primeira = await abrir();
const daPagina = pedidos.filter((p) => !p.sw);
await noControle();
await page.waitForTimeout(1500);
console.log(`1ª visita: ${primeira} ms; baixou ${mb(pedidos)} MB em ${pedidos.filter((p) => p.baixou).length} arquivos (${pedidos.length} pedidos); a página pediu ${daPagina.length} (${mb(daPagina)} MB)`);
const vezes = new Map();
pedidos.filter((p) => p.baixou).forEach((p) => vezes.set(p.arquivo, (vezes.get(p.arquivo) ?? 0) + 1));
// index.html fica de fora: a página vem pelo endereço "/" e o service worker guarda "index.html" (5 KB, dois endereços).
const repetidos = [...vezes].filter(([a, n]) => n > 1 && a !== 'index.html').map(([a]) => a);
ok(repetidos.length === 0 && vezes.size > 500, `cada arquivo baixado uma vez só (repetidos: ${repetidos.length} ${repetidos.slice(0, 3).join(', ')})`);
const PESADOS = /js\/ui\/(medalhas|colecao|labs|miniaturas|jogo|perfil|loja|resultado|olimpiada|contas|brasao)/;
const cedo = daPagina.filter((p) => PESADOS.test(p.arquivo)).map((p) => p.arquivo);
ok(cedo.length === 0, `desenhos pesados e outras telas fora da abertura (${cedo.length} ${cedo.slice(0, 3).join(', ')})`);

await P.cadastrar('Aluno Abertura');
const seguintes = [];
for (let i = 0; i < 3; i++) seguintes.push(await abrir());
console.log(`aberturas seguintes: ${seguintes.join(', ')} ms`);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 1 });

// As telas que ficaram para depois abrem, e sem internet também.
// Antes, espera as imagens que o app baixa aos poucos em segundo plano: nenhum pedido novo por 1 s.
for (let n = -1; n !== pedidos.length;) { n = pedidos.length; await page.waitForTimeout(1000); }
await page.context().setOffline(true);
for (const [rota, sel] of [['perfil', '#cartao-colecao svg'], ['colecao/conquistas', '#sec-conquistas svg'], ['jogos', 'svg'], ['loja', '.card']]) {
  await page.evaluate((r) => { location.hash = `#/${r}`; }, rota);
  ok(await page.waitForSelector(`#conteudo ${sel}`, { state: 'attached', timeout: 15000 }).then(() => true, () => false), `${rota} abre sem internet`);
}
await page.context().setOffline(false);

// Versão nova assume com o app aberto.
await abrir();
await page.evaluate(() => { window.mesmaPagina = true; });
versao = '9.9.9';
await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
await page.waitForSelector('#faixa-versao', { timeout: 60000 });
await page.evaluate(() => { location.hash = '#/album'; });
await page.waitForFunction(() => !window.mesmaPagina && document.getElementById('titulo-pagina')?.textContent === 'Álbum de figurinhas', null, { timeout: 20000 })
  .then(() => ok(true, 'com versão nova, tela ainda não lida abre com a página recarregada'), () => ok(false, 'com versão nova, a tela abriu misturando versões'));
await page.waitForSelector('#carga', { state: 'detached' });
await page.evaluate(() => { window.mesmaPagina = true; location.hash = '#/home'; });
await page.waitForSelector('.trilha-topo');
ok(await page.evaluate(() => window.mesmaPagina === true), 'já na versão nova, trocar de tela não recarrega');
ok(P.erros.length === 0, `sem erros no console (${P.erros.slice(0, 2).join(' | ')})`);

await browser.close();
servidor.close();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
