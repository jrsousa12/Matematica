// Curiosidade do dia (F4.5, prévia B de 26/12/2026): o astronauta conta na Início, uma vez por dia; fecha pelo botão,
// pelo X e pelo Esc; não passa por cima de outra janela; sem texto ou sem armazenamento, a Início segue normal.
// Uso: servidor na porta 8080 e  node tests/e2e-curiosidade.mjs
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-03-01', { curiosidade: true, viewport: { width: 360, height: 740 } });
const { page } = P;
const janela = page.locator('dialog.curiosa[open]');
const inicio = async () => { await P.abrir('#/inicio'); await page.waitForSelector('.trilha-topo'); await page.waitForTimeout(600); };
await P.abrir(); await P.cadastrar('Ana Paula');

await janela.waitFor();
ok(await janela.locator('h2').textContent() === 'Ana, você sabia?', 'chama o aluno pelo primeiro nome');
const fato = await janela.locator('p').textContent();
ok(fato.length > 20 && await janela.locator('.curiosa__astro svg').count() === 1, 'o astronauta aparece com o fato do dia');
ok(await page.locator('[data-story="curiosidade"]').count() === 0, 'não há mais bolinha de curiosidade nos stories');
ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sem rolagem lateral em 360 px');
await inicio(); await janela.waitFor();
ok(await janela.locator('p').textContent() === fato, 'sem fechar, ela volta com o mesmo fato');
await janela.locator('.botao').click();
ok(await janela.count() === 0, '"Que legal!" fecha');
await inicio();
ok(await janela.count() === 0, 'fechada, não volta no mesmo dia');

await P.dia('2027-03-02'); await inicio(); await janela.waitFor();
ok(await janela.locator('p').textContent() !== fato, 'no dia seguinte, outro fato');
await janela.locator('.curiosa__x').click();
ok(await janela.count() === 0, 'o X fecha');

await P.dia('2027-03-03'); await inicio(); await janela.waitFor();
await page.keyboard.press('Escape');
await inicio();
ok(await janela.count() === 0, 'Esc fecha e vale para o dia');

await P.dia('2027-03-04'); await inicio(); await janela.waitFor();
await page.evaluate(() => { location.hash = '#/perfil'; });
await page.waitForTimeout(1200);
ok(await janela.count() === 0, 'mudando de tela, o aviso sai junto');

// Outra janela na frente, fato que não carrega e armazenamento que recusa.
const direto = (antes) => page.evaluate(async (a) => {
  const { mostrarCuriosidade } = await import('./js/ui/curiosidade.js');
  const raiz = document.getElementById('conteudo');
  const extra = a === 'sv' ? document.body.appendChild(Object.assign(document.createElement('div'), { className: a })) : null;
  await mostrarCuriosidade(raiz, { nome: '' }, () => a === 'tocou');
  extra?.remove();
  const j = raiz.querySelector('dialog.curiosa');
  const t = j?.querySelector('h2').textContent ?? null;
  j?.querySelector('.curiosa__x').click();
  return t;
}, antes);
await P.dia('2027-03-05');
ok(await direto('sv') === null, 'com um story aberto, espera a próxima visita');
ok(await direto('tocou') === null, 'quem já tocou na Início não é interrompido');
await page.evaluate(() => { Storage.prototype.getItem = () => { throw new Error('não'); }; Storage.prototype.setItem = () => { throw new Error('não'); }; });
ok(await direto() === 'Você sabia?', 'sem nome e sem armazenamento, aparece e fecha do mesmo jeito');

const S = await novaPessoa(browser, '2027-03-01', { curiosidade: true, serviceWorkers: 'block' });
await S.page.route('**/curiosidades.json*', (r) => r.fulfill({ json: { curiosidades: [] } }));
await S.abrir(); await S.cadastrar('Bia'); await S.page.waitForTimeout(800);
ok(await S.page.locator('dialog.curiosa').count() === 0, 'sem curiosidade no arquivo, nada aparece');

ok(P.erros.length === 0 && S.erros.length === 0, `sem erros no console (${[...P.erros, ...S.erros].join(' | ')})`);
await browser.close();
process.exit(estado.falhas ? 1 : 0);
