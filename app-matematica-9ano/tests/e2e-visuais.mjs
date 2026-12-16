// Ponta a ponta da escolha do visual (Etapa 2 do V6): troca entre Constelação, Caderno e Arquipélago,
// marca <html data-visual>, nome do nível e do mapa, escolha que continua ao reabrir, sem rolagem lateral nem erro.
// Uso: servidor na porta 8080 e  node tests/e2e-visuais.mjs [--fotos]  (fotos em ferramentas/saida/fotos-visuais/)
import { mkdirSync } from 'node:fs';
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const FOTOS = process.argv.includes('--fotos');
const PASTA = new URL('../../ferramentas/saida/fotos-visuais/', import.meta.url).pathname;
if (FOTOS) mkdirSync(PASTA, { recursive: true });
const { ok, estado } = conferidor();
const browser = await chromium.launch();
const TELAS = ['#/home', '#/mapa', '#/loja', '#/perfil', '#/configuracoes', '#/visual'];
const ESPERADO = { ceu: 'Mapa do ano', caderno: 'Sumário', arquipelago: 'Mapa do ano' };
const NIVEL = { ceu: 'Faísca', caderno: 'Rabisco', arquipelago: 'Náufrago' };
const semRolagem = (page) => page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth);

for (const esquema of ['light', 'dark']) {
  const P = await novaPessoa(browser, '2027-02-15', { viewport: { width: 360, height: 740 }, colorScheme: esquema });
  const { page } = P;
  await P.abrir(); await P.cadastrar('Aluno Visual');
  ok(await page.evaluate(() => document.documentElement.dataset.visual) === 'ceu', `${esquema}: começa na Constelação`);
  for (const v of ['caderno', 'arquipelago', 'ceu']) {
    await P.abrir('#/visual');
    await page.click(`[data-vis="${v}"]`);
    ok(await page.evaluate(() => document.documentElement.dataset.visual) === v, `${esquema}: ${v} ativado na hora`);
    for (const tela of TELAS) {
      await P.abrir(tela); await page.waitForTimeout(250);
      ok(await semRolagem(page), `${esquema}, ${v}, ${tela}: sem rolagem para o lado`);
      if (FOTOS) await page.screenshot({ path: `${PASTA}${v}-${tela.slice(2)}-${esquema}.png` });
    }
    await P.abrir('#/mapa');
    ok((await page.textContent('h1')).includes(ESPERADO[v]), `${esquema}, ${v}: o mapa se chama "${ESPERADO[v]}"`);
    const pontos = await page.evaluate(() => ({ mv: document.querySelectorAll('.constelacao .mv').length, estrelas: document.querySelectorAll('.constelacao .estrela__corpo').length }));
    ok(v === 'ceu' ? pontos.estrelas > 0 && pontos.mv === 0 : pontos.mv > 0 && pontos.estrelas === 0, `${esquema}, ${v}: o mapa desenha ${v === 'ceu' ? 'estrelas' : v === 'caderno' ? 'folhas' : 'ilhas'}, não estrelas`);
    await P.abrir('#/home');
    ok((await page.textContent('.lousa')).includes(NIVEL[v]), `${esquema}, ${v}: nível com o nome "${NIVEL[v]}"`);
  }
  await P.abrir('#/visual'); await page.click('[data-vis="arquipelago"]');
  await page.reload(); await page.waitForTimeout(600);
  ok(await page.evaluate(() => document.documentElement.dataset.visual) === 'arquipelago', `${esquema}: a escolha continua ao reabrir o app`);
  ok(P.erros.length === 0, `${esquema}: sem erros no console${P.erros.length ? ': ' + P.erros[0] : ''}`);
  await P.ctx.close();
}
await browser.close();
process.exit(estado.falhas ? 1 : 0);
