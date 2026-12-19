// Ponta a ponta da escolha do visual (Etapa 2 do V6): troca entre Constelação, Caderno e Arquipélago,
// marca <html data-visual>, nome do nível e do mapa, escolha que continua ao reabrir, sem rolagem lateral nem erro.
// Uso (sobe o próprio servidor do app de teste):  node tests/e2e-visuais.mjs [--fotos]  (fotos em ferramentas/saida/fotos-visuais/)
import { mkdirSync } from 'node:fs';
import { chromium, conferidor, novaPessoa, servirTester } from './auxiliar-e2e.mjs';

// Caderno e Arquipélago só existem no app de teste (repaginação P1e).
const T = await servirTester(8095);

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
  const P = await novaPessoa(browser, '2027-02-15', { url: T.url, viewport: { width: 360, height: 740 }, colorScheme: esquema });
  const { page } = P;
  await P.abrir(); await P.cadastrar('Aluno Visual');
  ok(await page.evaluate(() => document.documentElement.dataset.visual) === 'ceu', `${esquema}: começa na Constelação`);
  await P.abrir('#/home'); await page.waitForTimeout(250);
  ok(await page.locator('[data-aviso-visuais] figure').count() === 3, `${esquema}: aviso "Novos visuais" na Início com as 3 prévias`);
  ok(await semRolagem(page), `${esquema}: aviso sem rolagem para o lado`);
  if (FOTOS) await page.screenshot({ path: `${PASTA}aviso-novos-visuais-${esquema}.png` });
  if (esquema === 'light') {
    await page.click('[data-aviso-visuais-dispensa]');
    ok(await page.locator('[data-aviso-visuais]').count() === 0, 'light: "Agora não" tira o aviso');
  } else {
    await page.click('[data-aviso-visuais-conhecer]'); await page.waitForTimeout(250);
    ok(page.url().endsWith('#/visual'), 'dark: "Conhecer" abre a escolha do visual');
  }
  await page.reload(); await P.abrir('#/home'); await page.waitForTimeout(250);
  ok(await page.locator('[data-aviso-visuais]').count() === 0, `${esquema}: o aviso aparece uma vez só`);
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
    ok((await page.textContent('.trilha-topo')).includes(NIVEL[v]), `${esquema}, ${v}: nível com o nome "${NIVEL[v]}"`);
  }
  await P.abrir('#/visual'); await page.click('[data-vis="arquipelago"]');
  await page.reload(); await page.waitForTimeout(600);
  ok(await page.evaluate(() => document.documentElement.dataset.visual) === 'arquipelago', `${esquema}: a escolha continua ao reabrir o app`);
  if (esquema === 'light') { // parte D: a exportação leva o visual e a troca de celular o devolve
    await P.abrir('#/perfil'); await page.click('#exportar'); await page.waitForTimeout(300);
    await page.click('[data-acao=mostrar]');
    const json = await page.inputValue('#json-exportado');
    ok(JSON.parse(json).preferencias?.visual === 'arquipelago', 'a exportação leva o visual escolhido');
    const N = await novaPessoa(browser, '2027-02-16', { url: T.url, viewport: { width: 360, height: 740 } });
    await N.abrir(); await N.page.click('#restaurar');
    await N.page.fill('#texto-progresso', json); await N.page.click('[data-acao=restaurar]'); await N.page.waitForTimeout(800);
    ok(await N.page.evaluate(() => document.documentElement.dataset.visual) === 'arquipelago', 'troca de celular: o celular novo abre com o mesmo visual');
    await N.page.reload(); await N.page.waitForTimeout(600);
    ok(await N.page.evaluate(() => document.documentElement.dataset.visual) === 'arquipelago', 'troca de celular: o visual continua ao reabrir');
    await N.ctx.close();
  }
  ok(P.erros.length === 0, `${esquema}: sem erros no console${P.erros.length ? ': ' + P.erros[0] : ''}`);
  await P.ctx.close();
}
await browser.close(); T.parar();
process.exit(estado.falhas ? 1 : 0);
