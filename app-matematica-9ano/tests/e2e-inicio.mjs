// Ponta a ponta do acabamento da tela Início (29/12/2026): a barra de cima para abaixo da faixa de teste ao rolar, o nível
// aparece uma vez só, os stories ficam no centro quando são poucos, "Continue de onde parou" tem o botão no cartão
// e a fala do astronauta passa por cima dos outros itens, sem deixar vazio. Sobe o próprio servidor do app de teste.
// Uso: node tests/e2e-inicio.mjs [--fotos]  (fotos em ferramentas/saida/fotos-inicio/)
import { mkdirSync } from 'node:fs';
import { chromium, conferidor, novaPessoa, servirTester } from './auxiliar-e2e.mjs';

const T = await servirTester(8098);
const FOTOS = process.argv.includes('--fotos');
const PASTA = new URL('../../ferramentas/saida/fotos-inicio/', import.meta.url).pathname;
if (FOTOS) mkdirSync(PASTA, { recursive: true });
const { ok, estado } = conferidor();
const browser = await chromium.launch();
const caixa = (page, sel) => page.evaluate((s) => { const r = document.querySelector(s).getBoundingClientRect();
  return { x: r.left, y: r.top, dir: r.right, fim: r.bottom, meio: (r.left + r.right) / 2 }; }, sel);

for (const [largura, esquema] of [[320, 'light'], [384, 'dark']]) {
  const P = await novaPessoa(browser, '2027-03-03', { url: T.url, viewport: { width: largura, height: 800 }, colorScheme: esquema });
  const { page } = P;
  const nome = `${largura} px`;
  const foto = async (n) => { if (FOTOS) await page.screenshot({ path: `${PASTA}${n}-${largura}.png` }); };
  await P.abrir(); await P.cadastrar('Ana Teste'); await P.abrir('#/home');
  await page.waitForSelector('.missoes-cartao');

  // Nível uma vez só, na mesma linha do XP
  ok(await page.evaluate(() => (document.body.innerText.match(/Nível 15/g) || []).length) === 1, `${nome}: o nível aparece uma vez só`);
  const nivel = await caixa(page, '.pilula--nivel'), xp = await caixa(page, '.pilula--xp');
  ok(Math.abs((nivel.y + nivel.fim) - (xp.y + xp.fim)) < 6 && nivel.dir <= xp.x, `${nome}: nível e XP na mesma linha`);
  ok(await page.locator('.trilha-topo__nota .pilula--chama').count() === 1, `${nome}: os dias ficam junto do aviso da sequência`);

  // Fala do astronauta: por cima dos outros itens, sem reservar espaço; a trilha começa logo abaixo das missões
  const missoes = await caixa(page, '.missoes-cartao'), fala = await caixa(page, '.fala'), balao = await caixa(page, '.no__balao-miolo');
  ok(balao.y >= missoes.fim + 6 && balao.y <= missoes.fim + 30, `${nome}: a trilha começa logo abaixo das missões, sem vazio (${Math.round(balao.y - missoes.fim)} px)`);
  ok(fala.fim <= balao.y + 1, `${nome}: a fala não encosta no botão da bolinha`);

  // Ao rolar, a barra de cima para logo abaixo da faixa vermelha (que cabe em uma linha)
  await page.evaluate(() => scrollTo(0, 500)); await page.waitForTimeout(200);
  const faixa = await caixa(page, '.faixa-teste'), topo = await caixa(page, '.app-topo');
  ok(faixa.y === 0 && Math.abs(topo.y - faixa.fim) < 1, `${nome}: a barra de cima não entra por baixo da faixa`);
  ok(faixa.fim < 34, `${nome}: a faixa de teste cabe em uma linha (${Math.round(faixa.fim)} px)`);
  await foto('rolada');

  // Sessão aberta: o cartão tem o próprio botão e volta para a questão
  await page.evaluate(() => document.querySelector('.no__balao').click());
  await page.waitForSelector('.card--questao');
  await page.evaluate(() => { location.hash = '#/home'; });
  await page.waitForSelector('.trilha-momento .botao');
  await page.evaluate(() => scrollTo(0, 0));

  // Stories: poucos no centro; muitos começam na borda e rolam
  const fileira = await page.evaluate(() => {
    const f = document.querySelector('.stories'), um = f.querySelector('.story');
    const medir = (n) => { f.replaceChildren(...Array.from({ length: n }, () => um.cloneNode(true)));
      const c = f.getBoundingClientRect(), a = f.firstElementChild.getBoundingClientRect(), z = f.lastElementChild.getBoundingClientRect();
      return { esquerda: a.left - c.left, direita: c.right - z.right }; };
    const muitos = medir(7), dois = medir(2);
    return { muitos, dois };
  });
  ok(Math.abs(fileira.dois.esquerda - fileira.dois.direita) < 2, `${nome}: dois stories ficam no centro`);
  ok(fileira.muitos.esquerda >= 0 && fileira.muitos.esquerda < 6, `${nome}: com muitos, o primeiro continua à vista`);
  await foto('alto');
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${nome}: nada vaza para o lado`);

  await page.click('.trilha-momento .botao');
  await page.waitForSelector('.card--questao');
  ok(true, `${nome}: "Continuar" do cartão abre a questão`);
  ok(P.erros.length === 0, `${nome}: sem erros no console ${P.erros.join(' | ')}`);
  await P.ctx.close();
}

await browser.close(); T.parar();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
