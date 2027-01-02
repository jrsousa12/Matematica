// Nuvem de mentira para os testes de ponta a ponta: o banco é o emulador oficial com as regras de verdade
// (firebase/firestore.rules); só o login é imitado. Usado por e2e-nuvem, e2e-trocar-celular e e2e-dois-celulares.
import { readFileSync } from 'node:fs';
import { novaPessoa } from './auxiliar-e2e.mjs';
import { ligar, carregarRegras, limpar, entrar, gravar, DONO } from '../../firebase/testes/emulador.mjs';

const EMULADOR = `http://127.0.0.1:${process.env.EMULADOR_LIGADO || process.env.EMULADOR_PORTA || 8185}/v1/`;
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
// Os celulares destes testes usam a hora de verdade. Começar perto da meia-noite de São Paulo trocaria o "hoje" no meio
// (falhou em 02/01/2027): faltando menos de 3 minutos, espera o dia virar antes de começar.
export const ateVirarODia = (agora) => { const falta = 86400000 - ((agora - 3 * 3600000) % 86400000); return falta < 180000 ? falta + 1000 : 0; };
await new Promise((r) => setTimeout(r, ateVirarODia(Date.now())));
export const local = (n = 0) => new Date(Date.now() + n * 86400000 - 3 * 3600000).toISOString().slice(0, 10);
export { gravar, DONO };

export async function subirBanco() {
  const emu = await ligar();
  await carregarRegras(readFileSync(new URL('../../firebase/firestore.rules', import.meta.url), 'utf8'));
  await limpar();
  return emu;
}

export const noBanco = async (caminho) => (await (await fetch(`${EMULADOR}projects/demo-mat9/databases/(default)/documents/${caminho}`, { headers: { Authorization: `Bearer ${DONO}` } })).json()).fields;
export const convite = (cod, aluno, dias = 30) => gravar(DONO, [`convites/${cod}`, { turma: '9A-2027', aluno, criado_em: new Date(), expira_em: new Date(Date.now() + dias * 86400000), usado_por: null, usado_em: null }]);

// Liga o app deste navegador ao emulador. nome: começo do número de cada login. Devolve o que saiu e como provocar falhas:
// rede.falha = (url) => 'cai' | 'perde' | { status, corpo } | null; rede.antes = async (url) => {} roda antes de cada pedido.
export async function imitarNuvem(ctx, nome) {
  const rede = { pedidos: [], corpos: [], falha: null, antes: null, logins: 0 };
  await ctx.route('**/js/nuvem/config.js', async (r) => {
    const original = await r.fetch();
    await r.fulfill({ contentType: 'text/javascript', body: (await original.text()).replace('teste: null', "teste: { projectId: 'demo-mat9', apiKey: 'AIzaTeste' }") });
  });
  await ctx.route(/googleapis\.com/, async (r) => {
    const q = r.request(); const url = q.url();
    if (q.method() === 'OPTIONS') { await r.fulfill({ status: 204, headers: CORS }); return; }
    rede.pedidos.push(url.replace(/^https:\/\/|\?.*$/g, '')); rede.corpos.push(q.postData() || '');
    await rede.antes?.(url);
    const f = rede.falha?.(url);
    if (f === 'cai') { await r.abort(); return; }
    const json = (corpo, status = 200) => r.fulfill({ status, headers: CORS, contentType: 'application/json', body: JSON.stringify(corpo) });
    if (f && f !== 'perde') { await json(f.corpo ?? {}, f.status); return; }
    if (url.includes('accounts:signUp')) { const uid = `${nome}${++rede.logins}`; await json({ localId: uid, refreshToken: uid, idToken: entrar(uid, 'anonymous') }); return; }
    if (url.includes('securetoken')) { const uid = new URLSearchParams(q.postData()).get('refresh_token'); await json({ refresh_token: uid, id_token: entrar(uid, 'anonymous') }); return; }
    const resp = await fetch(EMULADOR + url.split('/v1/')[1], { method: q.method(), body: q.postData() ?? undefined, headers: { Authorization: q.headers().authorization } });
    const corpo = await resp.text();
    if (f === 'perde') await r.abort(); else await r.fulfill({ status: resp.status, headers: CORS, contentType: 'application/json', body: corpo });
  });
  return rede;
}

// Um celular com o app de teste no modo "Aluno começando" (o "tudo liberado" encheria o XP de todos).
export async function criarCelular(browser, url, nome, fotos) {
  const HOJE = local();
  const P = await novaPessoa(browser, HOJE, { url, serviceWorkers: 'block', curiosidade: true, timezoneId: 'America/Sao_Paulo', ...(fotos ? { deviceScaleFactor: 2 } : {}) });
  const { page, ctx } = P;
  await ctx.addInitScript((d) => { localStorage.setItem('teste_mat9_modo_comum', '1'); for (const k of ['', 'teste_', 'teste_comum_']) { localStorage.setItem(`${k}mat9_curiosidade_vista`, d); localStorage.setItem(`${k}mat9_modo_leve`, 'completo'); } }, HOJE);
  page.setDefaultTimeout(12000);
  const c = { P, page, ctx, rede: await imitarNuvem(ctx, nome) };
  c.banco = (f, arg) => page.evaluate(`(async (arg) => { const { db } = await import('./js/db/schema.js'); const repo = await import('./js/db/progress-repo.js'); return (${f})(db, repo, arg); })(${JSON.stringify(arg ?? null)})`);
  c.titulo = (t) => page.waitForFunction((x) => document.querySelector('#conteudo h1')?.textContent === x, t);
  c.rota = (h) => page.evaluate((x) => { location.hash = `#/${x}`; }, h);
  c.texto = (s = '#conteudo') => page.locator(s).innerText();
  c.enviar = () => page.evaluate(async () => (await import('./js/nuvem/envio.js')).enviar());
  c.resumo = () => c.banco(async (db, repo) => { const p = await repo.obterProgresso(); return { xp: p.xp_total, moedas: p.moedas, seguidos: p.streak_atual, sessoes: (await db.sessoes.count()), respostas: (await db.respostas.count()) }; });
  c.foto = async (n) => { if (!fotos) return; for (const t of ['light', 'dark']) { await page.emulateMedia({ colorScheme: t }); await page.waitForTimeout(250); await page.screenshot({ path: `${fotos}${n}-${t}.png` }); } await page.emulateMedia({ colorScheme: 'light' }); };
  c.digitar = async (codigo) => { await page.fill('#codigo-ligar', codigo); await page.click('#form-ligar [type=submit]'); await c.titulo('Este é você?'); };
  // Uma missão inteira, respondida pelas próprias regras do app (as telas da missão têm os testes delas).
  c.missao = () => page.evaluate(async () => {
    const [s, f, hab] = await Promise.all(['./js/motor/sessao.js', './js/motor/sessao-fim.js', './js/db/hab-repo.js'].map((m) => import(m)));
    let atual = await s.iniciarMissao();
    while (atual.corrente) { const q = await hab.obterQuestaoHab(atual.corrente.questao_id); atual = (await s.responder(atual, q.tipo === 'numerica' ? q.resposta : q.tipo === 'verdadeiro_falso' ? (q.correta ? 'V' : 'F') : q.correta)).sessao; }
    await f.concluirSessao(atual);
  });
  return c;
}
