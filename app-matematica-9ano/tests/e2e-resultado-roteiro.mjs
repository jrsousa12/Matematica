// Ponta a ponta do Resultado com rolagem automática e vibração (item 9 da lista do professor): as partes entram uma
// por vez, a tela desce até cada uma, o celular vibra e termina nos botões; o baú vem antes; um toque mostra tudo;
// provas, animações desligadas e modo leve ficam sem rolagem.  Uso: servidor na porta 8080.
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-03-01', { viewport: { width: 390, height: 640 } });
const { page } = P;
await page.addInitScript(() => { window.__vibra = []; navigator.vibrate = (p) => { window.__vibra.push([...p].join()); return true; }; });
await P.abrir();
await P.cadastrar('Aluno Roteiro');

const itens = Array.from({ length: 10 }, (_, i) => ({ id: `x${i}`, habilidade: '9N1.5', correta: i !== 3 }));
const resultado = (extra = {}) => ({ tipo: 'missao', primeiraDoDia: true, acertos: 9, total: 10, itens, xp: 120, moedas: 25, streak: 5, nivel: 4,
  subiuNivel: true, dominadas: ['9N1.5'], medalhas: [], badges: [], erradas: ['x3'], ...extra });
const abrirResultado = async (r) => {
  await P.abrir('#/home');
  await P.gravar('config', [{ key: 'ultimo_resultado', value: r }]);
  await page.evaluate(() => { window.__vibra = []; location.hash = '#/resultado'; });
  await page.waitForSelector('.resultado-fim', { state: 'attached' });
};
const esperando = () => page.locator('.recompensa--espera').count();
const rolagem = () => page.evaluate(() => Math.round(scrollY));
const vibracoes = () => page.evaluate(() => window.__vibra);
const acabou = () => page.waitForFunction(() => !document.querySelector('.recompensa--espera'), null, { timeout: 15000 });
const botoesAVista = () => page.$eval('.resultado-fim > a:last-child', (e) => e.getBoundingClientRect().bottom <= innerHeight);

// ---- A sequência inteira
await abrirResultado(resultado());
ok(await esperando() === 4 && await rolagem() === 0, 'começa no topo com as 4 partes guardadas');
await page.waitForFunction(() => window.__vibra.length === 1, null, { timeout: 5000 });
ok(await esperando() === 3, 'as partes entram uma por vez');
await page.waitForTimeout(900);
ok((await page.locator('.indicador strong').allTextContents()).join() === '+120,+25,5', 'os três valores terminam certos');
await acabou();
await page.waitForTimeout(600);
ok((await vibracoes()).join(' | ') === '40,60,40 | 15 | 15', 'uma vibração por parte, nenhuma nos botões');
ok(await rolagem() > 0 && await botoesAVista(), 'a tela desceu sozinha e ficou nos botões');
ok(await page.$eval('#conteudo', (e) => getComputedStyle(e).animationName) === 'none', 'a tela não treme');

// ---- "O que você ganhou": um cartão só, um prêmio por linha, o mais importante primeiro
const premios = async (extra) => { await abrirResultado(resultado(extra)); await page.mouse.click(20, 200); return page.$$eval('#premios li', (l) => l.map((e) => e.dataset.ganho)); };
const cheio = await premios({ medalhas: [{ habilidade: '9N1.4', medalha: 'bronze' }, { habilidade: '9N1.5', medalha: 'prata' }], selos: [{ area: 'N', nivel: 2 }, { area: 'G', nivel: 5 }], badges: ['sequencia_10'] });
ok(cheio.join() === 'nivel,dominada,selo,selo,medalha,conquista', `todos os prêmios numa lista, sem repetir a prata da dominada (${cheio})`);
const lista = await page.innerText('#premios');
ok(['nível 4!', 'Habilidade dominada!', 'Novo selo: Prata em Números', 'Faltam 10 para o selo Ouro.', 'É o maior selo desta área!', 'Medalha de bronze', 'Nova conquista: '].every((x) => lista.includes(x)), 'cada linha diz o que é o prêmio');
ok(await page.locator('#premios .indicador').count() === 3 && await page.locator('.card--destaque').count() === 0, 'os números ficam no mesmo cartão e não sobra cartão solto de prêmio');
await page.waitForFunction(() => [...document.querySelectorAll('#premios img')].every((i) => i.complete && i.naturalWidth > 0));
await page.setViewportSize({ width: 280, height: 640 });
ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'celular de 280 px: nada sai para o lado');
await page.setViewportSize({ width: 390, height: 640 });
const nada = { subiuNivel: false, dominadas: [] };
ok((await premios(nada)).length === 0 && await page.locator('#premios .indicador').count() === 3, 'sem prêmio novo: só os números');
ok((await premios({ ...nada, refazer: true })).length === 0 && await page.locator('#premios').count() === 0, 'refazer erros, sem números e sem prêmio: o cartão não aparece');
ok((await premios({ ...nada, dominadas: ['9N1.5'], repetida: true })).join() === 'dominada' && await page.locator('#premios .indicador').count() === 0, 'sem números, mas com prêmio: só a lista');

// ---- Um toque mostra tudo e para a rolagem
await abrirResultado(resultado());
await page.mouse.click(20, 200);
ok(await esperando() === 0, 'o toque mostra tudo de uma vez');
const parado = await rolagem();
await page.waitForTimeout(2500);
ok(await rolagem() === parado, 'e a tela não rola mais sozinha');

// ---- Sair no meio não rola a outra tela
await abrirResultado(resultado());
await page.evaluate(() => { location.hash = '#/perfil'; });
await page.waitForTimeout(2500);
ok(await rolagem() === 0, 'sair no meio não rola a outra tela');

// ---- Baú primeiro: a sequência só começa depois que ele fecha (missão de verdade, outro aluno)
const Q = await novaPessoa(browser, '2027-03-01', { viewport: { width: 390, height: 640 } });
await Q.abrir();
await Q.cadastrar('Aluno Baú');
await Q.page.click('[data-acao=missao]');
await Q.page.waitForSelector('#comecar');
await Q.page.click('#comecar');
await Q.responderSessao(() => true, { fecharBau: false });
await Q.page.waitForSelector('.bau-tela');
await Q.page.waitForTimeout(2500);
const guardadas = () => Q.page.locator('.recompensa--espera').count();
const total = await Q.page.locator('.tela-ceu > .recompensa').count();
ok(total > 0 && await guardadas() === total && await Q.page.evaluate(() => scrollY) === 0, 'com o baú aberto, a sequência espera');
await Q.page.click('.bau-botao');
await Q.page.click('.bau-premio .botao');
await Q.page.waitForFunction(() => !document.querySelector('.recompensa--espera'), null, { timeout: 15000 });
ok(await Q.page.evaluate(() => scrollY) > 0, 'fechado o baú, a sequência começa e a tela desce');
ok(Q.erros.length === 0, `sem erros na página do baú ${Q.erros.join(' | ')}`);

// ---- Provas, animações desligadas e modo leve
await abrirResultado(resultado({ tipo: 'diagnostica', diagnostica: [], subiuNivel: false, dominadas: [] }));
await page.waitForTimeout(1800);
ok(await rolagem() === 0 && (await vibracoes()).length === 0, 'diagnóstica: sem rolagem e sem vibração');
for (const [nome, chave, valor] of [['animações desligadas', 'animacoes', 'off'], ['modo leve', 'leve', 'on']]) {
  await P.abrir('#/home');
  await P.gravar('config', [{ key: 'ultimo_resultado', value: resultado() }]);
  await page.evaluate(([c, v]) => { document.documentElement.dataset[c] = v; location.hash = '#/resultado'; }, [chave, valor]);
  await page.waitForSelector('.resultado-fim', { state: 'attached' });
  await page.waitForTimeout(1500);
  ok(await esperando() === 0 && await rolagem() === 0, `${nome}: tudo de uma vez, sem rolar`);
  await page.evaluate((c) => { delete document.documentElement.dataset[c]; }, chave);
}

ok(P.erros.length === 0, `sem erros na página ${P.erros.join(' | ')}`);
await browser.close();
process.exit(estado.falhas ? 1 : 0);
