// Ponta a ponta dos stories da Início (P3g): fileira (instalar primeiro, rodízio por dia, vistos), visor (barrinhas, toque, teclado,
// pausa, avanço de 10 s, deslizar para baixo, foco), ação e link do fim, iPhone e "reduzir movimento".
// Uso: servidor na porta 8080 e  node tests/e2e-stories.mjs
import { chromium, conferidor, novaPessoa, acionarStory } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const ids = (page) => page.$$eval('.stories [data-story]', (bs) => bs.map((b) => b.dataset.story));
const largura = (page, i) => page.$eval(`.sv__barras i:nth-child(${i}) b`, (b) => parseFloat(b.style.width) || 0);

// ---- Aluno novo, 1/3: fileira e visor
const P = await novaPessoa(browser, '2027-03-01');
const { page } = P;
await P.abrir(); await P.cadastrar('Aluno Story');
await P.abrir('#/inicio');
ok(await page.locator('.stories[role="list"]').count() === 1, 'a Início tem a fileira de stories');
let lista = await ids(page);
ok(lista[0] === 'instalar', `instalar é sempre o primeiro (${lista.slice(0, 3)})`);
ok((await page.locator('[data-story="instalar"]').getAttribute('aria-label')).includes('Instale o app, não visto'), 'cada bolinha tem nome e estado para o leitor de tela');
ok(await page.locator('.stories').evaluate((e) => e.scrollWidth >= e.clientWidth) && await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'a fileira não cria rolagem lateral na página');

await page.click('[data-story="instalar"]');
// "Segurar" pausa o story: sem isso ele fecha sozinho aos 10 s e, em máquina lenta, some no meio da conferência.
await page.locator('.sv__lado--dir').dispatchEvent('pointerdown');
ok(await page.locator('.sv[role="dialog"][aria-modal="true"]').count() === 1, 'tocar abre o visor como diálogo');
ok(await page.evaluate(() => document.activeElement.className) === 'sv__fechar', 'o foco vai para o botão de fechar');
ok(await page.locator('.sv__barras i').count() === 1 && (await page.textContent('.sv__corpo h2')).length > 5, 'uma barrinha e o título do slide');
ok(await page.locator('button.sv__cta:visible').innerText() === 'INSTALAR' || (await page.locator('button.sv__cta:visible').textContent()) === 'Instalar', 'o botão de ação aparece no último slide');
ok(await page.locator('.sv__depois:visible').count() === 1, 'instalar tem "Agora não"');
ok(await page.evaluate(() => document.body.classList.contains('sv-aberto')), 'a página de trás não rola');
// foco preso
let preso = true;
for (let i = 0; i < 7; i++) { await page.keyboard.press('Tab'); preso = preso && await page.evaluate(() => !!document.activeElement.closest('.sv')); }
ok(preso, 'Tab não sai do visor');
await page.keyboard.press('Escape');
ok(await page.locator('.sv').count() === 0, 'Esc fecha o visor');
// a fileira é redesenhada (lê o banco) antes de devolver o foco: espera por ele
await page.waitForFunction(() => document.activeElement?.dataset.story === 'instalar', null, { timeout: 5000 }).catch(() => {});
ok(await page.evaluate(() => document.activeElement.dataset.story) === 'instalar', 'o foco volta para a bolinha');
// Tela que termina de carregar depois do toque não rouba o foco (as missões chegam atrasadas de propósito).
await page.evaluate(async () => {
  const { renderizar } = await import('./js/router.js');
  const antiga = document.getElementById('conteudo');
  // focar assim que a fileira nova é desenhada, antes de a Início acabar de buscar as missões
  const olho = new MutationObserver(() => {
    const b = !antiga.isConnected && document.querySelector('[data-story="instalar"]');
    if (b) { olho.disconnect(); b.focus(); }
  });
  olho.observe(document.body, { childList: true, subtree: true });
  const espera = renderizar();
  await espera;
});
ok(await page.evaluate(() => document.activeElement.dataset.story) === 'instalar', 'a tela que termina de carregar não tira o foco de onde o aluno está');
lista = await ids(page);
ok(lista[0] === 'instalar' && await page.locator('[data-story="instalar"]').evaluate((b) => b.classList.contains('story--visto')), 'instalar visto continua em primeiro, mas cinza');
ok((await page.locator('[data-story="instalar"]').getAttribute('aria-label')).endsWith('visto'), 'o nome diz "visto"');
const segundo = lista[1];
ok(segundo && !(await page.locator(`[data-story="${segundo}"]`).evaluate((b) => b.classList.contains('story--visto'))), 'os outros continuam coloridos');
await page.click(`[data-story="${segundo}"]`); await page.click('.sv__fechar');
lista = await ids(page);
ok(lista.at(-1) === segundo, 'o story visto vai para o fim da fileira');
await P.abrir('#/inicio');
ok(lista.join() === (await ids(page)).join() && await page.locator(`[data-story="${segundo}"].story--visto`).count() === 1, 'os vistos do dia ficam gravados ao reabrir');

// ---- Deslizar para baixo fecha
await page.click('[data-story="instalar"]');
await page.mouse.move(195, 200); await page.mouse.down(); await page.mouse.move(195, 420, { steps: 5 }); await page.mouse.up();
ok(await page.locator('.sv').count() === 0, 'deslizar para baixo fecha o visor');

// ---- Instalar: sem pedido do navegador diz onde fica no menu; com o pedido, abre a instalação
await page.click('[data-story="instalar"]'); await page.click('button.sv__cta:visible');
await page.waitForSelector('.aviso-toast');
ok((await page.textContent('.aviso-toast')).includes('menu do navegador'), 'instalar sem o pedido do navegador: o aviso diz onde fica no menu');
await page.evaluate(() => {
  const ev = new Event('beforeinstallprompt', { cancelable: true });
  ev.prompt = () => { window.__pediu = true; };
  ev.userChoice = Promise.resolve({ outcome: 'dismissed' });
  dispatchEvent(ev);
});
await page.click('[data-story="instalar"]'); await page.click('button.sv__cta:visible'); await page.waitForTimeout(200);
ok(await page.evaluate(() => window.__pediu) === true, 'instalar com o pedido do navegador: abre a janela de instalação');

// ---- Ação do fim: desafio leva à questão; "Agora não" tira o instalar
await acionarStory(page, 'desafio');
await page.waitForURL(/pratica/, { timeout: 10000 }).catch(() => {}); // computador cheio demora mais
ok(page.url().includes('pratica'), 'o botão do story do desafio começa o desafio');
await P.abrir('#/inicio');
await page.click('[data-story="instalar"]'); await page.click('.sv__depois');
ok(await page.locator('[data-story="instalar"]').count() === 0 && (await ids(page))[0] !== 'instalar', '"Agora não" tira o instalar da fileira');
await P.abrir('#/inicio');
ok(await page.locator('[data-story="instalar"]').count() === 0, 'e ele não volta ao reabrir');

// ---- Dia com exportação (9 dias depois): vários slides, link, vermelho e rodízio
await P.dia('2027-03-10'); await P.abrir('#/inicio');
const listaDia10 = await ids(page);
ok(listaDia10.includes('exportar') && await page.locator('[data-story="exportar"].story--acao').count() === 1, 'depois de 7 dias aparece "Hora de exportar" com anel vermelho');
await P.dia('2027-03-11'); await P.abrir('#/inicio');
const listaDia11 = await ids(page);
ok(listaDia10.length > 2 && listaDia10[1] !== listaDia11[1], `depois do instalar, o primeiro muda de um dia para o outro (${listaDia10[1]} → ${listaDia11[1]})`);
await page.click('[data-story="exportar"]');
ok(await page.locator('.sv__barras i').count() === 2 && await page.locator('.sv__cta:visible').count() === 0, 'dois slides: o botão só aparece no último');
await page.keyboard.press('ArrowRight');
ok(await largura(page, 1) === 100 && await page.locator('.sv__cta:visible').count() === 1, 'avançar enche a barra e mostra o botão');
await page.keyboard.press('ArrowLeft');
ok((await page.textContent('.sv__sub')) === '1 de 2', 'a seta para a esquerda volta');
await page.locator('.sv__lado--dir').click();
ok((await page.textContent('.sv__sub')) === '2 de 2', 'tocar na metade direita avança');
await page.locator('.sv__lado--esq').click();
ok((await page.textContent('.sv__sub')) === '1 de 2', 'tocar na metade esquerda volta');
await page.keyboard.press('ArrowRight');
await page.locator('a.sv__cta:visible').click();
await page.waitForFunction(() => location.hash.endsWith('/perfil') && !document.querySelector('.sv'), null, { timeout: 8000 }).catch(() => {}); // espera a troca, não um tempo fixo
ok(page.url().endsWith('#/perfil') && await page.locator('.sv').count() === 0, 'o link do fim leva a exportar e fecha o visor');
ok(P.erros.length === 0, `sem erros no console (${P.erros.slice(0, 2)})`);

// ---- iPhone: 2 slides sem botão, avanço sozinho a cada 10 s e pausa ao segurar
const I = await novaPessoa(browser, '2027-03-01', { userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1', hasTouch: true });
await I.abrir(); await I.cadastrar('Aluno Iphone'); await I.abrir('#/inicio');
await I.page.click('[data-story="instalar"]');
ok(await I.page.locator('.sv__barras i').count() === 2 && (await I.page.textContent('.sv__corpo h2')) === 'Fica na tela do celular', 'iPhone: dois slides');
await I.page.waitForTimeout(3000);
const w1 = await largura(I.page, 1);
ok(w1 > 15 && w1 < 45, `a barra anda com o tempo (${Math.round(w1)}% aos 3 s)`);
const esq = await I.page.locator('.sv__lado--esq').boundingBox();
await I.page.mouse.move(esq.x + 40, esq.y + 100); await I.page.mouse.down();
await I.page.waitForTimeout(500);
const pa = await largura(I.page, 1); await I.page.waitForTimeout(1800);
const pb = await largura(I.page, 1);
ok(Math.abs(pb - pa) < 3, `segurar pausa a barra (${Math.round(pa)}% → ${Math.round(pb)}%)`);
await I.page.mouse.up();
ok((await I.page.textContent('.sv__sub')) === '1 de 2', 'soltar depois de segurar não muda de slide');
await I.page.waitForTimeout(9200);
ok((await I.page.textContent('.sv__sub')) === '2 de 2' && (await I.page.textContent('.sv__corpo h2')) === 'Como instalar', 'depois de 10 s passa sozinho para o próximo');
ok(await I.page.locator('.sv__cta:visible').count() === 0, 'iPhone: o último slide ensina o caminho e não tem botão');
await I.page.waitForTimeout(10500);
ok(await I.page.locator('.sv').count() === 0, 'no fim do último slide o visor fecha sozinho');
await I.ctx.close();

// ---- Reduzir movimento: nada anda sozinho
const R = await novaPessoa(browser, '2027-03-01', { reducedMotion: 'reduce' });
await R.abrir(); await R.cadastrar('Aluno Calmo'); await R.abrir('#/inicio');
await R.page.click('[data-story="instalar"]');
ok(await largura(R.page, 1) === 100, 'reduzir movimento: a barra já nasce cheia');
await R.page.waitForTimeout(10600);
ok(await R.page.locator('.sv').count() === 1, 'reduzir movimento: o story não passa sozinho');
await R.ctx.close();

// ---- Tablet e computador: o visor continua legível e dentro da tela
for (const [nome, w, h] of [['tablet', 820, 1100], ['computador', 1280, 800]]) {
  await P.page.setViewportSize({ width: w, height: h });
  await P.dia('2027-03-11'); await P.abrir('#/inicio');
  await P.page.click('[data-story="exportar"]');
  const caixa = await P.page.locator('.sv__corpo').boundingBox();
  ok(caixa.x >= 0 && caixa.x + caixa.width <= w && await P.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${nome}: o visor cabe na tela`);
  await P.page.keyboard.press('Escape');
}

await browser.close();
console.log(estado.falhas ? `\n${estado.falhas} falha(s)` : '\nTodos os testes passaram');
process.exit(estado.falhas ? 1 : 0);
