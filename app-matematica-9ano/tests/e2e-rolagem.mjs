// Voltar para onde estava: quem entra numa tela e volta reencontra o lugar do botão que tocou, com as partes abertas.
// Vale para a seta do topo, os botões "Voltar" e o voltar do celular. A barra de baixo abre no topo.
// Uso: servidor na porta 8080 e  node tests/e2e-rolagem.mjs
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';
import { codigoLiberacao } from '../js/motor/liberacao.js';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-07-01');
const { page } = P;
page.setDefaultTimeout(8000);
const y = () => page.evaluate(() => Math.round(window.scrollY));
const titulo = (t) => page.waitForFunction((x) => document.getElementById('titulo-pagina').textContent === x
  && !document.querySelector('#conteudo .estado--carregando'), t).then(() => page.waitForTimeout(200));
const rolarAte = async (sel) => {
  await page.locator(sel).first().evaluate((el) => el.scrollIntoView({ block: 'center', behavior: 'instant' }));
  await page.waitForTimeout(100);
  return y();
};
const perto = (a, b) => Math.abs(a - b) <= 3;

await P.abrir(); await P.cadastrar('Rol Teste');
// O ano todo aberto, para haver o que abrir no 2º bimestre do Mapa
await page.evaluate(async (c) => { await (await import('./js/db/hab-repo.js')).aceitarCodigo(c); }, codigoLiberacao(59));

// Perfil: cada botão, de cima a baixo, volta para o mesmo lugar pela seta do topo
await page.click('.barra-inferior [data-aba="perfil"]'); await titulo('Perfil');
ok(await y() === 0, 'Perfil aberto pela barra começa no topo');
for (const [sel, nome] of [['#bloco-loja', 'Loja'], ['a[href="#/album"]', 'Álbum de figurinhas'], ['a[href="#/cartas"]', 'Cartas colecionáveis'], ['a[href="#/sobre/privacidade"]', 'Sobre o app']]) {
  const antes = await rolarAte(sel);
  await page.locator(sel).first().click(); await titulo(nome);
  ok(antes > 200 && await y() === 0, `${nome}: abre no topo`);
  await page.click('#topo-voltar'); await titulo('Perfil');
  ok(perto(await y(), antes), `voltar de ${nome}: Perfil em ${await y()}, estava em ${antes}`);
}

// Seções abertas continuam abertas, senão a altura muda e o lugar se perde
await page.click('#sec-selos > summary');
const abertas = await rolarAte('a[href="#/sobre/fontes"]');
await page.click('a[href="#/sobre/fontes"]'); await titulo('Sobre o app');
await page.goBack(); await titulo('Perfil');
ok(await page.locator('#sec-selos[open]').count() === 1 && perto(await y(), abertas), 'voltar do celular: a seção Selos segue aberta, no mesmo lugar');

// Chegaram dados do outro celular: a tela é refeita sem sair do lugar
const evento = await page.evaluate(async () => (await import('./js/nuvem/envio.js')).CHEGOU);
await page.evaluate((n) => { document.querySelector('#conteudo > *').dataset.velho = '1'; window.dispatchEvent(new Event(n)); }, evento);
await page.waitForFunction(() => !document.querySelector('[data-velho]') && document.querySelector('#sec-selos'));
await page.waitForTimeout(200);
ok(perto(await y(), abertas), 'dados novos do outro celular: o Perfil é refeito no mesmo lugar');

// Barra de baixo: sempre no topo
await page.click('.barra-inferior [data-aba="estudar"]'); await titulo('Estudar');
await page.click('.barra-inferior [data-aba="perfil"]'); await titulo('Perfil');
ok(await y() === 0, 'pela barra de baixo, o Perfil abre no topo');

// Troféus vindos do Resultado: abre na seção; na volta, vale o lugar em que o aluno estava
await page.evaluate(() => { location.hash = '#/perfil/trofeus'; });
await page.waitForFunction(() => scrollY > 200 && document.querySelector('#sec-trofeus[open]')); // o app rola até a seção logo depois de abrir
const loja = await rolarAte('#bloco-loja');
await page.click('#bloco-loja'); await titulo('Loja');
await page.goBack(); await titulo('Perfil');
ok(perto(await y(), loja), 'Perfil aberto nos troféus: a volta vai para onde o aluno estava');

// Mapa: outro bimestre e a lista aberta
await page.click('.barra-inferior [data-aba="mapa"]'); await titulo('Mapa do ano');
const inicial = await page.locator('.mapa-lista a[data-habilidade]').first().getAttribute('data-habilidade');
await page.locator('.chip-bim[data-bim="2"]').first().click();
await page.waitForFunction((c) => document.querySelector('.mapa-lista a[data-habilidade]')?.dataset.habilidade !== c && document.querySelector('.mapa-lista a[data-habilidade]'), inicial);
await page.click('.mapa-lista summary');
const ultima = page.locator('.mapa-lista a[data-habilidade]').last();
const codigo = await ultima.getAttribute('data-habilidade');
const noMapa = await rolarAte(`.mapa-lista a[data-habilidade="${codigo}"]`);
await ultima.click(); await titulo('Habilidade');
await page.locator('a[href="#/mapa"].botao--voltar').click(); await titulo('Mapa do ano');
ok(await page.locator(`.mapa-lista[open] a[data-habilidade="${codigo}"]`).count() === 1 && perto(await y(), noMapa),
  `Mapa: volta para o mesmo bimestre, com a lista aberta, em ${await y()} (estava em ${noMapa})`);

// Início: bimestre recolhido que o aluno abriu
await page.click('.barra-inferior [data-aba="home"]'); await titulo('Início');
const faixa = page.locator('.trilha-faixa--botao').first();
await faixa.evaluate((f) => f.click());
const naInicio = await rolarAte('.trilha-faixa--botao[aria-expanded="true"]');
await page.evaluate(() => { location.hash = '#/glossario'; }); await titulo('Glossário');
await page.goBack(); await titulo('Início');
ok(await faixa.getAttribute('aria-expanded') === 'true' && perto(await y(), naInicio), 'Início: o bimestre aberto continua aberto, no mesmo lugar');

// Estudar: a busca continua escrita
await page.click('.barra-inferior [data-aba="estudar"]'); await titulo('Estudar');
await page.fill('#busca-estudar', 'potência');
await page.locator('.estudar-achado').first().click();
await page.waitForFunction(() => !location.hash.startsWith('#/estudar'));
await page.waitForTimeout(500);
await page.goBack(); await titulo('Estudar');
await page.locator('.estudar-achado').first().waitFor().catch(() => {});
ok(await page.inputValue('#busca-estudar') === 'potência' && await page.locator('.estudar-achado').count() > 0, 'Estudar: a busca e os resultados continuam lá');

ok(P.erros.length === 0, 'sem erros no console: ' + P.erros.join(' | '));
await P.ctx.close(); await browser.close();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
