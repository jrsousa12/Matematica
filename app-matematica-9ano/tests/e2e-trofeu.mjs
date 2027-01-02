// Ponta a ponta do troféu 3D (item 5 da lista do professor): animação do troféu novo no Resultado do chefão, pular,
// uma vez só, voltar no meio, sem animação (desligada, modo leve, sem 3D) e o troféu parado no Perfil.
// Uso: servidor na porta 8080 e  node tests/e2e-trofeu.mjs [--fotos]  (fotos em ferramentas/saida/fotos-trofeu/)
import { mkdirSync } from 'node:fs';
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const FOTOS = process.argv.includes('--fotos') ? new URL('../../ferramentas/saida/fotos-trofeu/', import.meta.url).pathname : null;
if (FOTOS) mkdirSync(FOTOS, { recursive: true });
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-03-01');
const { page } = P;
const foto = (nome) => FOTOS && page.screenshot({ path: `${FOTOS}${nome}.png` });
await P.abrir();
await P.cadastrar('Aluno Troféu');

const itens = Array.from({ length: 15 }, (_, i) => ({ id: `x${i}`, habilidade: '9N1.5', correta: i < 13 }));
const vitoria = (bimestre = 1, extra = {}) => ({ tipo: 'chefao', acertos: 13, total: 15, itens, xp: 150, moedas: 30, streak: 5, nivel: 2,
  dominadas: [], medalhas: [], badges: [], erradas: [], chefao: { bimestre, venceu: true, novoTrofeu: true, meta: 12, acertos: 13, total: 15 }, ...extra });
// Grava o resultado e abre a tela sem a espera fixa do P.abrir, para pegar a animação do começo.
const abrirResultado = async (r) => {
  await P.abrir('#/home');
  if (r) await P.gravar('config', [{ key: 'ultimo_resultado', value: r }]);
  await page.evaluate(() => { location.hash = '#/resultado'; });
};
const festa = page.locator('.trofeu-festa');
const semFesta = async () => { await page.waitForSelector('.trofeu-img--grande'); await page.waitForTimeout(600); return (await festa.count()) === 0; };
const fase = (f) => page.waitForSelector(`.trofeu-festa[data-fase="${f}"]`, { timeout: 8000 });
const visivel = () => page.$eval('.trofeu-img--grande', (e) => getComputedStyle(e).visibility === 'visible' && e.complete && e.naturalWidth === 288);

// ---- Animação inteira
await abrirResultado(vitoria());
await fase('cresce');
ok(await page.$eval('.trofeu-img--grande', (e) => getComputedStyle(e).visibility) === 'hidden', 'enquanto o troféu gira, o lugar dele no cartão fica vazio');
ok(await page.evaluate(() => document.activeElement.className) === 'trofeu-festa__pular', 'o foco vai para o botão Pular');
await fase('brilha');
await page.waitForTimeout(500);
ok((await festa.textContent()).includes('Guardião dos Números'), 'mostra "Troféu conquistado!" com o nome do troféu');
const caixa = await page.locator('.trofeu-festa__trofeu').boundingBox();
ok(Math.abs(caixa.x + caixa.width / 2 - 195) < 3 && caixa.width > 250, 'troféu grande no centro da tela');
// O desenho 3D só pode ser lido no mesmo quadro em que foi feito: tenta em vários quadros até achar o dourado.
ok(await page.waitForFunction(() => {
  const c = document.createElement('canvas'); c.width = c.height = 64;
  const x = c.getContext('2d'); x.drawImage(document.querySelector('.trofeu-festa__trofeu'), 0, 0, 64, 64);
  const d = x.getImageData(0, 0, 64, 64).data; let ouro = 0;
  for (let i = 0; i < d.length; i += 4) if (d[i + 3] > 200 && d[i] > 180 && d[i + 2] < 120) ouro++;
  return ouro > 300;
}, null, { polling: 'raf', timeout: 1500 }).then(() => true, () => false), 'o troféu 3D está desenhado, dourado');
await foto('1-brilho');
await fase('voa');
await festa.waitFor({ state: 'detached', timeout: 5000 });
ok(await visivel(), 'no pouso, o troféu parado aparece no cartão');
ok(await page.$eval('.trofeu-img--grande', (e) => { const i = e.getBoundingClientRect(), c = e.closest('.card').getBoundingClientRect(); return Math.abs(i.left + i.right - c.left - c.right) < 4; }), 'troféu no meio do cartão');
ok(await page.locator('body > .confete').count() === 1 && await page.locator('.trofeu-pousou').count() === 1, 'o cartão pulsa e solta confete');
ok(await page.$eval('.trofeu-pousou', (e) => { const r = e.getBoundingClientRect(); return r.top >= 0 && r.bottom <= innerHeight; }), 'o cartão está à vista');
await page.waitForFunction(() => !document.querySelector('.recompensa--espera'), null, { timeout: 15000 });
ok(true, 'depois do troféu, as outras recompensas aparecem');
await page.waitForTimeout(2300);
await foto('2-cartao');

const cor = (sel, p) => page.$eval(sel, (e, q) => getComputedStyle(e)[q], p);
ok(await cor('.trofeu-gala', 'backgroundColor') === 'rgb(11, 18, 64)' && await cor('.trofeu-gala h2', 'color') === 'rgb(255, 210, 63)', 'cartão "Noite de gala": fundo escuro e título dourado');
ok(await page.$$eval('.trofeu-gala > *', (l) => { const c = l[0].parentElement.getBoundingClientRect(); return l.filter((e) => !e.matches('.confete')).every((e) => { const b = e.getBoundingClientRect(); return Math.abs(b.left + b.right - c.left - c.right) < 3; }); }), 'tudo no cartão está no mesmo eixo');

// ---- Uma vez só
await abrirResultado();
ok(await semFesta() && await visivel(), 'reabrir o Resultado não repete a animação');
await abrirResultado(vitoria(1, { chefao: { ...vitoria().chefao, novoTrofeu: false } }));
ok(await semFesta(), 'vencer de novo o mesmo chefão não abre a animação');

// ---- Pular: botão, Esc e toque
for (const [nome, pular] of [['botão Pular', () => page.click('.trofeu-festa__pular')], ['Esc', () => page.keyboard.press('Escape')],
  ['toque na tela', () => page.mouse.click(60, 120)]]) {
  await abrirResultado(vitoria(2));
  await fase('cresce');
  await page.keyboard.press('a'); // outra tecla não fecha
  ok(await festa.count() === 1, `${nome}: aberta antes de pular`);
  await pular();
  await festa.waitFor({ state: 'detached', timeout: 2000 });
  ok(await visivel(), `${nome}: pula e o troféu já está no cartão`);
}

// ---- Voltar de tela no meio
await abrirResultado(vitoria(3));
await fase('cresce');
await page.evaluate(() => { location.hash = '#/colecao/trofeus'; });
await festa.waitFor({ state: 'detached', timeout: 2000 });
await page.waitForSelector('.trofeus-grade', { state: 'attached' });
ok(await page.locator('.trofeu-pousou, .bau-tela').count() === 0, 'sair no meio fecha a animação e abre a outra tela limpa');

// ---- Minha coleção: os 4 troféus parados
await P.gravar('config', [{ key: 'trofeus_bimestre', value: { 1: '2027-03-01' } }]);
await abrirResultado(vitoria(1, { trofeuVisto: true }));
await page.click('.trofeu-gala__link');
await page.waitForSelector('#sec-trofeus');
await page.waitForTimeout(500);
ok(await page.$eval('.trofeus-grade', (e) => { const b = e.getBoundingClientRect(); return b.top >= 0 && b.top < innerHeight / 2; }), '"Ver na coleção" abre a tela dos troféus');
await page.waitForFunction(() => [...document.querySelectorAll('.trofeus-grade img')].every((i) => i.complete && i.naturalWidth === 288));
ok(await page.locator('.trofeus-grade img').count() === 4 && await page.locator('.trofeu-img--falta').count() === 3, 'coleção: 1 troféu colorido e 3 em cinza');
const alinhado = () => page.$$eval('.trofeu-card', (l) => {
  const y = (e, s) => Math.round(e.querySelector(s).getBoundingClientRect().top - e.getBoundingClientRect().top);
  return new Set(l.map((e) => Math.round(e.offsetHeight))).size === 1 && ['img', '.trofeu-card__etiqueta', 'small'].every((s) => new Set(l.map((e) => y(e, s))).size === 1);
});
ok(await alinhado(), 'coleção: os 4 cartões têm a mesma altura e as mesmas linhas');
await foto('3-perfil');
await page.setViewportSize({ width: 320, height: 700 });
ok(await page.evaluate(() => document.documentElement.scrollWidth <= 320), 'troféus em tela estreita: nada sai para o lado');
await foto('4-perfil-estreito');
await page.setViewportSize({ width: 390, height: 800 });
await page.emulateMedia({ colorScheme: 'dark' });
await page.waitForTimeout(300);
await foto('5-perfil-escuro');
await page.emulateMedia({ colorScheme: 'light' });

// ---- Troféu em tela própria: gira, vira com o dedo e fecha
const noite = page.locator('.janela-noite');
const giro = () => page.$eval('.janela-noite canvas', (c) => Number(c.dataset.giro));
await page.locator('.trofeu-card').first().click();
await page.waitForSelector('.janela-noite canvas');
ok(/Ganho em 01\/03\/2027\. Arraste para girar\./.test(await noite.innerText()), 'tocar no troféu ganho abre a tela dele, com a data');
const g1 = await giro(); await page.waitForTimeout(400);
ok(await giro() > g1, 'o troféu gira sozinho');
const b = await page.locator('.janela-noite canvas').boundingBox();
await page.mouse.move(b.x + 200, b.y + 100); await page.mouse.move(b.x + 190, b.y + 100); await page.mouse.down();
const g2 = await giro(); await page.waitForTimeout(300);
ok(await giro() - g2 < 0.04, 'para enquanto o dedo segura');
await page.mouse.move(b.x + 50, b.y + 100); await page.waitForTimeout(100);
ok(await giro() < g2 - 1, 'arrastar vira o troféu');
await page.mouse.up();
await foto('6-tela-do-trofeu');
await page.keyboard.press('a');
ok(await noite.count() === 1, 'outra tecla não fecha');
await page.keyboard.press('Escape');
ok(await noite.count() === 0 && await page.evaluate(() => document.activeElement.matches('.trofeu-card')), 'Esc fecha e o foco volta para o cartão');
await page.locator('.trofeu-card').nth(1).click();
ok(/Vença o chefão do bimestre/.test(await noite.innerText()) && await noite.locator('.trofeu-img--falta').count() === 1 && await noite.locator('canvas').count() === 0, 'o que falta aparece em cinza, com o jeito de ganhar');
await foto('7-trofeu-que-falta');
await noite.locator('[data-f]').click();
await page.evaluate(() => { document.documentElement.dataset.animacoes = 'off'; });
await page.locator('.trofeu-card').first().click();
ok(await noite.locator('canvas').count() === 0 && await noite.locator('img').count() === 1 && !/Arraste/.test(await noite.innerText()), 'com animações desligadas, o troféu fica parado');
await page.evaluate(() => { delete document.documentElement.dataset.animacoes; location.hash = '#/inicio'; });
await noite.waitFor({ state: 'detached', timeout: 2000 });
ok(true, 'trocar de tela fecha a janela');

// ---- Sem animação
for (const [nome, marca] of [['animações desligadas', 'animacoes=off'], ['modo leve', 'leve=on']]) {
  await P.abrir('#/home');
  await P.gravar('config', [{ key: 'ultimo_resultado', value: vitoria(4) }]);
  await page.evaluate((m) => { const [k, v] = m.split('='); document.documentElement.dataset[k] = v; location.hash = '#/resultado'; }, marca);
  ok(await semFesta() && await visivel(), `${nome}: o troféu já aparece parado no cartão`);
}
ok(P.erros.length === 0, `sem erro no console (${P.erros.slice(0, 2).join(' | ')})`);

// Aparelho sem 3D, ou que não aceita o desenho
await page.addInitScript(() => {
  const original = HTMLCanvasElement.prototype.getContext;
  HTMLCanvasElement.prototype.getContext = function (tipo, ...a) {
    if (tipo !== 'webgl' || !window.__sem3d) return original.call(this, tipo, ...a);
    if (window.__sem3d === 'nada') return null;
    const gl = original.call(this, tipo, ...a);
    gl.getProgramParameter = () => false;
    return gl;
  };
});
for (const [nome, modo] of [['sem 3D', 'nada'], ['3D que não aceita o desenho', 'recusa']]) {
  await P.abrir('#/home');
  await P.gravar('config', [{ key: 'ultimo_resultado', value: vitoria(1) }]);
  await page.evaluate((m) => { window.__sem3d = m; location.hash = '#/resultado'; }, modo);
  ok(await semFesta() && await visivel(), `aparelho ${nome}: o troféu aparece parado no cartão`);
  await page.evaluate(() => { location.hash = '#/colecao/trofeus'; });
  await page.locator('.trofeu-card').first().click();
  ok(await page.locator('.janela-noite img').count() === 1 && await page.locator('.janela-noite canvas').count() === 0, `aparelho ${nome}: a tela do troféu mostra a imagem`);
}

await browser.close();
console.log(estado.falhas ? `FALHOU: ${estado.falhas}` : 'TUDO OK');
process.exit(estado.falhas ? 1 : 0);
