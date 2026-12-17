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

const medindo = new WeakSet();

const OPCOES = { resetOnNavigation: false };

async function iniciar(page) {
  if (medindo.has(page)) return;
  medindo.add(page);
  await page.coverage.startJSCoverage(OPCOES);
  const fechar = page.close.bind(page);
  page.close = async (...args) => { await coletar(page); return fechar(...args); };
  // Recarregar a página descarta o que a anterior executou: guarda antes de cada goto/reload.
  for (const nome of ['goto', 'reload']) {
    const original = page[nome].bind(page);
    page[nome] = async (...args) => {
      if (medindo.has(page) && !page.isClosed()) {
        await despejar(page);
        await page.coverage.startJSCoverage(OPCOES).catch(() => {});
      }
      return original(...args);
    };
  }
}

async function despejar(page) {
  try {
    const entradas = await page.coverage.stopJSCoverage();
    const nossas = entradas
      .filter((e) => /^https?:\/\/localhost:\d+\/.*\.js(\?|$)/.test(e.url) && !e.url.includes('/vendor/'))
      .map(({ url, functions }) => ({ url, functions }));
    if (!nossas.length) return;
    mkdirSync(PASTA, { recursive: true });
    writeFileSync(join(PASTA, `${process.env.COBERTURA_NOME || 'e2e'}--${process.pid}-${++contador}.json`), JSON.stringify(nossas));
  } catch { /* página já fechada pelo próprio app: segue sem esse trecho */ }
}

async function coletar(page) {
  if (!medindo.has(page) || page.isClosed()) return;
  medindo.delete(page);
  await despejar(page);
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
