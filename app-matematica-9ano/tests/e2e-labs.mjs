// Ponta a ponta dos laboratórios reformados (moldura e Pizza das frações, L1) e dos defeitos de arrastar, digitar e da curva
// que não aparecia. Uso: servidor na porta 8080 e  node tests/e2e-labs.mjs [--fotos]  (fotos em ferramentas/saida/fotos-labs/)
import { mkdirSync } from 'node:fs';
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const fotos = process.argv.includes('--fotos');
const PASTA = new URL('../../ferramentas/saida/fotos-labs/', import.meta.url).pathname;
if (fotos) mkdirSync(PASTA, { recursive: true });
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2026-11-20', { deviceScaleFactor: fotos ? 2 : 1 });
const { page } = P;
page.setDefaultTimeout(8000);
const foto = async (nome) => {
  if (!fotos) return;
  for (const tema of ['light', 'dark']) { await page.emulateMedia({ colorScheme: tema }); await page.waitForTimeout(150); await page.screenshot({ path: `${PASTA}${nome}-${tema}.png`, fullPage: true }); }
  await page.emulateMedia({ colorScheme: 'light' });
};
const texto = (sel) => page.locator(sel).innerText();
const valor = async (k) => Number(await page.textContent(`[data-valor="${k}"]`));
const passo = (k) => page.click(`[data-passo="${k}"]`);
const por = async (n, d) => {
  for (const [c, alvo] of [['pd', d], ['pn', n]]) for (let v = await valor(c); v !== alvo; v = await valor(c)) await passo(`${c}${v < alvo ? '+' : '-'}`);
};
const moedas = () => page.evaluate(async () => (await (await import('./js/db/progress-repo.js')).obterProgresso()).moedas);
const aba = (nome) => page.click(`[data-aba="${nome}"]`);
const pizza = async (volta, k = 'p') => { // ponto da pizza: volta de 0 (alto) a 1
  const alvo = page.locator(`[data-pizza="${k}"]`); await alvo.scrollIntoViewIfNeeded();
  const r = await alvo.boundingBox(); const a = volta * 2 * Math.PI; const raio = r.width * 0.36;
  return [r.x + r.width / 2 + raio * Math.sin(a), r.y + r.height / 2 - raio * Math.cos(a)];
};

await P.abrir(); await P.cadastrar('Lab Teste');

// Lista: os 12, com as barrinhas só nos reformados
await page.evaluate(() => { location.hash = '#/labs'; });
await page.waitForSelector('a[data-lab]');
ok(await page.locator('a[data-lab]').count() === 12 && await page.locator('#lab-palco').count() === 0, 'a lista mostra os 12, sem laboratório aberto');
ok(await page.locator('.lab-barras').count() === 1 && await page.locator('.lab-barras .feito').count() === 0, 'só a Pizza tem as barrinhas, ainda vazias');
await page.click('[data-lab=pizza]');
await page.waitForSelector('[data-pizza]');
ok(await texto('#titulo-pagina') === 'Pizza das frações', 'o laboratório tem tela própria, com o nome no topo');
ok(await page.locator('#lab-licao').count() === 0, 'lição de habilidade ainda fechada não aparece');

// Arrastar em volta da pizza, sem soltar o dedo
for (let i = 0; i < 4; i++) await passo('pd+');
ok(/ficou menor: agora vale 1\/8/.test(await texto('#lab-frase')), 'mais fatias: "O que mudou?" explica');
await page.mouse.move(...await pizza(0.03)); await page.mouse.down();
const vistos = [];
for (let v = 0.03; v < 0.99; v += 0.03) { await page.mouse.move(...await pizza(v)); vistos.push(await valor('pn')); }
await page.mouse.move(...await pizza(1.05));
ok([...new Set(vistos)].join() === '1,2,3,4,5,6,7,8' && await valor('pn') === 8, `arrastar põe as fatias uma a uma e não salta no alto (${[...new Set(vistos)]})`);
await page.mouse.up();
await page.mouse.move(...await pizza(0.3));
ok(await valor('pn') === 8 && await page.locator('[data-fatia]').count() === 8, 'depois de soltar, passar por cima não mexe');
await page.mouse.click(...await pizza(0.03)); await page.mouse.click(...await pizza(0.03));
ok(await valor('pn') === 0 && await page.isDisabled('[data-passo="pn-"]'), 'tocar de novo na única fatia zera a pizza');
await page.waitForFunction(async () => (await (await import('./js/db/conquistas-repo.js')).obterFeitos()).usados.includes('lab-pizza'));
ok(true, 'mexer conta como laboratório usado');

// Cortar ao meio e comparar
await por(3, 4); await foto('1-explorar');
ok(/= 0,75/.test(await texto('.lab-valores')) && /= 75%/.test(await texto('.lab-valores')), '3/4 = 0,75 = 75%');
await page.click('#lab-cortar');
ok(await valor('pn') === 6 && await valor('pd') === 8 && /3\/4 = 6\/8/.test(await texto('#lab-frase')), 'cortar ao meio mostra a equivalente');
ok(await page.isDisabled('#lab-cortar'), 'com 8 fatias não dá para cortar de novo');
await page.click('#lab-duas');
ok(await page.locator('[data-pizza]').count() === 2 && await texto('.lab-sinal') === '>', 'duas pizzas: 6/8 > 2/3');
await page.mouse.click(...await pizza(0.99, 'q'));
ok(await texto('.lab-sinal') === '<' && /menor que 3\/3/.test(await texto('#lab-frase')), 'mexer na segunda muda o sinal e a frase');
await foto('2-comparar');
await page.click('#lab-duas');
ok(await page.locator('[data-pizza]').count() === 1, 'volta a uma pizza');

// Desafios: errar explica, mexer limpa, acertar paga uma vez só
const antes = await moedas();
await aba('desafios');
await page.click('[data-faz=conferir]');
ok(/Ainda não/.test(await texto('.lab-res')) && /está em 50%/.test(await texto('.lab-res')), 'errado explica sem dar a resposta');
ok(await page.evaluate(() => document.querySelector('[data-faz=conferir]').getBoundingClientRect().bottom <= document.querySelector('.barra-inferior').getBoundingClientRect().top), 'a correção e o botão ficam acima da barra de baixo');
await foto('3-errado');
await passo('pn+');
ok(await page.locator('.lab-res').count() === 0, 'mexer de novo tira o aviso de erro');
await page.click('[data-faz=conferir]'); await page.waitForSelector('[data-faz=avancar]');
ok(/\+2 moedas/.test(await texto('.lab-res')) && await moedas() === antes + 2, 'o 1º desafio dá 2 moedas');
await page.waitForFunction((n) => document.querySelector('#topo-moedas span').textContent === String(n), antes + 2);
ok(await texto('#lab-conta') === '1/3', 'a aba conta 1/3 e as moedas do topo mudam');
await foto('4-certo');
await passo('pn-');
ok(/Certo!/.test(await texto('.lab-res')), 'mexer depois de acertar não apaga o acerto');

// Sai e volta: continua no 2º, na mesma aba
await page.click('#topo-voltar'); await page.waitForSelector('[data-aba=labs][aria-selected=true]');
ok(await page.locator('[data-lab=pizza] .feito').count() === 1, 'a lista de Jogos e laboratórios mostra 1 de 3');
await page.goBack(); await page.waitForSelector('[data-pizza]');
ok(/Desafio 2 de 3/i.test(await texto('.lab-pedido')), 'voltando, continua no 2º desafio, na aba Desafios');
for (const [n, d] of [[8, 12], [3, 5]]) { await por(n, d); await page.click('[data-faz=conferir]'); await page.click('[data-faz=avancar]'); }
ok(/Laboratório completo/.test(await texto('.lab-res')) && await moedas() === antes + 6, 'os 3 desafios dão 6 moedas ao todo');
ok(await page.getAttribute('#lab-proximo', 'href') === '#/labs/porcentagem', '"Próximo laboratório" leva ao seguinte');
await foto('5-completo');
await page.click('[data-faz=refazer]'); await por(6, 8); await page.click('[data-faz=conferir]'); await page.waitForSelector('[data-faz=avancar]');
ok(!/moedas/.test(await texto('.lab-res')) && await moedas() === antes + 6, 'fazer de novo não paga outra vez');
const feitos = await page.evaluate(async () => (await (await import('./js/export/snapshot.js')).gerarSnapshot()).feitos);
ok(feitos.labs.join() === 'pizza-1,pizza-2,pizza-3', 'os desafios feitos vão na exportação');
await aba('desafios'); await aba('explorar');
ok(await page.locator('.lab-mudou').count() === 1, 'volta para Explorar');

// Lição liberada: o caminho aparece e, na volta, a aba é a mesma
await P.dia('2027-05-10'); await P.abrir('#/labs/pizza');
await page.waitForSelector('#lab-licao'); await page.click('#lab-licao');
await page.waitForFunction(() => location.hash.startsWith('#/licao/'));
ok(true, 'com a habilidade aberta, "Ler a lição" leva à lição');

// Celular estreito e visual sem corte
await page.setViewportSize({ width: 320, height: 640 }); await P.abrir('#/labs/pizza'); await page.waitForSelector('#lab-duas'); await page.click('#lab-duas');
ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), '320 px: duas pizzas sem rolar para o lado');
await foto('6-320');
await page.setViewportSize({ width: 390, height: 800 });

// Defeitos antigos: controle que travava, campo que perdia o lugar e curva sem cor
await P.abrir('#/labs/cartesiano'); await page.locator('#px').scrollIntoViewIfNeeded();
const r = await page.locator('#px').boundingBox(); const meio = r.y + r.height / 2;
await page.mouse.move(r.x + r.width * 0.74, meio); await page.mouse.down();
for (const f of [0.6, 0.4, 0.2, 0.01]) await page.mouse.move(r.x + r.width * f, meio);
await page.mouse.up();
ok(await page.inputValue('#px') === '-4' && /\(-4, 1\)/.test(await texto('#lab-palco')), 'o controle do Plano cartesiano vai de ponta a ponta sem soltar');
await P.abrir('#/labs/medidas'); await page.click('#mk'); await page.keyboard.press('End'); await page.keyboard.type('789');
ok(await page.inputValue('#mk') === '150789' && /150\.789\.000 m/.test(await texto('#lab-palco')), 'digitar vários algarismos em Medidas');
await P.abrir('#/labs/funcao');
ok(await page.$eval('#lab-palco polyline', (e) => getComputedStyle(e).stroke) !== 'none', 'a curva do Gráfico de função aparece');

ok(P.erros.length === 0, `sem erro no console ${P.erros.join(' | ')}`);
await browser.close();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
