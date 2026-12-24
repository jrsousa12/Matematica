// Fase 6, passo 6.1d: modo avião das imagens. Sobe um servidor com uma CÓPIA do app (porta 8093) com imagens de mentira:
// duas do 1º bimestre (liberado) e uma do 2º (não liberado). Confere: o app baixa em silêncio só as do bimestre liberado,
// elas abrem em modo avião, a do bimestre fechado não vem, versão nova do app mantém as imagens, imagem que saiu do
// conteúdo é apagada e o tester guarda num cache com outro nome.
// Uso (na pasta app-matematica-9ano): node tests/e2e-imagens-offline.mjs
import { spawn } from 'node:child_process';
import { cpSync, mkdirSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { chromium } from '../../ferramentas/cobertura/navegador.mjs';

const origem = join(fileURLToPath(import.meta.url), '..', '..');
let falhas = 0;
const ok = (c, m) => { console.log(`${c ? 'OK  ' : 'FALHA'} ${m}`); if (!c) falhas++; };
const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 10 10"><rect width="10" height="10" fill="#fff"/></svg>';

const pasta = mkdtempSync(join(tmpdir(), 'img-offline-'));
const app = join(pasta, 'app'); // o tester roda em /teste/: o mesmo código numa subpasta
cpSync(origem, app, { recursive: true, filter: (c) => !c.includes('node_modules') && !c.includes('/tests') });
cpSync(app, join(pasta, 'teste'), { recursive: true });
const indice = join(app, 'js/data/2027/indice.json');
const lista = JSON.parse(readFileSync(indice, 'utf8'));
const hab1 = lista.habilidades.find((h) => h.bimestre === 1).codigo;
const hab2 = lista.habilidades.find((h) => h.bimestre === 2).codigo;
const imgs1 = [`${hab1}/a1.svg`, `${hab1}/a2.svg`];
const img2 = `${hab2}/b1.svg`;
const gravarIndice = (b1, b2) => {
  lista.bimestres[0].imagens = b1; lista.bimestres[1].imagens = b2;
  for (const base of [app, join(pasta, 'teste')]) writeFileSync(join(base, 'js/data/2027/indice.json'), JSON.stringify(lista));
};
for (const base of [app, join(pasta, 'teste')]) for (const c of [...imgs1, img2]) {
  mkdirSync(join(base, 'imagens/2027', c, '..'), { recursive: true }); writeFileSync(join(base, 'imagens/2027', c), SVG);
}
gravarIndice(imgs1, [img2]);

const servidor = spawn('python3', ['-m', 'http.server', '8093'], { cwd: pasta, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1000));
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ serviceWorkers: 'allow' });
  const page = await ctx.newPage();
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  await page.clock.setFixedTime(new Date('2027-02-15T10:00:00-03:00'));
  const guardadas = (nome) => page.evaluate(async (n) => (await (await caches.open(n)).keys()).map((r) => decodeURIComponent(new URL(r.url).pathname).split('imagens/2027/').pop()).sort(), nome);
  const esperar = async (nome, qtd) => { for (let i = 0; i < 160; i++) { if ((await guardadas(nome)).length >= qtd) return; await page.waitForTimeout(250); } };

  await page.goto('http://localhost:8093/app/index.html');
  await page.evaluate(() => navigator.serviceWorker.ready);
  await esperar('mat9-imagens', 2);
  await page.waitForTimeout(800);
  ok(JSON.stringify(await guardadas('mat9-imagens')) === JSON.stringify(imgs1), 'baixou as imagens do bimestre liberado, em silêncio');
  ok(!(await guardadas('mat9-imagens')).includes(img2), 'não baixou a do bimestre ainda não liberado');

  await ctx.setOffline(true);
  const pedir = (c) => page.evaluate(async (u) => { try { const r = await fetch(u); return r.ok ? await r.text() : 'status ' + r.status; } catch (e) { return 'falhou'; } }, `imagens/2027/${c}`);
  ok((await pedir(imgs1[0])).startsWith('<svg'), 'em modo avião a imagem baixada abre');
  ok((await pedir(img2)) === 'falhou', 'em modo avião a imagem do bimestre fechado não abre');
  await ctx.setOffline(false);

  // Versão nova do app: o cache das imagens fica.
  const sw = join(app, 'sw.js');
  const velha = readFileSync(sw, 'utf8').match(/VERSAO = '([^']+)'/)[1];
  writeFileSync(sw, readFileSync(sw, 'utf8').replace(/VERSAO = '([^']*-v)[^']+'/, "VERSAO = '$19.9.9'"));
  await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
  for (let i = 0; i < 200; i++) { const k = await page.evaluate(() => caches.keys()); // a versão nova só apaga a velha ao assumir
    if (k.includes('mat9-v9.9.9') && !k.includes(velha)) break;
    // o navegador às vezes não percebe a versão nova no primeiro pedido (o app pede de novo a cada abertura)
    if (i % 20 === 19) await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update().catch(() => {}));
    await page.waitForTimeout(500); }
  const chaves = await page.evaluate(() => caches.keys());
  console.log('     caches:', chaves.join(', '));
  ok(chaves.includes('mat9-v9.9.9') && !chaves.includes(velha), 'a versão nova do app assumiu e apagou a versão velha');
  ok(JSON.stringify(await guardadas('mat9-imagens')) === JSON.stringify(imgs1), 'a versão nova do app não apagou as imagens baixadas');

  // Uma imagem sai do conteúdo: a próxima abertura apaga do aparelho.
  gravarIndice([imgs1[0]], [img2]);
  await page.reload();
  for (let i = 0; i < 160 && (await guardadas('mat9-imagens')).length !== 1; i++) await page.waitForTimeout(250); // espera apagar
  ok(JSON.stringify(await guardadas('mat9-imagens')) === JSON.stringify([imgs1[0]]), 'a imagem que saiu do conteúdo é apagada do aparelho');

  // Tester: cache com outro nome, sem misturar com o do app principal.
  const teste = await ctx.newPage();
  await teste.clock.setFixedTime(new Date('2027-02-15T10:00:00-03:00'));
  await teste.goto('http://localhost:8093/teste/index.html');
  await teste.evaluate(() => navigator.serviceWorker.ready);
  for (let i = 0; i < 160; i++) { // espera o tester baixar a sua imagem, não um tempo fixo
    if (await teste.evaluate(async () => (await (await caches.open('teste-mat9-imagens')).keys()).length) >= 1) break;
    await teste.waitForTimeout(250); }
  const nomes = await teste.evaluate(() => caches.keys());
  ok(nomes.includes('teste-mat9-imagens') && (await teste.evaluate(async () => (await (await caches.open('teste-mat9-imagens')).keys()).length)) === 1, 'o tester guarda as imagens em "teste-mat9-imagens"');
  ok(nomes.includes('mat9-imagens') && nomes.includes('teste-mat9-imagens') && (await guardadas('mat9-imagens')).length === 1, 'os dois ambientes têm cache próprio (o principal segue com a sua 1 imagem)');
  ok(erros.length === 0, 'sem erros no console' + (erros[0] ? ': ' + erros[0] : ''));
} finally {
  await browser.close(); servidor.kill(); rmSync(pasta, { recursive: true, force: true });
}
console.log(falhas ? `${falhas} falha(s)` : 'Tudo certo.');
process.exitCode = falhas ? 1 : 0;
