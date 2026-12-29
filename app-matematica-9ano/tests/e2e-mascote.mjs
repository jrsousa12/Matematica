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
await botao.locator('svg').waitFor({ timeout: 10000 }).catch(() => {}); // o desenho chega depois da trilha
ok(await botao.count() === 1 && await botao.locator('svg').count() === 1, 'um astronauta desenhado dentro da página, ao lado da bolinha de agora');
ok(await botao.locator('img').count() === 0 && await botao.getAttribute('aria-label') === 'Astronauta: ouvir de novo', 'não é imagem solta e o botão tem nome');
ok(await botao.locator('svg').getAttribute('aria-hidden') === 'true', 'o desenho fica escondido do leitor de tela (a fala é que é lida)');
const ids = await page.$$eval('.trilha-mascote [id]', (es) => es.map((e) => e.id));
ok(ids.length > 10 && ids.every((i) => /^m\d+-/.test(i)) && new Set(ids).size === ids.length, `ids com prefixo e sem repetição (${ids.length})`);
const grande = await botao.boundingBox();
ok(grande.width >= 90 && grande.height >= 90, 'o astronauta tem o tamanho da prévia');

// ---- Balão: nome, frase; no começo da trilha a fala fica; no meio dela, some em 5 s e volta ao tocar
const fala = page.locator('.fala');
const texto = (await fala.innerText()).replace(/\s+/g, ' ');
ok(/^Bom dia, Ana!/.test(texto), `o balão cumprimenta pelo primeiro nome e pela hora (${texto})`);
ok(await fala.getAttribute('role') === 'status', 'o balão é lido pelo leitor de tela');
ok(await fala.evaluate((e) => getComputedStyle(e).opacity) === '1', 'ao abrir, o balão aparece');
ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'o balão não cria rolagem lateral');
if (fotos) await page.screenshot({ path: pasta + 'inicio-balao.png' });
await page.waitForTimeout(5600);
ok(await fala.evaluate((e) => getComputedStyle(e).opacity) === '1', 'no começo da trilha, a fala continua na tela depois de 5 s');
await page.evaluate(async () => { // bolinha de agora no meio da trilha: põe outra antes dela e liga de novo
  const linha = document.querySelector('.no-linha:has(.trilha-mascote)'), antes = document.querySelectorAll('.no-linha')[1];
  linha.before(antes);
  const velho = document.querySelector('.trilha-mascote'); velho.replaceWith(velho.cloneNode(true));
  (await import('./js/ui/home-mascote.js')).ligarMascote(document.querySelector('.inicio-trilha'));
});
await page.waitForTimeout(5600);
ok(await fala.evaluate((e) => getComputedStyle(e).opacity) === '0', 'no meio da trilha, depois de 5 s o balão some');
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
  await S.page.waitForSelector('.no--agora', { state: 'attached' }).catch(() => {}); // espera a trilha, não um tempo fixo
  ok(await S.page.locator('.trilha-mascote').count() === 0 && await S.page.locator('.no--agora').count() === 1, `${motivo}: a trilha abre sem o astronauta`);
  ok(await S.page.evaluate(() => !document.querySelector('.fala')) && !S.erros.some((e) => /TypeError|ReferenceError/.test(e)), `${motivo}: sem balão e sem erro de programa`);
}

// ---- P4d: astronauta na Correção (vitória ou pulo no acerto, dica ou dúvida no erro) e no Resultado (comemora, pensa, consola)
const C = await novaPessoa(browser, '2027-03-01', { timezoneId: 'America/Sao_Paulo' });
await C.abrir(); await C.cadastrar('Caio Correção');
await C.abrir('#/inicio');
await C.page.click('[data-acao=missao]'); await C.page.waitForSelector('#comecar'); await C.page.click('#comecar'); await C.page.waitForTimeout(300);
await C.responder(true);
const cardOk = C.page.locator('.feedback--acerto .fala-card');
ok(await cardOk.count() === 1 && await cardOk.locator('svg').count() === 1, 'correção certa: astronauta pequeno dentro do cartão');
const frasesAcerto = ['Mandou bem, continua assim.', 'Isso aí! Raciocínio certeiro.', 'Certinho! Você está pegando o jeito.', 'Boa! Mais uma para a conta.', 'Acertou em cheio!'];
const falaOk = (await cardOk.locator('.fala-card__balao').innerText()).trim();
ok(frasesAcerto.includes(falaOk), `a fala do acerto é uma das frases do arquivo (${falaOk})`);
ok(await cardOk.locator('.fala-card__balao').getAttribute('role') === 'status', 'a fala é lida pelo leitor de tela');
const tam = await cardOk.locator('.fala-card__astro').boundingBox();
ok(Math.abs(tam.width - 78) <= 1 && Math.abs(tam.height - 104) <= 3, `astronauta da correção com 78 x 104 px (${tam.width}x${tam.height})`);
ok(await C.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'a fala não cria rolagem lateral');
if (fotos) await C.page.screenshot({ path: pasta + 'correcao-acerto.png' });
await C.page.click('#proxima'); await C.page.waitForTimeout(300);
await C.marcar(false);
await C.page.waitForSelector('#proxima, #ver-resposta, [data-acao=mostrar]', { timeout: 4000 }).catch(() => {});
const cardNo = C.page.locator('.feedback--erro .fala-card');
ok(await cardNo.count() === 1, 'correção errada: astronauta dentro do cartão');
const frasesErro = ['Errar faz parte. Veja o porquê.', 'Ainda não. Leia a explicação com calma.', 'Esse erro é comum. Entender o porquê já é aprender.', 'Tudo bem. Na próxima você pega.'];
ok(frasesErro.includes((await cardNo.locator('.fala-card__balao').innerText()).trim()), 'a fala do erro é uma das frases do arquivo');
if (fotos) await C.page.screenshot({ path: pasta + 'correcao-erro.png' });
await C.page.click('#proxima');
await C.responderSessao((i) => i % 2 === 0); // metade certa: faixa "pensando"
const res = C.page.locator('.fala-card--resultado');
ok(await res.count() === 1 && await res.locator('svg').count() === 1, 'resultado: astronauta grande com balão');
ok(await C.page.locator('.tela-ceu p.suave', { hasText: 'Bom trabalho' }).count() === 0, 'a fala troca a frase antiga do resultado');
const tamR = await res.locator('.fala-card__astro').boundingBox();
ok(Math.abs(tamR.width - 132) <= 1, 'astronauta grande de 132 px');
if (fotos) await C.page.screenshot({ path: pasta + 'resultado.png' });
ok(C.erros.length === 0, `correção e resultado sem erro no console (${C.erros.join(' | ')})`);

// ---- Sem o arquivo de falas, correção e resultado ficam como antes
const F = await novaPessoa(browser, '2027-03-01', { timezoneId: 'America/Sao_Paulo', serviceWorkers: 'block' });
await F.abrir(); await F.cadastrar('Sem Falas');
await F.ctx.route('**/falas.json*', (rota) => rota.abort());
await F.abrir('#/inicio');
await F.page.click('[data-acao=missao]'); await F.page.waitForSelector('#comecar'); await F.page.click('#comecar'); await F.page.waitForTimeout(300);
await F.responder(true);
ok(await F.page.locator('.feedback--acerto').count() === 1 && await F.page.locator('.fala-card').count() === 0, 'sem as falas: a correção aparece sem astronauta');
await F.page.click('#proxima');
await F.responderSessao();
ok(await F.page.locator('.fala-card').count() === 0 && await F.page.locator('.tela-ceu p.suave').count() >= 1, 'sem as falas: o resultado mantém a frase de antes');

ok(P.erros.length === 0 && L.erros.length === 0, `sem erro no console (${[...P.erros, ...L.erros].join(' | ')})`);
await browser.close();
process.exit(estado.falhas ? 1 : 0);
