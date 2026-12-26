// Ponta a ponta da nuvem (Firebase N2): ligar com o código, envio automático, sem internet, recusas e desligamento.
// O banco é o emulador oficial com as regras de verdade (firebase/firestore.rules); só o login é imitado aqui.
// Uso: node tests/e2e-nuvem.mjs [--fotos]   (sobe o próprio app de teste e o emulador; precisa de Java)
import { mkdirSync, readFileSync } from 'node:fs';
import { chromium, conferidor, novaPessoa, servirTester } from './auxiliar-e2e.mjs';
import { ligar, carregarRegras, limpar, entrar, gravar, DONO } from '../../firebase/testes/emulador.mjs';

const { ok, estado } = conferidor();
const FOTOS = process.argv.includes('--fotos') ? new URL('../../ferramentas/saida/fotos-nuvem/', import.meta.url).pathname : null;
if (FOTOS) mkdirSync(FOTOS, { recursive: true });
const [emu, tester, browser] = await Promise.all([ligar(), servirTester(8121), chromium.launch()]);
await carregarRegras(readFileSync(new URL('../../firebase/firestore.rules', import.meta.url), 'utf8')); await limpar();
const EMULADOR = 'http://127.0.0.1:8185/v1/';
const local = (n = 0) => { const d = new Date(Date.now() + n * 86400000 - 3 * 3600000); return d.toISOString().slice(0, 10); };
const HOJE = local();

const P = await novaPessoa(browser, HOJE, { url: tester.url, serviceWorkers: 'block', curiosidade: true, timezoneId: 'America/Sao_Paulo', ...(FOTOS ? { deviceScaleFactor: 2 } : {}) });
const { page, ctx } = P;
await ctx.addInitScript((d) => { for (const k of ['', 'teste_']) localStorage.setItem(`${k}mat9_curiosidade_vista`, d); }, HOJE); // a curiosidade do dia já foi vista
page.setDefaultTimeout(12000);
const pedidos = []; const corpos = [];
let falha = null; // (url) => 'cai' | 'perde' | { status, corpo } | null
let logins = 0;
await ctx.route('**/js/nuvem/config.js', async (r) => {
  const original = await r.fetch();
  await r.fulfill({ contentType: 'text/javascript', body: (await original.text()).replace('teste: null', "teste: { projectId: 'demo-mat9', apiKey: 'AIzaTeste' }") });
});
const CORS = { 'access-control-allow-origin': '*', 'access-control-allow-headers': '*', 'access-control-allow-methods': '*' };
await ctx.route(/googleapis\.com/, async (r) => {
  const q = r.request(); const url = q.url();
  if (q.method() === 'OPTIONS') { await r.fulfill({ status: 204, headers: CORS }); return; }
  pedidos.push(url.replace(/^https:\/\/|\?.*$/g, '')); corpos.push(q.postData() || '');
  const f = falha?.(url);
  if (f === 'cai') { await r.abort(); return; }
  const json = (corpo, status = 200) => r.fulfill({ status, headers: CORS, contentType: 'application/json', body: JSON.stringify(corpo) });
  if (f && f !== 'perde') { await json(f.corpo ?? {}, f.status); return; }
  if (url.includes('accounts:signUp')) { logins += 1; await json({ localId: `cel${logins}`, refreshToken: `cel${logins}`, idToken: entrar(`cel${logins}`, 'anonymous') }); return; }
  if (url.includes('securetoken')) { const uid = new URLSearchParams(q.postData()).get('refresh_token'); await json({ refresh_token: uid, id_token: entrar(uid, 'anonymous') }); return; }
  const resp = await fetch(EMULADOR + url.split('/v1/')[1], { method: q.method(), body: q.postData() ?? undefined, headers: { Authorization: q.headers().authorization } });
  const corpo = await resp.text();
  if (f === 'perde') await r.abort(); else await r.fulfill({ status: resp.status, headers: CORS, contentType: 'application/json', body: corpo });
});

const noBanco = async (caminho) => (await (await fetch(`${EMULADOR}projects/demo-mat9/databases/(default)/documents/${caminho}`, { headers: { Authorization: `Bearer ${DONO}` } })).json()).fields;
const convite = (cod, aluno, dias = 30) => gravar(DONO, [`convites/${cod}`, { turma: '9A-2027', aluno, criado_em: new Date(), expira_em: new Date(Date.now() + dias * 86400000), usado_por: null, usado_em: null }]);
const COD = 'K7MP-X4TR-9BWE-3HQD';
const titulo = (t) => page.waitForFunction((x) => document.querySelector('#conteudo h1')?.textContent === x, t);
const cartao = (re) => page.waitForFunction((r) => new RegExp(r).test(document.querySelector('#estado-nuvem')?.innerText), re.source);
const rota = (h) => page.evaluate((x) => { location.hash = `#/${x}`; }, h);
const texto = (s) => page.locator(s).innerText();
const nuvem = async () => (await P.ler('config', 'nuvem'))?.value;
const foto = async (nome) => { if (!FOTOS) return; for (const t of ['light', 'dark']) { await page.emulateMedia({ colorScheme: t }); await page.waitForTimeout(250); await page.screenshot({ path: `${FOTOS}${nome}-${t}.png` }); } await page.emulateMedia({ colorScheme: 'light' }); };
const tentar = async (cod) => { await page.fill('#codigo-ligar', cod); await page.click('#form-ligar [type=submit]'); };
const estudou = (id, dia) => P.gravar('respostas', [{ id, sessao_id: `s-${id}`, questao_id: 'b01_q01', habilidade: '9N1.5', tipo: 'multipla_escolha', origem: 'missao', resposta: 'B', correta: true, tempo_seg: 9, respondida_em: `${dia}T10:00:00-03:00` }]);

try {
  await convite(COD, '7'); await convite('AAAA-BBBB-CCCC-DDDD', '8', -1); await convite('EEEE-FFFF-GGGG-HHHH', '7');
  await P.abrir(); await P.cadastrar('Ana Nomeúnico');
  ok(pedidos.length === 0, 'sem código, nada sai do celular');
  for (const [i, n] of [-3, -2, -1].entries()) await estudou(`r${i}`, local(n));

  // Perfil e campo do código
  await rota('perfil'); await page.waitForSelector('#cartao-ligar');
  ok(await page.locator('#exportar').isVisible(), 'o envio por arquivo continua no Perfil');
  await page.locator('#cartao-ligar').scrollIntoViewIfNeeded(); await foto('1-perfil');
  await page.click('#cartao-ligar a'); await titulo('Digite o seu código'); await foto('2-digitar');
  ok(await page.locator('#form-ligar button').isDisabled(), 'Continuar espera o código completo');
  await page.locator('#form-ligar').evaluate((f) => f.requestSubmit()); // Enter com o código incompleto não faz nada
  await page.locator('#codigo-ligar').pressSequentially('k7mpx');
  ok(await page.inputValue('#codigo-ligar') === 'K7MP-X' && /Faltam 11/.test(await texto('#ajuda-ligar')), 'os traços entram sozinhos e o app conta o que falta');
  await page.fill('#codigo-ligar', `Oi! Seu código: ${COD}. Até mais`);
  ok(await page.inputValue('#codigo-ligar') === COD, 'colar a mensagem inteira acha o código');

  // Falhas antes de ligar: o código não é gasto
  falha = () => 'cai'; await ctx.setOffline(true); await page.click('#form-ligar [type=submit]'); await titulo('Sem internet agora'); ok(await page.locator('.ligar__astro svg').count() === 1, 'o astronauta aparece mesmo sem internet'); await foto('3-sem-internet'); await ctx.setOffline(false);
  falha = () => ({ status: 503 }); await page.click('#form-ligar [type=submit]'); await titulo('Não deu para ligar agora');
  falha = null; await tentar('AAAA-BBBB-CCCC-DDDD'); await titulo('Esse código não abriu'); await foto('4-recusado');
  ok(await page.getAttribute('#codigo-ligar', 'aria-invalid') === 'true', 'código vencido é recusado, com o campo marcado');
  await tentar('ZZZZ-ZZZZ-ZZZZ-ZZZZ'); await titulo('Esse código não abriu');
  ok(logins === 1, 'tentar vários códigos usa um login só');

  // De outra pessoa: não gasta
  await tentar(COD); await titulo('Este é você?'); await foto('5-conferir');
  ok(/Turma 9A[\s\S]*Número 7/.test(await texto('.ligar__quem')), 'mostra a turma e o número da chamada');
  await page.click('#nao-sou'); await titulo('Tudo bem, nada foi ligado');
  ok((await noBanco(`convites/${COD}`)).usado_por.nullValue === null, '"Não sou eu" não gasta o código');
  await page.click('#outro-codigo'); await titulo('Digite o seu código');

  // A internet cai logo depois de gravar: tentar de novo com o mesmo código funciona
  await tentar(COD); await titulo('Este é você?');
  let comitou = false;
  falha = (u) => { if (u.endsWith(':commit')) { comitou = true; return 'perde'; } return comitou ? 'cai' : null; };
  await page.click('#sou-eu'); await titulo('Não deu para ligar agora');
  falha = null; await page.click('#form-ligar [type=submit]'); await titulo('Este é você?');
  await page.click('#sou-eu'); await titulo('Celular ligado!'); await foto('6-ligado');
  ok(/foi enviado/.test(await texto('.ligar__lista')), 'o que já estava no celular foi no primeiro envio');
  const uid = (await nuvem()).uid;
  ok((await noBanco(`convites/${COD}`)).usado_por.stringValue === uid, 'o código ficou gasto por este celular');

  const A = 'turmas/9A-2027/alunos/7';
  ok(JSON.parse((await noBanco(`${A}/dias/${local(-2)}`)).respostas.stringValue)[0].id === 'r1', 'cada dia de estudo tem o seu pacote');
  ok(Boolean((await noBanco(A)).progresso.mapValue.fields.xp_total), 'a situação do aluno chegou');
  ok(!corpos.some((c) => /Nomeúnico/.test(c)), 'o nome não sai do celular em nenhum pedido');

  // Perfil ligado; terminar uma prática envia sozinho
  await page.click('.ligar a.botao'); await cartao(/Enviado hoje/); await page.locator('#cartao-nuvem').scrollIntoViewIfNeeded(); await foto('7-enviado');
  ok(/Turma 9A, número 7/.test(await texto('#estado-nuvem')), 'o Perfil mostra a turma e o número');
  await rota('ligar'); await page.waitForSelector('#cartao-nuvem'); ok(true, 'celular já ligado não volta à tela do código');
  await rota('home'); await page.click('[data-acao=missao]'); await page.click('#comecar'); await page.waitForSelector('[data-formato]'); await P.responderSessao();
  await page.waitForFunction(() => location.hash.includes('resultado'));
  let hoje; for (let i = 0; i < 60 && !hoje; i++) { await page.waitForTimeout(250); hoje = await noBanco(`${A}/dias/${HOJE}`); }
  ok(JSON.parse(hoje.sessoes.stringValue).length === 1 && JSON.parse(hoje.respostas.stringValue).length > 0, 'terminar a missão envia o dia sozinho');

  // Nada mudou: abrir o app não gasta gravação
  await P.abrir(); await rota('perfil'); await cartao(/Enviado hoje/); await page.waitForTimeout(500);
  const gravacoes = () => pedidos.filter((u) => u.endsWith(':commit')).length;
  const antes = gravacoes(); await P.abrir(); await page.waitForTimeout(800);
  ok(gravacoes() === antes, 'sem novidade, nenhum envio');

  // Sem internet: guarda; voltou: vai sozinho
  falha = () => 'cai'; await ctx.setOffline(true); await estudou('r8', local(-5)); await rota('mapa'); await rota('perfil'); await cartao(/1 dia guardado/); await foto('8-guardado');
  await page.click('#enviar-agora'); await cartao(/1 dia guardado[\s\S]*Tentar agora/);
  await estudou('r9', local(-6)); await rota('mapa'); await rota('perfil'); await cartao(/2 dias guardados/);
  falha = null; await ctx.setOffline(false); await cartao(/Enviado hoje/);
  ok(Boolean(await noBanco(`${A}/dias/${local(-6)}`)), 'a internet voltou e o que estava guardado foi sozinho');

  // Um dia que o banco recusa (data no futuro) não segura os outros
  await estudou('r10', local(5)); await estudou('r11', local(-7)); await rota('mapa'); await rota('perfil'); await cartao(/2 dias guardados/);
  await page.click('#enviar-agora'); await cartao(/1 dia guardado/);
  ok(Boolean(await noBanco(`${A}/dias/${local(-7)}`)), 'um dia recusado não impede os outros');
  await page.evaluate((b) => new Promise((res) => { const q = indexedDB.open(b); q.onsuccess = () => { const t = q.result.transaction('respostas', 'readwrite'); t.objectStore('respostas').delete('r10'); t.oncomplete = res; }; }), 'app_matematica_9ano_teste');

  // Serviço com defeito não desliga ninguém; login encerrado desliga
  await estudou('r12', local(-8)); falha = (u) => (u.includes('securetoken') ? { status: 400, corpo: { error: { message: 'API key not valid' } } } : null);
  await P.abrir(); await rota('perfil'); await cartao(/1 dia guardado/);
  ok((await nuvem()).estado === 'ligado', 'erro do serviço não desliga o celular');
  falha = null; await P.abrir(); await rota('perfil'); await cartao(/Enviado hoje/);

  // O professor desliga o celular
  await gravar(DONO, [`vinculos/${uid}`, null]); await estudou('r13', local(-9)); await P.abrir(); await rota('perfil'); await cartao(/não está mais ligado/); await foto('9-desligado');
  ok(!(await noBanco(`${A}/dias/${local(-9)}`)), 'desligado: o banco não recebe mais nada');
  await page.click('#estado-nuvem a'); await titulo('Digite o seu código');
  falha = (u) => (u.includes('securetoken') ? { status: 400, corpo: { error: { message: 'USER_NOT_FOUND' } } } : null);
  await P.abrir('#/ligar'); await titulo('Digite o seu código'); await tentar('EEEE-FFFF-GGGG-HHHH'); await titulo('Este é você?');
  ok(logins === 2, 'login encerrado: o app cria outro');
  const commits = gravacoes(); falha = (u) => (u.endsWith(':commit') && gravacoes() > commits + 1 ? 'cai' : null);
  await page.click('#sou-eu'); await titulo('Celular ligado!');
  ok(/assim que a internet deixar/.test(await texto('.ligar__lista')), 'ligou, mas o envio falhou: a tela não diz que foi');
  falha = null; await P.abrir(); await rota('perfil'); await cartao(/Enviado hoje/);
  ok(Boolean(await noBanco(`${A}/dias/${local(-9)}`)), 'com o código novo, vai tudo o que faltava');

  await rota('sobre/privacidade'); await page.waitForFunction(() => /O nome não vai/.test(document.querySelector('#conteudo').innerText)); ok(true, 'a tela de privacidade explica o envio');
  ok(!JSON.stringify(await page.evaluate(async () => { const m = await import('./js/export/snapshot.js'); return m.gerarSnapshot(); })).includes(`"${(await nuvem()).renovar}"`), 'o acesso à nuvem não vai no arquivo de exportação');
  // Zerar no meio não traz a ligação de volta
  await page.evaluate(async () => { const z = await import('./js/db/zerar.js'); await z.zerarProgresso(); const r = await import('./js/db/nuvem-repo.js'); await r.mudarNuvem('cel2', { estado: 'ligado' }); });
  ok(!(await nuvem()), 'zerar o progresso apaga a ligação');

  // Sem projeto configurado (como está hoje): nada muda para o aluno
  await ctx.unroute('**/js/nuvem/config.js'); const n = pedidos.length;
  await P.abrir(); await P.cadastrar('Bia'); await rota('perfil'); await page.waitForSelector('#exportar');
  ok(await page.locator('#cartao-ligar, #cartao-nuvem').count() === 0 && pedidos.length === n, 'sem projeto do Firebase: nenhum cartão novo e nenhum pedido');
  await rota('ligar'); await page.waitForFunction(() => location.hash === '#/perfil'); ok(true, 'a tela do código não abre sem projeto');
  const graves = P.erros.filter((e) => !/Failed to load resource|ERR_|reading 'update'/.test(e)); // 'update': o service worker fica bloqueado neste teste
  ok(graves.length === 0, `sem erros na página ${graves.join(' | ')}`);
} catch (e) {
  ok(false, `parou: ${e.message.split('\n')[0]} | tela: ${(await page.locator('#conteudo').innerText().catch(() => '')).slice(0, 200)} | ${pedidos.slice(-4)} | ${P.erros.slice(-3)}`);
  console.log(e.stack.split('\n').find((l) => l.includes('e2e-nuvem')));
}
await browser.close(); tester.parar(); emu.desligar();
console.log(estado.falhas ? `${estado.falhas} falha(s)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
