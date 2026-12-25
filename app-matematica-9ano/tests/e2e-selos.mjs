// Ponta a ponta dos selos de conquista: coleção no Perfil (silhuetas, contagem, selo grande), rodada perfeita que dá
// o Bronze no Resultado, rodada com erro que não conta, movimento do Lendário, "reduzir movimento" e exportação.
// Uso: servidor na porta 8080 e  node tests/e2e-selos.mjs [--fotos]
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';
import { mkdirSync } from 'node:fs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const fotos = process.argv.includes('--fotos');
const pasta = '../ferramentas/saida/fotos-selos/';
if (fotos) mkdirSync(pasta, { recursive: true });
const P = await novaPessoa(browser, '2027-03-01', { timezoneId: 'America/Sao_Paulo' });
const { page } = P;
const foto = async (nome, sel) => { if (fotos) { await page.waitForTimeout(700); await (sel ? page.locator(sel) : page).screenshot({ path: `${pasta}${nome}.png` }); } };
const selos = async () => (await P.ler('config', 'selos'))?.value ?? null;
const missao = async (acerta) => {
  await P.abrir('#/inicio');
  await page.locator('[data-acao=missao]').first().click(); await page.waitForSelector('#comecar'); await page.click('#comecar');
  await P.responderSessao(acerta);
  await page.waitForSelector('.tela-ceu h1');
};

await P.abrir(); await P.cadastrar('Ana Clara');
await P.abrir('#/perfil');
const secao = page.locator('#sec-selos');
ok((await secao.locator('summary').innerText()).includes('Selos (0 de 25)'), 'o Perfil começa com 0 de 25 selos');
ok(await page.locator('#sec-selos[open]').count() === 0, 'a coleção começa fechada');
await secao.locator('summary').click();
ok(await secao.locator('[data-area-selo]').count() === 5 && await secao.locator('.selo-area--falta').count() === 25, '5 áreas e 25 silhuetas');
await secao.locator('[data-selo="N-2"]').click();
ok((await page.locator('.modal').innerText()).includes('Faltam 5 para este selo.'), 'tocar na silhueta diz quantas faltam');
ok(await page.locator('.modal .selo-area--vivo').count() === 0, 'selo que falta não se move');
await page.click('.modal [data-f]');
ok(await page.locator('.modal').count() === 0, 'Fechar fecha o selo grande');

// Rodada perfeita
await missao(() => true);
const novo = page.locator('.selo-novo');
ok(await novo.count() === 1 && (await novo.innerText()).includes('Novo selo: Bronze em Números'), 'missão perfeita: "Novo selo: Bronze em Números" no Resultado');
ok((await novo.innerText()).includes('1 rodada perfeita. Faltam 4 para o selo Prata.'), 'o cartão diz quantas faltam para a Prata');
ok(await novo.locator('img').evaluateAll((l) => l.length === 2 && l.every((i) => i.complete && i.naturalWidth > 0)), 'os 2 desenhos do selo carregam');
await foto('resultado', '.selo-novo');
ok((await selos())?.N.perfeitas === 1 && (await selos()).N.datas[0] === '2027-03-01', 'contagem e data guardadas no aparelho');

// Rodada com um erro
let n = 0;
await missao(() => n++ > 0);
ok(await novo.count() === 0 && (await selos()).N.perfeitas === 1, 'missão com um erro não conta e não mostra selo');

// Coleção com vários níveis
await P.gravar('config', [{ key: 'selos', value: { N: { perfeitas: 7, datas: ['2027-03-01', '2027-04-05'] },
  G: { perfeitas: 50, datas: ['2027-03-01', '2027-03-08', '2027-04-01', '2027-06-01', '2027-09-01'] } } }]);
await P.abrir('#/perfil');
await secao.locator('summary').click();
ok((await secao.locator('summary').innerText()).includes('7 de 25'), 'a coleção soma os selos das áreas');
const numeros = await secao.locator('[data-area-selo=N]').innerText();
ok(numeros.includes('2 de 5 selos') && numeros.includes('7 de 15 perfeitas para o selo Ouro'), 'Números: 2 selos e o que falta para o Ouro');
ok((await secao.locator('[data-area-selo=G]').innerText()).includes('Todos os selos desta área são seus!'), 'área completa avisa que está completa');
ok(await secao.locator('.selo-area--vivo').count() === 0, 'na coleção os selos ficam parados');
ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sem rolagem lateral no Perfil');
ok(await secao.locator('.selo-botao').evaluateAll((l) => l.every((b) => b.getBoundingClientRect().height >= 44)), 'cada selo tem área de toque de 44 px ou mais');
await foto('perfil-claro', '#sec-selos');
await secao.locator('[data-selo="G-5"]').click();
const modal = page.locator('.modal');
ok((await modal.innerText()).includes('Lendário em Geometria') && (await modal.innerText()).includes('01/09/2027'), 'selo grande com nome e data');
const movimentos = () => page.evaluate(() => document.querySelector('.modal').getAnimations({ subtree: true }).filter((a) => /^selo-/.test(a.animationName)).length);
ok(await movimentos() === 9, `Lendário com brilho, aura, raios, flutuação e 5 estrelas (${await movimentos()} movimentos)`);
await foto('lendario-claro');
// Um desenho por área e nível, e o movimento de cada nível
const grande = async (id, nivel) => page.evaluate(async ([a, n]) => {
  const { desenhoSelo } = await import('./js/ui/selos.js');
  const d = document.createElement('div'); d.innerHTML = desenhoSelo(a, n, { vivo: true }); document.querySelector('.modal').append(d);
  const imgs = [...d.querySelectorAll('img')]; imgs.forEach((i) => { i.loading = 'eager'; }); await Promise.all(imgs.map((i) => i.decode()));
  const aura = d.querySelector('.selo-area__aura'); const luz = d.querySelector('.selo-area__luz');
  const r = { nomes: imgs.map((i) => i.src.split('/').pop()).join(' '), movimentos: d.getAnimations({ subtree: true }).length,
    aura: aura && getComputedStyle(aura).backgroundImage, mascara: luz && await fetch(getComputedStyle(luz).maskImage.slice(5, -2)).then((x) => x.ok) };
  d.remove(); return r;
}, [id, nivel]);
const ouro = await grande('N', 3); const cristal = await grande('E', 4); const lendarioA = await grande('A', 5);
ok(ouro.nomes === 'centro-numeros-3-ouro.svg moldura-numeros-3-ouro.svg' && ouro.movimentos === 0, 'Ouro usa o desenho da área e fica parado');
ok(cristal.movimentos === 5 && cristal.mascara, `Cristal com faixa de luz, aura e 3 estrelas (${cristal.movimentos} movimentos)`);
ok(cristal.aura.startsWith('radial-gradient') && lendarioA.aura.startsWith('radial-gradient') && cristal.aura !== lendarioA.aura, 'a aura tem a cor da área');
await page.emulateMedia({ reducedMotion: 'reduce' });
ok(await movimentos() === 0, '"reduzir movimento" para o selo');
await page.emulateMedia({ reducedMotion: 'no-preference', colorScheme: 'dark' });
await foto('lendario-escuro');
await page.keyboard.press('Escape');
await foto('perfil-escuro', '#sec-selos');
await page.emulateMedia({ colorScheme: 'light' });

// Exportação
const arquivo = await page.evaluate(async () => (await import('./js/export/snapshot.js')).gerarSnapshot());
ok(arquivo.selos?.G.perfeitas === 50, 'os selos vão no arquivo exportado');
ok(P.erros.length === 0, `console limpo (${P.erros.join(' | ')})`);

await browser.close();
console.log(estado.falhas ? `${estado.falhas} falha(s)` : 'Tudo certo');
process.exit(estado.falhas ? 1 : 0);
