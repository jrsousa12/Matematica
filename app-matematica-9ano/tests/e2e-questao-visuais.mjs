// Ponta a ponta de Questão, Correção, Resultado e Lição nos visuais Caderno e Arquipélago (Etapa 2 do V6, partes B1 e B2):
// progresso com marcas desenhadas numa linha só, selo da correção colorido (não preto), desenho do topo do Resultado,
// texto dos cartões sem a cor branca do mar e progresso da lição desenhado; sem rolagem lateral.
// Uso (sobe o próprio servidor do app de teste):  node tests/e2e-questao-visuais.mjs
import { readFileSync } from 'node:fs';
import { chromium, conferidor, novaPessoa, servirTester } from './auxiliar-e2e.mjs';

// Caderno e Arquipélago só existem no app de teste (repaginação P1e).
const T = await servirTester(8096);

const licao = JSON.parse(readFileSync(new URL('../../conteudo-2027/licoes/9N1.5.json', import.meta.url))).find((l) => l.id === '9N1.5_l01');

const { ok, estado } = conferidor();
const browser = await chromium.launch();
for (const esquema of ['light', 'dark']) {
  for (const v of ['caderno', 'arquipelago']) {
    const P = await novaPessoa(browser, '2027-02-15', { url: T.url, viewport: { width: 360, height: 740 }, colorScheme: esquema });
    const { page } = P;
    await P.abrir(); await P.cadastrar('Aluno Questão');
    await P.abrir('#/visual'); await page.click(`[data-vis="${v}"]`);
    await P.abrir('#/home'); await page.click('[data-acao=missao]');
    await page.waitForSelector('#comecar'); await page.click('#comecar');
    await page.waitForSelector('[data-formato]');
    const nome = `${esquema}, ${v}`;
    ok(await page.locator('.pontos span').count() === 8, `${nome}: 8 marcas de progresso`);
    ok(await page.locator('.pontos .atual svg').count() === 1, `${nome}: a atual tem desenho próprio (lápis ou barquinho)`);
    const caixa = await page.evaluate(() => { const r = document.querySelector('.pontos').getBoundingClientRect(); return r.height; });
    ok(caixa < 40, `${nome}: o progresso cabe numa linha só (${Math.round(caixa)} px)`);
    await P.responder(false); await page.waitForSelector('#proxima');
    const selo = await page.evaluate(() => {
      const c = document.querySelector('.feedback__selo circle');
      return c ? getComputedStyle(c).fill : '';
    });
    ok(selo && selo !== 'rgb(0, 0, 0)', `${nome}: selo do erro colorido (${selo})`);
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `${nome}: sem rolagem para o lado`);
    // Resultado: desenho do topo, uma marca desenhada por questão e cartões com texto escuro
    await page.click('#proxima'); await P.responderSessao();
    await page.waitForSelector('.rv');
    ok(await page.locator(`.rv--${v === 'caderno' ? 'caderno' : 'ilha'}`).count() === 1, `${nome}: Resultado com desenho próprio no topo`);
    ok(await page.locator('.tela-ceu > .pilha-sm .pontos span svg').count() === 8, `${nome}: Resultado com as 8 marcas desenhadas`);
    const cor = await page.evaluate(() => getComputedStyle([...document.querySelectorAll('.card.pilha-sm p')].at(-1) || document.body).color);
    ok(cor !== 'rgb(255, 255, 255)', `${nome}: texto dos cartões não fica branco (${cor})`);
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth), `${nome}: Resultado sem rolagem para o lado`);
    // Lição: progresso desenhado (atual e feitas)
    await P.gravar('licoes_hab', [licao]);
    await P.abrir(`#/licao/${licao.id}`); await page.waitForSelector('.tela-licao');
    await P.fecharBaus(); // abrir a lição pode fechar a 3ª missão do dia (baú grande)
    ok(await page.locator('.licao .pontos .atual svg').count() === 1, `${nome}: Lição mostra a tela atual desenhada`);
    await page.click('#avancar'); await page.waitForTimeout(200);
    ok(await page.locator('.licao .pontos .feito svg').count() === 1, `${nome}: Lição marca a tela já vista`);
    ok(P.erros.length === 0, `${nome}: sem erros no console ${P.erros.join(' | ')}`);
    await P.ctx.close();
  }
}
await browser.close(); T.parar();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
