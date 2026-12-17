// Ponta a ponta de Questão e Correção nos visuais Caderno e Arquipélago (Etapa 2 do V6, parte B1):
// progresso com marcas desenhadas numa linha só, selo da correção colorido (não preto) e sem rolagem lateral.
// Uso: servidor na porta 8080 e  node tests/e2e-questao-visuais.mjs
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
for (const esquema of ['light', 'dark']) {
  for (const v of ['caderno', 'arquipelago']) {
    const P = await novaPessoa(browser, '2027-02-15', { viewport: { width: 360, height: 740 }, colorScheme: esquema });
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
    ok(P.erros.length === 0, `${nome}: sem erros no console ${P.erros.join(' | ')}`);
    await P.ctx.close();
  }
}
await browser.close();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
