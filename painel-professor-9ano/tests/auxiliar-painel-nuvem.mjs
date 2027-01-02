// Painel com a nuvem de mentira, para os testes de ponta a ponta: o banco é o emulador oficial com as regras de verdade
// (firebase/firestore.rules); só o Google é imitado. Usado por e2e-painel-nuvem e e2e-painel-apagar.
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { comDobrasAbertas } from './auxiliar-dobras.mjs';
import { chromium } from '../../ferramentas/cobertura/navegador.mjs';
import { separarPacotes } from '../../app-matematica-9ano/js/motor/nuvem.js';

export async function subirPainel({ porta, emulador, fotos }) {
  process.env.EMULADOR_PORTA ??= String(emulador); // porta própria: pode rodar junto com os outros testes da nuvem
  const { ligar, carregarRegras, limpar, entrar, gravar, DONO, AGORA } = await import('../../firebase/testes/emulador.mjs');
  let falhas = 0;
  const ok = (cond, nome) => { console.log(`${cond ? 'OK  ' : 'FALHA'} ${nome}`); if (!cond) falhas++; };
  const FOTOS = process.argv.includes('--fotos') ? fileURLToPath(new URL(`../../ferramentas/saida/${fotos}/`, import.meta.url)) : null;
  if (FOTOS) mkdirSync(FOTOS, { recursive: true });
  const URL_PAINEL = `http://localhost:${porta}/`;
  const EMULADOR = `http://127.0.0.1:${process.env.EMULADOR_PORTA}/v1/`;
  const servidor = spawn('python3', ['-m', 'http.server', String(porta)], { cwd: fileURLToPath(new URL('..', import.meta.url)), stdio: 'ignore' });
  const [emu, browser] = await Promise.all([ligar(), chromium.launch()]);
  await carregarRegras(readFileSync(new URL('../../firebase/firestore.rules', import.meta.url), 'utf8')); await limpar();
  await gravar(DONO, ['professores/prof1', { criado: 'à mão' }]);

  const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 }, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', serviceWorkers: 'block', deviceScaleFactor: FOTOS ? 2 : 1 });
  await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
  await comDobrasAbertas(ctx);
  const page = await ctx.newPage(); page.setDefaultTimeout(12000);
  const erros = []; page.on('pageerror', (e) => erros.push(e.message)); page.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
  const perguntas = [];
  page.on('dialog', (d) => { perguntas.push(d.message()); return N.resposta ? d.accept() : d.dismiss(); });

  // O que o teste muda no caminho. falha(url, corpo): 'cai' | { status, corpo } | null. minutos: há quanto tempo foi a entrada com o Google.
  const N = { conta: 'intruso', google: 'ok', falha: null, resposta: true, minutos: 0, endereco: null };
  let nonceDoPedido = null; const pedidos = []; const corpos = [];
  const comProjeto = async (r) => { const o = await r.fetch(); await r.fulfill({ contentType: 'text/javascript', body: (await o.text()).replace('principal: null }', "principal: { projectId: 'demo-mat9', apiKey: 'AIzaTeste', clientId: 'cliente-1' } }") }); };
  const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
  await ctx.route('https://accounts.google.com/**', (r) => {
    N.endereco = new URL(r.request().url()); const p = N.endereco.searchParams; nonceDoPedido = p.get('nonce');
    const volta = N.google === 'cancela' ? { state: p.get('state'), error: 'access_denied' } : { state: N.google === 'troca' ? 'outro' : p.get('state'), id_token: 'comprovante-do-google' };
    return r.fulfill({ contentType: 'text/html', body: `<script>location.replace(${JSON.stringify(`${p.get('redirect_uri')}#${new URLSearchParams(volta)}`)})</script>` });
  });
  await ctx.route(/\/\/[a-z]+\.googleapis\.com/, async (r) => {
    const q = r.request(); const url = q.url();
    if (q.method() === 'OPTIONS') { await r.fulfill({ status: 204, headers: CORS }); return; }
    pedidos.push(url.split('/v1/')[1]); corpos.push(q.postData() || '');
    const json = (corpo, status = 200) => r.fulfill({ status, headers: CORS, contentType: 'application/json', body: JSON.stringify(corpo) });
    const f = await N.falha?.(url, q.postData() || '');
    if (f === 'cai') { await r.abort(); return; }
    if (f) { await json(f.corpo ?? {}, f.status); return; }
    if (url.includes('signInWithIdp')) {
      const b = new URLSearchParams(JSON.parse(q.postData()).postBody); // o Firebase confere: SHA-256 do nonce = nonce do comprovante
      if (b.get('id_token') !== 'comprovante-do-google' || createHash('sha256').update(b.get('nonce')).digest('hex') !== nonceDoPedido) { await json({ error: { message: 'INVALID_IDP_RESPONSE' } }, 400); return; }
      N.minutos = 0;
      await json({ localId: N.conta, refreshToken: N.conta, idToken: entrar(N.conta, 'google.com') }); return;
    }
    if (url.includes('securetoken')) { const uid = new URLSearchParams(q.postData()).get('refresh_token'); await json({ refresh_token: uid, id_token: entrar(uid, 'google.com', { minutosAtras: N.minutos }) }); return; }
    const resp = await fetch(EMULADOR + url.split('/v1/')[1], { method: q.method(), body: q.postData() ?? undefined, headers: { Authorization: q.headers().authorization } });
    await r.fulfill({ status: resp.status, headers: CORS, contentType: 'application/json', body: await resp.text() });
  });

  const lerColecao = async (c) => ((await (await fetch(`${EMULADOR}projects/demo-mat9/databases/(default)/documents/${c}`, { headers: { Authorization: `Bearer ${DONO}` } })).json()).documents ?? []).map((d) => ({ id: d.name.split('/').pop(), aluno: d.fields.aluno?.stringValue, turma: d.fields.turma?.stringValue }));
  const texto = (s) => page.locator(s).innerText();
  const espera = (re, s = 'main') => page.waitForFunction(([r, sel]) => new RegExp(r).test(document.querySelector(sel)?.innerText), [re.source, s]);
  const linha = (nome) => page.locator('tr', { hasText: nome });
  const rota = (h) => page.evaluate((x) => { location.hash = `#/${x}`; }, h);
  const abrir = async (h = 'turma') => { await page.goto('about:blank'); await page.goto(`${URL_PAINEL}#/${h}`); await page.waitForSelector('h1'); };
  const foto = async (nome) => { if (FOTOS) for (const t of ['light', 'dark']) { await page.emulateMedia({ colorScheme: t }); await page.waitForTimeout(200); await page.screenshot({ path: `${FOTOS}${nome}-${t}.png` }); } };
  const receber = async () => { // espera o aviso de fim e a tela redesenhada
    await page.evaluate(() => { window.fimDoRecebimento = new Promise((r) => { const o = (e) => { if (e.detail.fim) { window.removeEventListener('painel-nuvem', o); r(); } }; window.addEventListener('painel-nuvem', o); }); });
    await page.click('[data-nuvem=receber]'); await page.evaluate(() => window.fimDoRecebimento); await page.waitForTimeout(250); await page.waitForSelector('#faixa .recebido[aria-busy=false]');
  };
  const fechar = () => page.click('#janela-turma [data-fechar]');

  // O que o app do aluno manda, montado pelo próprio código do app.
  const exemplo = JSON.parse(readFileSync(new URL('exemplo-2.0.json', import.meta.url), 'utf8'));
  async function enviar(numero, ra, mudar = () => {}) {
    const s = structuredClone(exemplo); s.perfil.ra = ra; mudar(s);
    const { situacao, dias } = separarPacotes(s); const base = `turmas/9A-2027/alunos/${numero}`;
    for (const d of dias) await gravar(DONO, [`${base}/dias/${d.dia}`, { ...d.campos, enviado_em: AGORA }]);
    await gravar(DONO, [base, { ...situacao.campos, enviado_em: AGORA }]);
  }

  const mudarEntrada = (campo, v) => page.evaluate(([c, x]) => { const k = Object.keys(sessionStorage).find((i) => i.endsWith('painel_nuvem_entrada')); sessionStorage.setItem(k, JSON.stringify({ ...JSON.parse(sessionStorage.getItem(k)), [c]: x })); }, [campo, v]);
  const irGoogle = async () => { await page.click('#entrar-google'); await page.waitForURL(/#\/turma/); await page.waitForSelector('h1'); };
  const doBanco = (t) => page.evaluate(async (x) => { const { db } = await import('./js/db/schema.js'); return db[x].toArray(); }, t);
  const semErros = () => { const graves = erros.filter((e) => !/Failed to load resource|ERR_|reading 'update'/.test(e)); ok(graves.length === 0, `sem erros na página ${graves.join(' | ')}`); };
  const parou = async (e, arquivo) => {
    console.log('janela:', await page.locator('#janela-turma').innerText().catch(() => 'nenhuma'));
    ok(false, `parou: ${e.message.split('\n')[0]} | tela: ${(await page.locator('body').innerText().catch(() => '')).slice(0, 500)} | ${pedidos.slice(-3)} | ${erros.slice(-3)}`);
    console.log(e.stack.split('\n').find((l) => l.includes(arquivo)));
  };
  const fim = async () => {
    await browser.close(); servidor.kill(); emu.desligar();
    console.log(falhas ? `${falhas} falha(s)` : 'Tudo certo.');
    process.exit(falhas ? 1 : 0);
  };
  return { N, ok, ctx, page, erros, perguntas, pedidos, corpos, comProjeto, lerColecao, texto, espera, linha, rota, abrir, foto, receber, fechar, enviar, gravar, entrar, DONO, AGORA, URL_PAINEL,
    mudarEntrada, irGoogle, doBanco, semErros, parou, fim };
}
