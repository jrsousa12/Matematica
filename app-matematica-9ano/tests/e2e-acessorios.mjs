// Ponta a ponta dos acessórios do astronauta: cartão em Minha coleção (silhuetas, vestir, trocar e tirar), baú grande com o
// prêmio já vestido, "Usar agora" e "Continuar sem usar", exportação e falha do desenho.
// Uso: servidor na porta 8080 e  node tests/e2e-acessorios.mjs [--fotos]
import { mkdirSync } from 'node:fs';
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const fotos = process.argv.includes('--fotos');
const pasta = '../ferramentas/saida/fotos-acessorios/';
if (fotos) mkdirSync(pasta, { recursive: true });
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-03-01');
const { page } = P;
const foto = async (nome) => { if (fotos) { await page.waitForTimeout(400); await page.screenshot({ path: `${pasta}${nome}.png` }); } };
const cartao = page.locator('#cartao-acessorios');
const recado = () => cartao.locator('[data-recado]').innerText();
const vestido = (onde, id) => page.waitForFunction(([s, i]) => document.querySelector(s)?.innerHTML.includes(i), [onde, id], { timeout: 4000 }).then(() => true, () => false);
const uso = () => page.evaluate(() => JSON.parse(localStorage.getItem(Object.keys(localStorage).find((k) => k.includes('mat9_aparencia'))) || 'null')?.acessorio ?? null);
const abrirBau = (id, botao) => page.evaluate(async ([i, b]) => {
  const { telaBau } = await import('./js/ui/bau.js');
  const fim = telaBau({ tipo: 'grande', moedas: 32, item: { tipo: 'acessorio', id: i }, trocado: false });
  const espera = (s) => new Promise((r) => { const t = setInterval(() => { const e = document.querySelector(s); if (e) { clearInterval(t); r(e); } }, 30); });
  (await espera('.bau-botao')).click();
  await espera('.bau--aberto');
  if (b) { document.querySelector(b).click(); await fim; }
}, [id, botao]);

await P.abrir(); await P.cadastrar('Ana Clara');
await P.abrir('#/colecao/acessorios');
await cartao.waitFor();
ok(await cartao.locator('.acessorio--falta').count() === 8 && await cartao.locator('[data-acessorio]').count() === 0, 'sem nenhum ganho: 8 silhuetas, nada para tocar');
ok((await recado()).includes('ainda não ganhou'), 'e o recado diz que ainda não ganhou nenhum');
await cartao.locator('.acessorio--falta').first().click();
ok(await uso() === null, 'tocar numa silhueta não veste nada');

await P.gravar('config', [{ key: 'acessorios', value: ['bone', 'capa'] }]);
await P.abrir('#/colecao/acessorios');
await cartao.waitFor();
ok(await cartao.locator('[data-acessorio]').count() === 2 && (await cartao.innerText()).includes('2 de 8'), 'dois ganhos: dois botões e "2 de 8"');
await cartao.locator('[data-acessorio=capa]').click();
ok(await vestido('.acessorios__astro', 'ac-coral') && await uso() === 'capa' && (await recado()).startsWith('Capa em uso'), 'tocar veste o astronauta na hora');
await cartao.scrollIntoViewIfNeeded(); await foto('perfil-claro');
await cartao.locator('[data-acessorio=bone]').click();
ok(await cartao.locator('[aria-pressed=true]').count() === 1 && await uso() === 'bone', 'um por vez: o boné troca a capa');
await P.abrir('#/inicio');
await page.locator('.trilha-mascote svg').waitFor();
ok(await vestido('.trilha-mascote', 'ac-ciano'), 'o astronauta da Início usa o boné');

// ---- Baú grande com acessório
await abrirBau('mochila-jato', null);
ok((await page.locator('.bau-premio').innerText()).includes('Mochila a jato') && await vestido('.mascote--bau', 'ac-aco'), 'o baú mostra o nome e o astronauta já vestido');
ok(await page.locator('.bau-item--acessorio img').evaluate(async (i) => { await i.decode(); return i.naturalWidth > 0; }), 'e o desenho do acessório');
const meio = await page.locator('.mascote--bau svg').boundingBox();
ok(Math.abs(meio.x + meio.width / 2 - page.viewportSize().width / 2) < 3, 'o astronauta fica no centro da tela');
const caixa = await page.locator('[data-usar]').boundingBox();
ok(caixa.y + caixa.height <= page.viewportSize().height, '"Usar agora" cabe na tela sem rolar');
ok(await page.evaluate(() => document.activeElement?.hasAttribute('data-usar')), 'o foco vai para "Usar agora"');
await foto('bau');
await page.click('.bau-link');
ok(await uso() === 'bone', '"Continuar sem usar" mantém o que estava em uso');
await abrirBau('mochila-jato', '[data-usar]');
ok(await uso() === 'mochila-jato' && await vestido('.trilha-mascote', 'ac-aco'), '"Usar agora" veste também o astronauta que estava por baixo');

// ---- Tirar, exportar e tema escuro
await P.gravar('config', [{ key: 'acessorios', value: ['bone', 'capa', 'mochila-jato'] }]);
await page.emulateMedia({ colorScheme: 'dark' });
await P.abrir('#/colecao/acessorios');
await cartao.waitFor(); await cartao.scrollIntoViewIfNeeded(); await foto('perfil-escuro');
await cartao.locator('[data-acessorio=mochila-jato]').click();
ok(await uso() === null && (await recado()).startsWith('Toque num'), 'tocar de novo tira');
const arquivo = await page.evaluate(async () => (await import('./js/export/snapshot.js')).gerarSnapshot());
ok(arquivo.bau?.acessorios.length === 3, 'os acessórios vão no arquivo exportado');
ok(P.erros.length === 0, `sem erros no console (${P.erros.join(' | ')})`);
await P.ctx.close();

// ---- Sem o desenho do acessório, o astronauta aparece sem ele
const F = await novaPessoa(browser, '2027-03-01');
await F.ctx.route('**/icons/acessorios/**', (r) => r.abort());
await F.abrir(); await F.cadastrar('Bruno');
await F.gravar('config', [{ key: 'acessorios', value: ['capa'] }]);
await F.abrir('#/colecao/acessorios');
await F.page.click('[data-acessorio=capa]');
ok(await F.page.locator('.acessorios__astro svg').count() === 1, 'sem o arquivo do acessório, o astronauta continua na tela');
await F.ctx.close();

await browser.close();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
