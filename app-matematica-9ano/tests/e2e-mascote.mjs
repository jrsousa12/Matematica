// Ponta a ponta do astronauta na Início (P4b): desenho dentro da página, balão com o nome, 5 s e volta ao tocar,
// ids únicos, modo leve e "reduzir movimento" sem animação, sem erro no console.
// Uso: servidor na porta 8080 e  node tests/e2e-mascote.mjs [--fotos]
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';
import { mkdirSync } from 'node:fs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const fotos = process.argv.includes('--fotos');
const pasta = '../ferramentas/saida/fotos-mascote/';
if (fotos) mkdirSync(pasta, { recursive: true });

const P = await novaPessoa(browser, '2027-03-01', { timezoneId: 'America/Sao_Paulo' });
const { page } = P;
await P.abrir(); await P.cadastrar('Ana Clara');
await P.abrir('#/inicio');

// ---- Desenho
const botao = page.locator('.trilha-mascote');
ok(await botao.count() === 1 && await botao.locator('svg').count() === 1, 'um astronauta desenhado dentro da página, ao lado da bolinha de agora');
ok(await botao.locator('img').count() === 0 && await botao.getAttribute('aria-label') === 'Astronauta: ouvir de novo', 'não é imagem solta e o botão tem nome');
ok(await botao.locator('svg').getAttribute('aria-hidden') === 'true', 'o desenho fica escondido do leitor de tela (a fala é que é lida)');
const ids = await page.$$eval('.trilha-mascote [id]', (es) => es.map((e) => e.id));
ok(ids.length > 10 && ids.every((i) => /^m\d+-/.test(i)) && new Set(ids).size === ids.length, `ids com prefixo e sem repetição (${ids.length})`);
const grande = await botao.boundingBox();
ok(grande.width >= 90 && grande.height >= 90, 'o astronauta tem o tamanho da prévia');

// ---- Balão: nome, frase, 5 s, volta ao tocar
const fala = page.locator('.fala');
const texto = (await fala.innerText()).replace(/\s+/g, ' ');
ok(/^Bom dia, Ana!/.test(texto), `o balão cumprimenta pelo primeiro nome e pela hora (${texto})`);
ok(await fala.getAttribute('role') === 'status', 'o balão é lido pelo leitor de tela');
ok(await fala.evaluate((e) => getComputedStyle(e).opacity) === '1', 'ao abrir, o balão aparece');
ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'o balão não cria rolagem lateral');
if (fotos) await page.screenshot({ path: pasta + 'inicio-balao.png' });
await page.waitForTimeout(5600);
ok(await fala.evaluate((e) => getComputedStyle(e).opacity) === '0', 'depois de 5 s o balão some');
await botao.click({ force: true }); // o astronauta flutua o tempo todo: o Playwright nunca o acha parado
ok(await fala.evaluate((e) => e.classList.contains('fala--aberta')), 'tocar no astronauta mostra o balão de novo');
await page.waitForTimeout(5600);
ok(await fala.evaluate((e) => getComputedStyle(e).opacity) === '0', 'e ele some de novo em 5 s');
if (fotos) await page.screenshot({ path: pasta + 'inicio.png' });

// ---- O balão cabe na tela em celular pequeno, grande e no tablet
for (const w of [320, 360, 390, 768]) {
  await page.setViewportSize({ width: w, height: 800 });
  await botao.click({ force: true });
  await page.waitForTimeout(400);
  const c = await fala.boundingBox();
  ok(c.x >= 0 && c.x + c.width <= w, `balão dentro da tela com ${w} px (${Math.round(c.x)} a ${Math.round(c.x + c.width)})`);
  if (fotos && w === 320) await page.screenshot({ path: pasta + 'inicio-320.png' });
}
await page.setViewportSize({ width: 390, height: 800 });

// ---- Respira e pisca
const anima = (sel) => page.locator(sel).first().evaluate((e) => getComputedStyle(e).animationName);
ok(await anima('.mascote--respira svg') === 'mascote-respira', 'o astronauta respira');
ok(await anima('.mascote--respira svg [id$="-olho-esq"] > *') === 'mascote-pisca', 'o astronauta pisca');

// ---- Reduzir movimento
await page.emulateMedia({ reducedMotion: 'reduce' });
ok(await anima('.mascote--respira svg') === 'none' && await anima('.mascote--respira svg [id$="-olho-esq"] > *') === 'none', '"reduzir movimento": o astronauta fica parado');
await page.emulateMedia({ reducedMotion: 'no-preference' });
await P.ctx?.close?.();

// ---- Modo leve
const L = await novaPessoa(browser, '2027-03-01', { modoLeve: true, timezoneId: 'America/Sao_Paulo' });
await L.abrir(); await L.cadastrar('Leve Teste');
await L.page.evaluate(() => { document.documentElement.dataset.leve = 'on'; });
await L.abrir('#/inicio');
await L.page.evaluate(() => { document.documentElement.dataset.leve = 'on'; });
ok(await L.page.locator('.mascote--respira svg').first().evaluate((e) => getComputedStyle(e).animationName) === 'none', 'modo leve: o astronauta não respira');

// ---- Sem o arquivo de falas, ou sem o desenho, a trilha continua sem o astronauta (e sem travar)
for (const [bloqueado, motivo] of [['**/falas.json*', 'sem as falas'], ['**/astronauta-*.svg', 'sem o desenho']]) {
  const S = await novaPessoa(browser, '2027-03-01', { timezoneId: 'America/Sao_Paulo', serviceWorkers: 'block' });
  await S.abrir(); await S.cadastrar('Sem Arquivo');
  await S.ctx.route(bloqueado, (rota) => rota.abort());
  await S.abrir('#/inicio');
  ok(await S.page.locator('.trilha-mascote').count() === 0 && await S.page.locator('.no--agora').count() === 1, `${motivo}: a trilha abre sem o astronauta`);
  ok(await S.page.evaluate(() => !document.querySelector('.fala')) && !S.erros.some((e) => /TypeError|ReferenceError/.test(e)), `${motivo}: sem balão e sem erro de programa`);
}

ok(P.erros.length === 0 && L.erros.length === 0, `sem erro no console (${[...P.erros, ...L.erros].join(' | ')})`);
await browser.close();
process.exit(estado.falhas ? 1 : 0);
