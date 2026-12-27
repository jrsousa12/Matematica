// Ponta a ponta das miniaturas de "Jogos e laboratórios": as duas telas, nos 2 visuais, claro e escuro, celular e tablet.
// Uso (sobe o próprio servidor do app de teste):  node tests/e2e-miniaturas.mjs [--fotos]  (fotos em ferramentas/saida/fotos-miniaturas/)
import { mkdirSync } from 'node:fs';
import { chromium, conferidor, novaPessoa, servirTester } from './auxiliar-e2e.mjs';

const T = await servirTester(8119);
const FOTOS = process.argv.includes('--fotos');
const PASTA = new URL('../../ferramentas/saida/fotos-miniaturas/', import.meta.url).pathname;
if (FOTOS) mkdirSync(PASTA, { recursive: true });
const { ok, estado } = conferidor();
const browser = await chromium.launch();

// Defeitos medidos na tela: desenho sem tamanho, letra fora do desenho, cor sem valor, texto do cartão cortado, rolagem lateral
const defeitos = (page) => page.evaluate(() => {
  const raiz = getComputedStyle(document.documentElement), ruins = [];
  if (document.documentElement.scrollWidth > document.documentElement.clientWidth) ruins.push('rolagem lateral');
  for (const cartao of document.querySelectorAll('.lab-card')) {
    const nome = cartao.dataset.jogo || cartao.dataset.lab, svg = cartao.querySelector('.mini');
    if (!svg) { ruins.push(`${nome}: sem miniatura`); continue; }
    const m = svg.getBoundingClientRect(), c = cartao.getBoundingClientRect();
    if (m.width < c.width - 6 || Math.abs(m.width / m.height - 16 / 9) > 0.05) ruins.push(`${nome}: miniatura ${m.width}x${m.height}`);
    if (cartao.querySelector('.lab-card__texto').getBoundingClientRect().bottom > c.bottom + 1 || cartao.scrollWidth > cartao.clientWidth) ruins.push(`${nome}: texto cortado`);
    for (const t of svg.querySelectorAll('text')) {
      const r = t.getBoundingClientRect();
      if (r.left < m.left || r.right > m.right || Number(t.getAttribute('y')) > 88) ruins.push(`${nome}: letra "${t.textContent}" fora`);
    }
    for (const [, v] of svg.outerHTML.matchAll(/var\((--[\w-]+)\)/g)) if (!raiz.getPropertyValue(v).trim()) ruins.push(`${nome}: cor ${v} sem valor`);
  }
  return ruins;
});

await Promise.all(['light', 'dark'].map(async (esquema) => {
  const P = await novaPessoa(browser, '2027-03-01', { url: T.url, viewport: { width: 360, height: 740 }, colorScheme: esquema });
  const { page } = P;
  await P.abrir(); await P.cadastrar('Aluno Miniatura');
  for (const [rota, total] of [['#/jogos', 6], ['#/jogos/labs', 12], ['#/labs', 12]]) {
    await P.abrir(rota);
    await page.waitForSelector('.lab-card .mini');
    ok(await page.locator('.lab-card .mini').count() === total, `${esquema} ${rota}: ${total} miniaturas`);
    for (const visual of ['ceu', 'arquipelago']) {
      await page.evaluate((v) => { document.documentElement.dataset.visual = v; }, visual);
      for (const largura of [320, 360, 820]) {
        await page.setViewportSize({ width: largura, height: 740 });
        const ruins = await defeitos(page);
        const colunas = await page.evaluate(() => getComputedStyle(document.querySelector('.labs-grade')).gridTemplateColumns.split(' ').length);
        ok(largura < 600 ? colunas === 2 : colunas > 2, `${esquema} ${rota} ${visual} ${largura}px: ${colunas} cartões por linha`);
        ok(ruins.length === 0, `${esquema} ${rota} ${visual} ${largura}px: nada cortado ${ruins.join('; ')}`);
        if (FOTOS && largura !== 320) await page.screenshot({ path: `${PASTA}${rota.slice(2).replace('/', '-')}-${visual}-${largura}-${esquema}.png`, fullPage: true });
      }
    }
    await page.evaluate(() => { document.documentElement.dataset.letra = 'maior'; document.documentElement.dataset.espacamento = 'amplo'; });
    await page.setViewportSize({ width: 360, height: 740 });
    const ruins = await defeitos(page);
    ok(ruins.length === 0, `${esquema} ${rota}: letra maior e espaçamento amplo sem corte ${ruins.join('; ')}`);
    await page.evaluate(() => { delete document.documentElement.dataset.letra; delete document.documentElement.dataset.espacamento; document.documentElement.dataset.visual = 'ceu'; });
  }
  ok(/Cara ou coroa na prática/.test(await page.textContent('[data-lab=sorte]')), `${esquema}: subtítulo novo do Simulador de sorte`);
  await page.click('[data-lab=barras] .mini');
  await page.waitForSelector('.lab-card--ativo[data-lab=barras]').catch(() => {});
  ok(await page.locator('.lab-card--ativo[data-lab=barras]').count() === 1, `${esquema}: tocar no desenho abre o laboratório`);
  ok(P.erros.length === 0, `${esquema}: sem erros ${P.erros.join(' | ')}`);
}));
await browser.close(); T.parar();
console.log(estado.falhas ? `\n${estado.falhas} FALHA(S)` : '\nTudo certo.');
process.exit(estado.falhas ? 1 : 0);
