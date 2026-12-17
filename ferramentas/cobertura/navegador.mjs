// Navegador dos testes de ponta a ponta, com medição de cobertura opcional.
// Sem a variável COBERTURA_E2E, devolve o Chromium do Playwright sem mudança nenhuma.
// Com COBERTURA_E2E=<pasta>, cada página aberta pelos testes registra que trechos do código
// rodaram e grava um arquivo .json na pasta quando fecha. Quem junta tudo: ferramentas/cobertura/medir.mjs.
import { createRequire } from 'node:module';
import { mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';

const pw = createRequire(import.meta.url)('playwright');
const PASTA = process.env.COBERTURA_E2E;
let contador = 0;

export const devices = pw.devices;
export const chromium = PASTA ? embrulhar(pw.chromium) : pw.chromium;

function embrulhar(tipo) {
  return new Proxy(tipo, {
    get(alvo, nome) {
      if (nome === 'launch') return async (...args) => vigiarNavegador(await alvo.launch(...args));
      const valor = alvo[nome];
      return typeof valor === 'function' ? valor.bind(alvo) : valor;
    },
  });
}

// Mede direto no Chrome (protocolo de depuração): a contagem fica ligada a vida toda da página e cada
// leitura devolve o que rodou desde a anterior. Lê antes de cada goto/reload do teste e também quando o
// próprio app sai da página (location.reload): o evento beforeunload chama o Node e segura a página
// 300 ms (o Chrome atende a leitura mesmo com a página ocupada), senão o código da página que sai some
// antes de ser lido. Quando quem sai é o teste (goto/reload), a leitura já foi feita e não há espera.
const sessoes = new WeakMap(); // página -> sessão do protocolo
const preparando = new WeakMap();
const fila = new WeakMap(); // uma leitura por vez em cada página

// Roda dentro da página (por isso vai como texto: a medição do Node não enxerga código que roda no navegador).
// Quando o app sai sozinho, avisa o Node e segura a página até a leitura terminar (no máximo 2 s).
const VIGIA_SAIDA = `{
  const agora = performance.now.bind(performance);
  addEventListener('beforeunload', () => {
    if (!window.__coberturaSaindo || window.__coberturaPular) return;
    window.__coberturaLida = false;
    window.__coberturaSaindo('');
    const ate = agora() + 2000;
    while (!window.__coberturaLida && agora() < ate) { /* espera a pausa e a leitura */ }
  });
}`;

// newPage e o evento 'page' do contexto chamam juntos: os dois esperam a mesma preparação.
function iniciar(page) {
  if (!preparando.has(page)) preparando.set(page, preparar(page));
  return preparando.get(page);
}

async function preparar(page) {
  const cdp = await page.context().newCDPSession(page);
  await cdp.send('Profiler.enable');
  await cdp.send('Profiler.startPreciseCoverage', { callCount: true, detailed: true });
  sessoes.set(page, cdp);
  const fechar = page.close.bind(page);
  page.close = async (...args) => { await coletar(page); return fechar(...args); };
  for (const nome of ['goto', 'reload']) {
    const original = page[nome].bind(page);
    page[nome] = async (...args) => {
      await ler(page);
      await page.evaluate(() => { window.__coberturaPular = true; }).catch(() => {});
      return original(...args);
    };
  }
  // Quando o app sai sozinho (location.reload), o beforeunload avisa o Node pelo canal direto do Chrome
  // (Runtime.addBinding) e fica ocupado esperando. O Chrome só atende a leitura com a página livre, mas
  // atende uma pausa do depurador na hora: o Node pausa a página, lê, marca "lida" e solta.
  cdp.on('Runtime.bindingCalled', async (e) => {
    if (e.name !== '__coberturaSaindo') return;
    await cdp.send('Debugger.pause').catch(() => {});
  });
  cdp.on('Debugger.paused', async () => {
    await ler(page);
    await cdp.send('Runtime.evaluate', { expression: 'window.__coberturaLida = true' }).catch(() => {});
    await cdp.send('Debugger.resume').catch(() => {});
  });
  await cdp.send('Runtime.enable').catch(() => {});
  await cdp.send('Debugger.enable').catch(() => {});
  await cdp.send('Runtime.addBinding', { name: '__coberturaSaindo' }).catch(() => {});
  // O relógio falso dos testes (page.clock) troca Date e performance depois: guarda o relógio de verdade antes.
  await page.addInitScript(VIGIA_SAIDA).catch(() => {});
}

function ler(page) {
  const vez = (fila.get(page) || Promise.resolve()).then(() => despejar(page));
  fila.set(page, vez.catch(() => {}));
  return vez;
}

async function despejar(page) {
  const cdp = sessoes.get(page);
  if (!cdp || page.isClosed()) return;
  try {
    const { result } = await cdp.send('Profiler.takePreciseCoverage');
    const nossas = result
      .filter((e) => /^https?:\/\/localhost:\d+\/.*\.js(\?|$)/.test(e.url) && !e.url.includes('/vendor/'))
      .map(({ url, functions }) => ({ url, functions }));
    if (!nossas.length) return;
    mkdirSync(PASTA, { recursive: true });
    writeFileSync(join(PASTA, `${process.env.COBERTURA_NOME || 'e2e'}--${process.pid}-${++contador}.json`), JSON.stringify(nossas));
  } catch { /* página já fechada pelo próprio app: segue sem esse trecho */ }
}

async function coletar(page) {
  if (!sessoes.has(page) || page.isClosed()) return;
  await ler(page);
  sessoes.delete(page);
}

function vigiarContexto(ctx) {
  const novaPagina = ctx.newPage.bind(ctx);
  ctx.newPage = async (...args) => { const p = await novaPagina(...args); await iniciar(p); return p; };
  ctx.on('page', (p) => { iniciar(p).catch(() => {}); });
  const fechar = ctx.close.bind(ctx);
  ctx.close = async (...args) => { for (const p of ctx.pages()) await coletar(p); return fechar(...args); };
  return ctx;
}

function vigiarNavegador(browser) {
  const novoContexto = browser.newContext.bind(browser);
  browser.newContext = async (...args) => vigiarContexto(await novoContexto(...args));
  const novaPagina = browser.newPage.bind(browser);
  browser.newPage = async (...args) => { const p = await novaPagina(...args); await iniciar(p); return p; };
  const fechar = browser.close.bind(browser);
  browser.close = async (...args) => {
    for (const ctx of browser.contexts()) for (const p of ctx.pages()) await coletar(p);
    return fechar(...args);
  };
  return browser;
}
