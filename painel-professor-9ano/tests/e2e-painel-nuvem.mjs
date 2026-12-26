// Ponta a ponta da aba Turma (Firebase N3): entrar com o Google, lista da chamada, termo, códigos, receber sozinho,
// desligar, sem internet e respostas para conferir. O banco é o emulador oficial com as regras de verdade
// (firebase/firestore.rules); só o Google é imitado. Uso: node tests/e2e-painel-nuvem.mjs [--fotos] (porta 8122; Java)
import { spawn } from 'node:child_process';
import { createHash } from 'node:crypto';
import { mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { chromium } from '../../ferramentas/cobertura/navegador.mjs';
import { separarPacotes } from '../../app-matematica-9ano/js/motor/nuvem.js';
process.env.EMULADOR_PORTA ??= '8186'; // porta própria: pode rodar junto com o e2e-nuvem.mjs do app
const { ligar, carregarRegras, limpar, entrar, gravar, DONO, AGORA } = await import('../../firebase/testes/emulador.mjs');

let falhas = 0;
const ok = (cond, nome) => { console.log(`${cond ? 'OK  ' : 'FALHA'} ${nome}`); if (!cond) falhas++; };
const FOTOS = process.argv.includes('--fotos') ? fileURLToPath(new URL('../../ferramentas/saida/fotos-painel-nuvem/', import.meta.url)) : null;
if (FOTOS) mkdirSync(FOTOS, { recursive: true });
const URL_PAINEL = 'http://localhost:8122/';
const EMULADOR = `http://127.0.0.1:${process.env.EMULADOR_PORTA}/v1/`;
const servidor = spawn('python3', ['-m', 'http.server', '8122'], { cwd: fileURLToPath(new URL('..', import.meta.url)), stdio: 'ignore' });
const [emu, browser] = await Promise.all([ligar(), chromium.launch()]);
await carregarRegras(readFileSync(new URL('../../firebase/firestore.rules', import.meta.url), 'utf8')); await limpar();
await gravar(DONO, ['professores/prof1', { criado: 'à mão' }]);

const ctx = await browser.newContext({ viewport: { width: 1200, height: 900 }, locale: 'pt-BR', timezoneId: 'America/Sao_Paulo', serviceWorkers: 'block', deviceScaleFactor: FOTOS ? 2 : 1 });
await ctx.grantPermissions(['clipboard-read', 'clipboard-write']);
const page = await ctx.newPage(); page.setDefaultTimeout(12000);
const erros = []; page.on('pageerror', (e) => erros.push(e.message)); page.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
const perguntas = []; let resposta = true;
page.on('dialog', (d) => { perguntas.push(d.message()); return resposta ? d.accept() : d.dismiss(); });

let conta = 'intruso'; let google = 'ok'; let falha = null; let nonceDoPedido = null; const pedidos = []; const corpos = [];
const comProjeto = async (r) => { const o = await r.fetch(); await r.fulfill({ contentType: 'text/javascript', body: (await o.text()).replace('principal: null }', "principal: { projectId: 'demo-mat9', apiKey: 'AIzaTeste', clientId: 'cliente-1' } }") }); };
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
let endereco = null;
await ctx.route('https://accounts.google.com/**', (r) => {
  endereco = new URL(r.request().url()); const p = endereco.searchParams; nonceDoPedido = p.get('nonce');
  const volta = google === 'cancela' ? { state: p.get('state'), error: 'access_denied' } : { state: google === 'troca' ? 'outro' : p.get('state'), id_token: 'comprovante-do-google' };
  return r.fulfill({ contentType: 'text/html', body: `<script>location.replace(${JSON.stringify(`${p.get('redirect_uri')}#${new URLSearchParams(volta)}`)})</script>` });
});
await ctx.route(/\/\/[a-z]+\.googleapis\.com/, async (r) => {
  const q = r.request(); const url = q.url();
  if (q.method() === 'OPTIONS') { await r.fulfill({ status: 204, headers: CORS }); return; }
  pedidos.push(url.split('/v1/')[1]); corpos.push(q.postData() || '');
  const json = (corpo, status = 200) => r.fulfill({ status, headers: CORS, contentType: 'application/json', body: JSON.stringify(corpo) });
  const f = falha?.(url, q.postData() || '');
  if (f === 'cai') { await r.abort(); return; }
  if (f) { await json(f.corpo ?? {}, f.status); return; }
  if (url.includes('signInWithIdp')) {
    const b = new URLSearchParams(JSON.parse(q.postData()).postBody); // o Firebase confere: SHA-256 do nonce = nonce do comprovante
    if (b.get('id_token') !== 'comprovante-do-google' || createHash('sha256').update(b.get('nonce')).digest('hex') !== nonceDoPedido) { await json({ error: { message: 'INVALID_IDP_RESPONSE' } }, 400); return; }
    await json({ localId: conta, refreshToken: conta, idToken: entrar(conta, 'google.com') }); return;
  }
  if (url.includes('securetoken')) { const uid = new URLSearchParams(q.postData()).get('refresh_token'); await json({ refresh_token: uid, id_token: entrar(uid, 'google.com') }); return; }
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
  await page.click('[data-nuvem=receber]'); await page.evaluate(() => window.fimDoRecebimento); await page.waitForTimeout(250); await page.waitForSelector('.recebido[aria-busy=false]');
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

try {
  // Sem projeto (como está hoje): dá para preparar a lista e nada sai do computador
  await abrir(); await espera(/Quem é da turma/);
  await page.click('#salvar-lista'); await espera(/pelo menos um nome/);
  await page.fill('#chamada', '1 Ana Lima\n2 Bia <b>Souza</b>\n3 Caio Reis\n4 Davi Melo'); await page.click('#salvar-lista'); await espera(/A nuvem ainda não está ligada/);
  await page.click('#termo-1'); await page.waitForSelector('#termo-1:checked'); await foto('1-sem-projeto');
  ok(await page.locator('[data-codigo], #gerar-todos, #faixa > *').count() === 0 && pedidos.length === 0, 'sem projeto: lista e termo funcionam, sem código e sem pedido à internet');
  ok(await page.locator('table b').count() === 0 && /<b>Souza<\/b>/.test(await texto('table')), 'nome com código HTML aparece como texto');

  // Entrar com o Google
  await ctx.route('**/js/nuvem/config.js', comProjeto);
  await abrir('painel'); await espera(/Entrar para receber da nuvem/); await page.click('main a[href="#/turma"]');
  await page.waitForSelector('#entrar-google'); await foto('2-entrar');
  const irGoogle = async () => { await page.click('#entrar-google'); await page.waitForURL(/#\/turma/); await page.waitForSelector('h1'); };
  google = 'cancela'; await irGoogle(); await espera(/foi cancelada/);
  google = 'troca'; await irGoogle(); await espera(/não confirmou a entrada/); ok(!pedidos.length, 'volta que não é deste pedido é recusada sem falar com o Firebase');
  google = 'ok'; falha = () => 'cai'; await irGoogle(); await espera(/Não deu para falar com a nuvem/);
  falha = (u) => (u.includes('/professores/') ? 'cai' : null); await irGoogle(); await espera(/Não deu para falar com a nuvem/);
  falha = () => ({ status: 400 }); await irGoogle(); await espera(/não confirmou a entrada/);
  falha = null; await irGoogle(); await espera(/ainda não está liberada[\s\S]*intruso/); ok(true, 'outra conta Google não entra, e a tela mostra o número dela'); await foto('3-conta-errada');
  conta = 'prof1'; await irGoogle(); await espera(/Recebido hoje/);
  const p = endereco.searchParams;
  ok(p.get('client_id') === 'cliente-1' && p.get('response_type') === 'id_token' && p.get('scope') === 'openid email' && p.get('redirect_uri') === URL_PAINEL, 'o pedido ao Google leva só o necessário');
  ok(!/id_token|comprovante/.test(await page.evaluate(() => location.href)), 'o comprovante some do endereço');
  const guardado = await page.evaluate(() => [JSON.stringify(localStorage), JSON.stringify(sessionStorage)]);
  ok(!guardado[0].includes('prof1') && guardado[1].includes('prof1'), 'a entrada fica só na aba, não no computador');

  // Termo e códigos
  ok(await linha('Caio').locator('[data-codigo]').isDisabled(), 'sem termo não há código');
  await linha('Ana').locator('[data-codigo]').click(); await page.waitForSelector('#janela-turma[open]'); await foto('4-codigo');
  const codigo = await texto('#janela-turma .codigo');
  ok(/^[2-9A-Z]{4}(-[2-9A-Z]{4}){3}$/.test(codigo) && (await lerColecao('convites'))[0].id === codigo, 'o código foi para a nuvem, aceito pelas regras de verdade');
  await page.click('[data-faz=copiar]'); await espera(/Mensagem copiada/, '#janela-turma');
  ok((await page.evaluate(() => navigator.clipboard.readText())).includes(`código de Ana no app de Matemática: ${codigo}`), 'a mensagem pronta vai para a área de transferência');
  await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('não')); }); await page.click('[data-faz=copiar]'); await espera(/Não deu para copiar/, '#janela-turma');
  await page.evaluate(() => { window.print = () => { window.imprimiu = true; }; }); await page.click('[data-imprimir]'); ok(await page.evaluate(() => window.imprimiu), 'imprimir abre a impressão');
  await page.emulateMedia({ media: 'print' });
  ok(!(await page.locator('main').isVisible()) && await page.locator('.papel').isVisible() && !(await page.locator('.mensagem').isVisible()), 'no papel sai só o recorte'); await page.emulateMedia({ media: 'screen' });
  falha = () => 'cai'; await page.click('[data-faz=cancelar]'); await espera(/Confira a internet/, '#janela-turma'); falha = null;
  await page.click('[data-faz=cancelar]'); await page.waitForFunction(() => !document.querySelector('#janela-turma').open); ok((await lerColecao('convites')).length === 0, 'cancelar o código apaga da nuvem');
  await page.click('#termo-2'); await page.waitForSelector('#termo-2:checked'); await page.click('#termo-3'); await page.waitForSelector('#termo-3:checked');
  falha = (u) => (u.endsWith(':commit') ? { status: 403 } : null); await page.click('#gerar-todos'); await espera(/A nuvem recusou/, '#aviso-turma'); falha = null;
  await page.evaluate(async () => { const { db } = await import('./js/db/schema.js'); const put = db.config.put; db.config.put = () => { db.config.put = put; return Promise.reject(new Error('ERR_disco_cheio')); }; });
  await page.click('#gerar-todos'); await espera(/Recarregue a página/, '#aviso-turma'); ok(await page.isEnabled('#gerar-todos'), 'erro inesperado avisa e deixa tentar de novo');
  await page.click('#gerar-todos'); await espera(/3 códigos prontos/, '#janela-turma'); await foto('5-codigos');
  ok((await lerColecao('convites')).length === 3 && await page.locator('.papel').count() === 3, 'um código para cada aluno com termo'); await page.mouse.click(5, 5);
  await espera(/Ninguém espera código/); ok(!(await page.locator('#janela-turma').evaluate((j) => j.open)), 'tocar fora fecha a janela');
  await page.click('[data-filtro=falta]'); await page.waitForSelector('[data-filtro=falta][aria-pressed=true]'); ok(await page.locator('tbody tr').count() === 3, 'filtro Falta ligar'); await page.click('[data-filtro=ligado]'); await espera(/Ninguém nesta situação/); await page.click('[data-filtro=todos]');
  resposta = false; await page.click('#termo-3'); ok(await page.isChecked('#termo-3') && /código é cancelado/.test(perguntas.at(-1)), 'tirar o termo pergunta antes'); resposta = true;
  falha = () => 'cai'; await page.click('#termo-3'); await espera(/Não deu para falar/, '#aviso-turma'); ok(await page.isChecked('#termo-3'), 'sem internet o termo continua marcado'); falha = null;
  await page.click('#termo-3'); await page.waitForFunction(() => /Sem código/.test(document.querySelector('#termo-3').closest('tr').innerText)); ok(!(await lerColecao('convites')).some((c) => c.aluno === '3'), 'sem o termo, o código deixa de valer');

  // Os alunos ligam e enviam
  for (const n of ['1', '2']) { const c = (await lerColecao('convites')).find((x) => x.aluno === n).id; await gravar(DONO, [`convites/${c}`, null], [`vinculos/cel${n}`, { turma: '9A-2027', aluno: n, convite: c, criado_em: AGORA }]); }
  await gravar(DONO, ['vinculos/deoutra', { turma: '9B-2027', aluno: '3', convite: 'x', criado_em: AGORA }], ['convites/ZZZZ-ZZZZ-ZZZZ-ZZZZ', { turma: '9B-2027', aluno: '3', criado_em: AGORA, expira_em: new Date(Date.now() + 9e6), usado_por: null, usado_em: null }]);
  await enviar(1, '700001', (s) => { const r = s.respostas.find((x) => x.tipo === 'multipla_escolha' && x.correta); r.resposta = r.resposta === 'A' ? 'B' : 'A'; });
  await gravar(DONO, ['turmas/9A-2027/alunos/2', { schema_version: '2.1', app_version: '1', content_version: '1', enviado_em: AGORA, progresso: {}, extras: '{estragado' }]);
  await receber(); await espera(/1 aluno com novidade: Ana\.[\s\S]*Não entrou no painel: Bia/);
  ok(/Ligado/.test(await linha('Ana').innerText()) && /Hoje, às/.test(await linha('Ana').innerText()) && /Sem código/.test(await linha('Caio').innerText()), 'recebeu a Ana; o envio com defeito da Bia não atrapalhou; a outra turma não entra');
  ok(/Respostas para conferir[\s\S]*1 resposta[\s\S]*Ana Lima/.test(await texto('main')), 'a resposta que não bate com o gabarito fica para conferir'); await foto('6-turma');
  await page.click('[data-conferir]'); await espera(/Ana Lima: 1 resposta para conferir/, '#janela-turma'); ok(await page.locator('#janela-turma tbody tr').count() === 1, 'a tabela mostra a resposta e o gabarito'); await foto('7-conferir'); await fechar();
  const doBanco = (t) => page.evaluate(async (x) => { const { db } = await import('./js/db/schema.js'); return db[x].toArray(); }, t);
  ok((await doBanco('respostas')).filter((r) => r.celular_disse_certa && !r.correta).length === 1, 'no painel ela conta como errada');

  // Só o que mudou
  corpos.length = 0; pedidos.length = 0; await receber(); await espera(/Nenhuma novidade/); const daAna = corpos.filter((_c, i) => /alunos\/1:runQuery/.test(pedidos[i])); ok(daAna.length === 1 && daAna[0].includes('GREATER_THAN'), 'depois da primeira vez pede só os dias novos');
  await enviar(1, '700001', (s) => { s.progresso.xp_total = 4321; });
  await rota('painel'); await page.waitForSelector('.recebido'); await receber(); await espera(/pela nuvem/); await foto('8-painel');
  ok((await doBanco('alunos')).filter((a) => a.nome === 'Ana Lima').length === 1 && (await doBanco('progresso'))[0].xp_total === 4321, 'a aba Painel recebe e mostra sem arquivo nenhum');
  await enviar(1, '700009'); await receber(); await espera(/1 aluno com novidade/); ok((await doBanco('alunos')).map((a) => a.ra).join() === '700009', 'celular novo (código interno novo): o aluno não aparece duas vezes');
  await enviar(9, '700010'); await receber(); await espera(/Número 9/); ok(true, 'quem não está na lista aparece pelo número');
  // Arquivo mais novo que o último envio não é trocado
  await page.evaluate(async () => { const { db } = await import('./js/db/schema.js'); await db.alunos.put({ ...(await db.alunos.get('700009')), origem: 'arquivo', exported_at: '2099-01-01T00:00:00-03:00' }); });
  await enviar(1, '700009'); await receber(); await espera(/1 aluno com novidade/); ok((await doBanco('alunos')).find((a) => a.ra === '700009').origem === 'arquivo', 'arquivo importado depois do envio continua valendo');

  // Mudar a lista
  await rota('turma'); await page.waitForSelector('#mudar-lista'); await page.click('#mudar-lista'); await page.click('#desistir-lista'); await page.click('#mudar-lista');
  await page.fill('#chamada', '2 Ana Lima'); await page.click('#salvar-lista'); await espera(/Mantenha esse número/);
  await page.fill('#chamada', '1 Ana Lima Alves\n2 Bia Souza\n3 Caio Reis\n4 Davi Melo'); resposta = false; await page.click('#salvar-lista'); ok(/só correção do nome/.test(perguntas.at(-1)), 'mudar o nome de quem já usa a nuvem pergunta antes'); resposta = true;
  await page.click('#salvar-lista'); await espera(/Ana Lima Alves/); ok((await doBanco('alunos')).some((a) => a.nome === 'Ana Lima Alves'), 'o nome corrigido vale também no Painel');

  // Desligar um celular
  await linha('Ana').locator('[data-abrir]').click(); await espera(/Celular ligado em/, '#janela-turma'); await page.click('[data-faz=perguntar]'); await page.waitForSelector('#pergunta-desligar:not([hidden])'); await foto('9-desligar');
  await page.click('[data-faz=desistir]'); ok(await page.locator('#pergunta-desligar').isHidden(), 'dá para desistir'); await page.click('[data-faz=perguntar]'); await page.click('[data-faz=desligar]');
  await page.waitForFunction(() => !document.querySelector('#janela-turma').open); ok(!(await lerColecao('vinculos')).some((v) => v.id === 'cel1') && (await doBanco('alunos')).length > 0, 'desligado na nuvem; o que chegou continua no painel');
  await linha('Bia').locator('[data-abrir]').click(); await espera(/Ainda não enviou|Último envio/, '#janela-turma'); await fechar();

  // Celular: nada passa da largura
  await page.setViewportSize({ width: 360, height: 740 }); ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'a aba cabe no celular'); await foto('10-celular'); await page.setViewportSize({ width: 1200, height: 900 });

  // Sem internet, recusa e fim da entrada
  await linha('Ana').locator('[data-codigo]').click(); await page.waitForSelector('#janela-turma[open]'); await fechar();
  falha = () => 'cai'; await receber(); await espera(/A nuvem não respondeu/); await ctx.setOffline(true); await receber(); await espera(/Sem internet agora[\s\S]*esperam na nuvem/); await foto('11-sem-internet'); await ctx.setOffline(false);
  await abrir(); await espera(/A nuvem não respondeu/); await linha('Ana').locator('[data-abrir]').click(); await espera(/conecte à internet/, '#janela-turma'); ok(true, 'sem internet o código não aparece: ele não fica guardado no computador'); await fechar();
  falha = (u) => (u.includes('securetoken') ? { status: 400, corpo: { error: { message: 'API key not valid' } } } : null); await receber(); ok(/não respondeu/.test(await texto('.recebido')), 'defeito do serviço não tira o professor da conta');
  falha = (u) => (u.includes(':runQuery') ? { status: 403 } : null); await receber(); await espera(/recusou a entrada/); falha = null; await receber(); await espera(/Recebido hoje/);
  const mudarEntrada = (campo, v) => page.evaluate(([c, x]) => { const k = Object.keys(sessionStorage).find((i) => i.endsWith('painel_nuvem_entrada')); sessionStorage.setItem(k, JSON.stringify({ ...JSON.parse(sessionStorage.getItem(k)), [c]: x })); }, [campo, v]);
  await mudarEntrada('desde', Date.now() - 13 * 3600000); await linha('Davi').locator('.marca-termo input').click(); await page.waitForSelector('#entrar-google'); ok(true, 'depois de 12 horas pede para entrar de novo');
  await irGoogle(); await espera(/Recebido hoje/); await mudarEntrada('desde', Date.now() - 13 * 3600000); await linha('Davi').locator('[data-codigo]').click(); await espera(/Entre de novo com o Google/, '#aviso-turma');
  await abrir(); await irGoogle(); await espera(/Recebido hoje/); falha = (u) => (u.includes('securetoken') ? { status: 400, corpo: { error: { message: 'USER_DISABLED' } } } : null); await abrir(); await page.waitForSelector('#entrar-google'); falha = null; ok(true, 'conta desativada no Firebase sai do painel');
  await irGoogle(); await espera(/Recebido hoje/); await page.click('[data-nuvem=sair]'); await page.waitForSelector('#entrar-google'); ok(!(await page.evaluate(() => JSON.stringify(sessionStorage))).includes('prof1'), 'sair apaga a entrada');
  const outra = await ctx.newPage(); await outra.goto(`${URL_PAINEL}#/turma`); await outra.waitForSelector('#entrar-google'); await outra.close();

  const nomes = /Ana Lima|Caio Reis|Davi Melo/; ok(!corpos.some((c) => nomes.test(c)) && !pedidos.some((u) => nomes.test(decodeURIComponent(u))), 'nenhum nome de aluno sai do computador');
  const copia = await page.evaluate(async () => JSON.stringify(await (await import('./js/db/backup.js')).gerarBackup())); ok(/Ana Lima Alves/.test(copia) && !copia.includes('prof1') && !copia.includes(codigo), 'o backup leva a lista, nunca a entrada nem os códigos');
  const graves = erros.filter((e) => !/Failed to load resource|ERR_|reading 'update'/.test(e)); ok(graves.length === 0, `sem erros na página ${graves.join(' | ')}`);
} catch (e) {
  ok(false, `parou: ${e.message.split('\n')[0]} | tela: ${(await page.locator('body').innerText().catch(() => '')).slice(0, 500)} | ${pedidos.slice(-3)} | ${erros.slice(-3)}`);
  console.log(e.stack.split('\n').find((l) => l.includes('e2e-painel-nuvem')));
}
await browser.close(); servidor.kill(); emu.desligar();
console.log(falhas ? `${falhas} falha(s)` : 'Tudo certo.');
process.exit(falhas ? 1 : 0);
