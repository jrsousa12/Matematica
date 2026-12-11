// Aviso de versão nova, no app do aluno e no painel (Playwright). Sobe os próprios servidores com uma CÓPIA
// das duas pastas, troca a VERSAO do sw.js da cópia no meio do teste e confere: faixa "Versão nova pronta"
// com "Atualizar", o botão recarrega e aparece "atualizado para a versão X".
// Uso (na pasta app-matematica-9ano): node tests/e2e-versao.mjs
import { createRequire } from 'node:module';
import { spawn } from 'node:child_process';
import { cpSync, mkdtempSync, readFileSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';

const { chromium } = createRequire(import.meta.url)('playwright');
const raiz = join(fileURLToPath(import.meta.url), '..', '..', '..');
let falhas = 0;
const ok = (c, m) => { console.log(`${c ? 'OK  ' : 'FALHA'} ${m}`); if (!c) falhas++; };

const ALVOS = [
  { nome: 'app', pasta: 'app-matematica-9ano', porta: 8091, chave: 'mat9_versao_vista', aviso: '.aviso-toast', texto: 'App atualizado para a versão 9.9.9' },
  { nome: 'painel', pasta: 'painel-professor-9ano', porta: 8092, chave: 'painel_versao_vista', aviso: '#faixa-versao', texto: 'Painel atualizado para a versão 9.9.9' }
];

// Notificação de versão nova (item de Configurações, js/ui/notificacao-versao.js): com o app na frente só a
// faixa; com o app em segundo plano, o celular mostra a notificação.
async function conferirNotificacao(page, ctx, sw) {
  const publicar = async (v) => {
    writeFileSync(sw, readFileSync(sw, 'utf8').replace(/VERSAO = '([^']*-v)[^']+'/, `VERSAO = '$1${v}'`));
    await page.evaluate(async () => (await navigator.serviceWorker.getRegistration()).update());
    // Espera a versão nova assumir: só o cache dela sobra (o service worker apaga o da versão anterior).
    for (let i = 0; i < 60; i++) {
      const k = await page.evaluate(() => caches.keys());
      if (k.includes(`mat9-v${v}`) && k.filter((c) => c.startsWith('mat9-v')).length === 1) break;
      await page.waitForTimeout(500);
    }
  };
  const notificacoes = () => page.evaluate(async () => (await (await navigator.serviceWorker.ready).getNotifications()).map((n) => n.body));
  await page.evaluate(async () => (await caches.open('mat9-avisos')).put('notificar', new Response('sim')));
  await publicar('9.9.10');
  ok((await notificacoes()).length === 0 && /9\.9\.10/.test(await page.textContent('#faixa-versao')), 'app: com o app na frente, só a faixa (sem notificação)');
  const outra = await ctx.newPage();
  await outra.goto('about:blank');
  await outra.bringToFront();
  await page.waitForTimeout(1500); // o navegador percebe que o app foi para segundo plano
  await publicar('9.9.11');
  await page.waitForTimeout(1000);
  const lista = await notificacoes();
  ok(lista.some((b) => /Versão nova \(9\.9\.11\) pronta/.test(b)), `app: em segundo plano, notificação "Versão nova (9.9.11) pronta" ${lista.join(' | ')}`);
  await outra.close();
}

const temp = mkdtempSync(join(tmpdir(), 'versao-'));
const servidores = [];
const browser = await chromium.launch({ channel: 'chromium' }); // modo completo: o simples não mostra notificação
try {
  for (const alvo of ALVOS) {
    const copia = join(temp, alvo.pasta);
    cpSync(join(raiz, alvo.pasta), copia, { recursive: true, filter: (f) => !f.includes('node_modules') && !f.includes('/tests') });
    servidores.push(spawn('python3', ['-m', 'http.server', String(alvo.porta)], { cwd: copia, stdio: 'ignore' }));
    await new Promise((r) => setTimeout(r, 800));

    const ctx = await browser.newContext({ serviceWorkers: 'allow', permissions: ['notifications'] });
    const page = await ctx.newPage();
    const erros = [];
    page.on('pageerror', (e) => erros.push(e.message));
    await page.goto(`http://localhost:${alvo.porta}/index.html`);
    await page.waitForFunction(() => navigator.serviceWorker.controller, null, { timeout: 15000 });
    await page.waitForTimeout(1500);
    const atual = readFileSync(join(copia, 'sw.js'), 'utf8').match(/VERSAO = '[^']*-v([^']+)'/)[1];
    ok(await page.evaluate((k) => localStorage.getItem(k), alvo.chave) === atual, `${alvo.nome}: guarda a versão em uso (${atual}) sem avisar na 1ª vez`);
    ok(await page.locator('#faixa-versao').count() === 0, `${alvo.nome}: sem faixa na primeira instalação`);

    // Publica a "versão nova" e simula o aluno voltando ao app.
    const sw = join(copia, 'sw.js');
    writeFileSync(sw, readFileSync(sw, 'utf8').replace(/VERSAO = '([^']*-v)[^']+'/, "VERSAO = '$19.9.9'"));
    await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
    const faixa = page.locator('#faixa-versao');
    await faixa.waitFor({ timeout: 15000 }).catch(() => {});
    ok(/Versão nova.*9\.9\.9.*pronta/.test(await faixa.textContent().catch(() => '')), `${alvo.nome}: faixa "Versão nova (9.9.9) pronta"`);
    await page.waitForTimeout(3000);
    ok(await faixa.isVisible(), `${alvo.nome}: a faixa continua na tela até o toque`);

    await page.click('#faixa-versao button');
    await page.waitForLoadState('load');
    const aviso = page.locator(alvo.aviso, { hasText: alvo.texto });
    await aviso.waitFor({ timeout: 10000 }).catch(() => {});
    ok(await aviso.count() === 1, `${alvo.nome}: depois de Atualizar, "${alvo.texto}"`);
    if (alvo.nome === 'app') await conferirNotificacao(page, ctx, sw);
    ok(erros.length === 0, `${alvo.nome}: sem erros de JavaScript ${erros.join(' | ')}`);
    await ctx.close();
  }
} finally {
  await browser.close();
  servidores.forEach((s) => s.kill());
  rmSync(temp, { recursive: true, force: true });
}
console.log(falhas ? `\n${falhas} falha(s)` : '\nTudo certo.');
process.exit(falhas ? 1 : 0);
