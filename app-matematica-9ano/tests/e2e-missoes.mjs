// Ponta a ponta das missões de hoje e do baú (P5d): cartão abaixo da faixa do bimestre, folha com as 3 missões,
// baú pequeno por cima do Resultado da missão da trilha, baú grande com o astronauta quando as 3 fecham, carta do
// baú na coleção, som e vibração, celular pequeno, "reduzir movimento", banco com defeito e console limpo.
// Uso: servidor na porta 8080 e  node tests/e2e-missoes.mjs [--fotos]
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';
import { mkdirSync } from 'node:fs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const fotos = process.argv.includes('--fotos');
const pasta = '../ferramentas/saida/fotos-missoes/';
if (fotos) mkdirSync(pasta, { recursive: true });
const DIA = '2027-03-01';

const P = await novaPessoa(browser, DIA, { timezoneId: 'America/Sao_Paulo' });
const { page } = P;
await P.ctx.addInitScript(() => { window.__vibrou = []; navigator.vibrate = (p) => { window.__vibrou.push(p); return true; }; });
await P.abrir(); await P.cadastrar('Ana Clara');
await P.abrir('#/inicio');

// ---- Cartão na Início
const cartao = page.locator('[data-missoes]');
await cartao.waitFor({ timeout: 10000 }).catch(() => {}); // chega depois da trilha
ok(await cartao.count() === 1, 'um cartão "Missões de hoje" na Início');
ok(await page.evaluate(() => document.querySelector('[data-missoes]').previousElementSibling?.classList.contains('trilha-faixa')), 'o cartão fica logo abaixo da faixa do bimestre');
ok((await cartao.innerText()).includes('0 de 3 feitas'), 'o cartão diz quantas missões já foram feitas');
ok(await cartao.locator('.missoes-pontos i').count() === 3 && await cartao.locator('.missoes-pontos i.ok').count() === 0, 'três pontinhos, nenhum aceso');
ok(await cartao.locator('.bau-mini').count() === 1, 'baú pequeno desenhado no cartão');
const caixa = await cartao.boundingBox();
ok(caixa.height >= 44, `o cartão tem área de toque de pelo menos 44 px (${Math.round(caixa.height)})`);
const debaixo = await page.evaluate(() => { // a fala passa por cima do cartão por 5 s: o toque atravessa
  const f = document.querySelector('.fala').getBoundingClientRect(), c = document.querySelector('[data-missoes]').getBoundingClientRect();
  const x = f.left + f.width / 2, y = (Math.max(f.top, c.top) + Math.min(f.bottom, c.bottom)) / 2;
  return f.bottom > c.top && Boolean(document.elementFromPoint(x, y)?.closest('[data-missoes]'));
});
ok(debaixo, 'com a fala por cima, o toque chega ao cartão das missões');
if (fotos) await page.screenshot({ path: pasta + 'inicio.png' });

// ---- Folha das missões
await cartao.click();
const folha = page.locator('.folha-missoes');
ok(await folha.count() === 1 && await folha.getAttribute('role') === 'dialog', 'tocar no cartão abre a folha das missões');
await folha.locator('.fala-card svg').waitFor({ timeout: 5000 }).catch(() => {});
ok((await folha.locator('.fala-card__balao').innerText()).includes('Vamos à primeira?') && await folha.locator('.fala-card svg').count() === 1, 'o astronauta aponta para o balão na folha');
ok(await folha.locator('.missao-linha').count() === 3, 'três missões na folha');
ok(await folha.locator('.missao-barra[role=progressbar]').count() === 3, 'cada missão tem a sua barrinha');
ok((await folha.innerText()).includes('Baú grande'), 'a folha mostra o baú grande');
if (fotos) { await page.waitForTimeout(500); await page.screenshot({ path: pasta + 'folha.png' }); }
// Contraste da tinta na folha (na Constelação o texto solto do céu é branco; a folha precisa voltar à tinta escura)
const contraste = (sel) => page.evaluate((s) => {
  const lum = (c) => { const [r, g, b] = c.match(/\d+/g).slice(0, 3).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; });
    return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const j = document.querySelector(s);
  const [a, b] = [lum(getComputedStyle(j.querySelector('h2')).color), lum(getComputedStyle(j).backgroundColor)].sort((x, y) => y - x);
  return (a + 0.05) / (b + 0.05);
}, sel);
const cMissoes = await contraste('.folha-missoes');
ok(cMissoes >= 4.5, `texto da folha das missões legível (contraste ${cMissoes.toFixed(1)})`);
await page.keyboard.press('Escape');
ok(await folha.count() === 0, 'Esc fecha a folha');
ok(await page.evaluate(() => document.activeElement?.hasAttribute('data-missoes')), 'o foco volta para o cartão');
await cartao.click();
await page.click('.folha-missoes [data-fechar][aria-label=Fechar]');
ok(await folha.count() === 0, 'o × também fecha');
await cartao.click(); await page.click('.folha-no__fundo', { position: { x: 10, y: 10 } });
ok(await folha.count() === 0, 'tocar fora também fecha');
await page.click('.no--agora', { force: true });
const cTrilha = await contraste('.folha-no__janela');
ok(cTrilha >= 4.5, `texto da folha da bolinha da trilha legível (contraste ${cTrilha.toFixed(1)}; antes era branco no branco)`);
await page.keyboard.press('Escape');

// ---- Missão da trilha: baú pequeno por cima do Resultado
const moedasAntes = (await P.ler('progresso', 'aluno'))?.moedas ?? 0;
await page.click('[data-acao=missao]'); await page.waitForSelector('#comecar'); await page.click('#comecar');
await P.responderSessao(() => true, { fecharBau: false });
const tela = page.locator('.bau-tela');
await tela.waitFor({ timeout: 4000 });
ok(await tela.count() === 1 && await page.locator('.bau-tela--pequeno').count() === 1, 'no fim da missão da trilha aparece o baú pequeno');
ok(await page.locator('.tela-ceu').count() === 1, 'o Resultado já está por baixo do baú');
ok((await tela.innerText()).includes('Baú pequeno!'), 'o baú pequeno tem o título da prévia');
ok(await page.evaluate(() => document.activeElement?.classList.contains('bau-botao')), 'o foco vai para o baú');
ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'o baú não cria rolagem lateral');
if (fotos) await page.screenshot({ path: pasta + 'bau-fechado.png' });
const guardado = (await P.ler('progresso', 'aluno')).moedas;
ok(guardado > moedasAntes, 'o prêmio já está guardado antes de tocar (fechar não perde nada)');
// Ir para a Início com o baú aberto não abre outro por cima
await page.evaluate(() => { location.hash = '#/home'; }); await page.waitForTimeout(700);
ok(await page.locator('.bau-tela').count() === 1, 'trocar de tela com o baú na frente não abre outro baú');
await page.click('.bau-botao');
await page.waitForTimeout(700);
ok(await page.locator('.bau--aberto').count() === 1, 'tocar abre o baú');
ok((await page.evaluate(() => window.__vibrou)).some((v) => JSON.stringify(v) === '[30,40,60]'), 'o baú vibra ao abrir');
ok(await page.locator('.bau-premio .bau-item').count() >= 1 && (await page.locator('.bau-premio').innerText()).includes('moedas'), 'o prêmio mostra as moedas');
ok(await page.locator('.bau-tela .mascote').count() === 0, 'no baú pequeno não há astronauta');
ok(await page.evaluate(() => document.activeElement?.textContent.trim() === 'Continuar'), 'depois de abrir, o foco vai para Continuar');
if (fotos) await page.screenshot({ path: pasta + 'bau-pequeno-aberto.png' });
await page.click('.bau-premio .botao');
ok(await tela.count() === 0, 'Continuar fecha o baú');
const baus = await P.ler('config', 'baus_dia');
ok(baus?.value?.pequenos === 1 && baus.value.grande === false, 'baús do dia guardados (1 pequeno aberto)');
await P.abrir('#/inicio');
ok(await page.locator('.bau-tela').count() === 0, 'voltar à Início não abre o mesmo baú de novo');

// ---- Baú grande: as 3 missões cumpridas (a contagem é escrita no banco)
const m = (await P.ler('config', 'missoes_dia')).value;
await P.gravar('config', [{ key: 'missoes_dia', value: { ...m, contagem: { trilha: 1, seguidas: 9, atual: 9, erros: 9, estudo: 1, relampago: 1, contas: 10 } } }]);
await P.abrir('#/inicio');
await page.locator('.bau-tela--grande').waitFor({ timeout: 4000 });
ok(await page.locator('.bau-tela--grande').count() === 1, 'com as 3 missões cumpridas, o baú grande aparece onde o aluno está (na Início)');
await page.keyboard.press('Enter');
await page.waitForTimeout(700);
ok(await page.locator('.bau--aberto .mascote--bau svg').count() === 1, 'no baú grande, o astronauta comemora');
ok((await page.locator('.bau-premio').innerText()).includes('Que dia!'), 'o baú grande tem o título da prévia');
const itens = await page.locator('.bau-premio .bau-item').count();
const textoGrande = await page.locator('.bau-premio').innerText();
ok(itens === 2 || /\+(4[5-9]|5\d|6[0-5])/.test(textoGrande), `o grande traz um item ou +25 moedas no lugar (${itens} itens)`);
if (fotos) await page.screenshot({ path: pasta + 'bau-grande.png' });
await page.keyboard.press('Escape');
ok(await page.locator('.bau-tela').count() === 0, 'Esc também fecha o baú');
await P.abrir('#/inicio');
ok((await cartao.innerText()).includes('Todas feitas!') && await cartao.locator('.missoes-pontos i.ok').count() === 3, 'o cartão mostra as 3 missões feitas');
await cartao.click();
ok((await folha.innerText()).includes('Você ganhou o baú grande de hoje.') && await folha.locator('.missao-linha--ok').count() === 3, 'a folha mostra as 3 feitas e o baú ganho');
await page.keyboard.press('Escape');

// ---- Carta do baú na coleção, "Ver na coleção" e "virou moedas"
const cartas = (await (await page.request.get(page.url().split('index.html')[0] + 'js/data/cartas.json')).json()).cartas;
const ultima = [...cartas].sort((a, b) => b.meta - a.meta)[0];
await P.gravar('config', [{ key: 'cartas_bau', value: [ultima.id] }]);
await P.abrir('#/cartas');
ok(await page.locator(`[data-c="${ultima.id}"].figurinha--colada`).count() === 1, `a carta que veio do baú aparece ganha na coleção (${ultima.nome})`);
await P.abrir('#/inicio');
const premio = await page.evaluate(async (carta) => {
  const { telaBau } = await import('./js/ui/bau.js');
  // toca assim que a peça existe: o baú é desenhado depois de ler os arquivos dele, e o tempo varia
  const tocar = (sel) => new Promise((pronto) => { const t = setInterval(() => { const e = document.querySelector(sel); if (e) { clearInterval(t); e.click(); pronto(); } }, 30); });
  tocar('.bau-botao').then(() => tocar('.bau-premio [href="#/cartas"]'));
  return (await telaBau({ tipo: 'grande', moedas: 30, item: { tipo: 'carta', id: carta.id, carta }, trocado: false })).moedas;
}, ultima);
ok(premio === 30 && page.url().endsWith('#/cartas') && await page.locator('.bau-tela').count() === 0, '"Ver na coleção" fecha o baú e leva às cartas');
await P.abrir('#/inicio');
const textos = await page.evaluate(async () => {
  const { telaBau } = await import('./js/ui/bau.js');
  const fim = telaBau({ tipo: 'pequeno', moedas: 32, item: null, trocado: true });
  const t = document.querySelector('.bau-tela').textContent;
  const escudo = (async () => { await fim; const f2 = telaBau({ tipo: 'pequeno', moedas: 7, item: { tipo: 'escudo' }, trocado: false });
    const t2 = document.querySelector('.bau-tela').textContent; document.querySelector('[data-fechar-bau]').click(); await f2; return t2; })();
  document.querySelector('[data-fechar-bau]').click();
  return [t, await escudo];
});
ok(textos[0].includes('virou moedas') && textos[1].includes('Escudo'), 'o baú avisa quando o prêmio virou moedas e mostra o escudo');
ok(P.erros.length === 0, `missões e baú sem erro no console (${P.erros.join(' | ')})`);
await P.ctx.close();

// ---- Celular pequeno e "reduzir movimento"
const R = await novaPessoa(browser, DIA, { timezoneId: 'America/Sao_Paulo', viewport: { width: 320, height: 640 }, reducedMotion: 'reduce' });
await R.abrir(); await R.cadastrar('Bruno');
await R.page.click('[data-acao=missao]'); await R.page.waitForSelector('#comecar'); await R.page.click('#comecar');
await R.responderSessao(() => true, { fecharBau: false });
await R.page.locator('.bau-tela').waitFor({ timeout: 4000 });
ok(await R.page.locator('.bau-botao').evaluate((e) => getComputedStyle(e).animationName) === 'none', 'com "reduzir movimento" o baú não treme');
await R.page.click('.bau-botao'); await R.page.waitForTimeout(600);
const btn = await R.page.locator('.bau-premio .botao').boundingBox();
ok(btn && btn.x >= 0 && btn.x + btn.width <= 320 && btn.y + btn.height <= 640, 'no celular de 320 px o botão Continuar cabe na tela');
ok(await R.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sem rolagem lateral em 320 px');
if (fotos) await R.page.screenshot({ path: pasta + 'bau-320.png' });
await R.page.click('.bau-premio .botao');

// ---- Banco com defeito: o baú some sem travar o app
await R.gravar('config', [{ key: 'baus_dia', value: { dia: DIA, pequenos: 'x', grande: false } }]);
await R.abrir('#/inicio');
ok(await R.page.locator('.bau-tela').count() === 0 && await R.page.locator('[data-missoes]').count() === 1, 'com o registro dos baús estragado, a Início abre sem o baú');
ok(R.erros.length === 0, `sem erro no console no celular pequeno (${R.erros.join(' | ')})`);

await browser.close();
process.exit(estado.falhas ? 1 : 0);
