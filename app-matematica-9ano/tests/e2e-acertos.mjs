// Ponta a ponta dos acertos visuais de 24/12/2026: ícones quadrados, seta de voltar, um título só,
// nomes curtos na trilha e laboratórios sem código interno.
import { chromium, novaPessoa, conferidor } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const b = await chromium.launch();
const P = await novaPessoa(b, '2027-03-02');
const { page } = P;
await P.abrir(); await page.click('#continuar'); await page.fill('#nome', 'Ana Clara'); await page.check('input[name=aceite]'); await page.click('button[type=submit]');
await page.waitForSelector('#comecar:visible'); await page.click('#comecar'); await page.waitForSelector('#pular-tour'); await page.click('#pular-tour'); await page.waitForSelector('.trilha-topo');

ok((await page.locator('.no__nome').allInnerTexts()).includes('Quatro operações'), 'trilha com nome curto');
ok(await page.locator('#topo-voltar').isHidden(), 'Início sem seta');
await P.abrir('#/praticar');
await page.waitForSelector('#t-praticar');
const icone = await page.locator('.blocos-dupla .bloco-aba__icone').first().boundingBox();
ok(Math.round(icone.width) === 60 && Math.round(icone.height) === 60, 'ícone do cartão menor é quadrado');
for (const [rota, volta] of [['caderno', 'praticar'], ['glossario', 'estudar'], ['album', 'colecao'], ['praticar/relampago', 'praticar'], ['loja', 'perfil'], ['habilidade/9N1.1', 'mapa'], ['estudar/licoes', 'estudar']]) {
  await P.abrir('#/' + rota);
  await page.waitForSelector('#topo-voltar:visible');
  ok(await page.getAttribute('#topo-voltar', 'href') === `#/${volta}`, `${rota}: a seta leva a ${volta}`);
  if (rota !== 'loja' && rota !== 'habilidade/9N1.1') ok(await page.locator('#conteudo h1:not(.sr)').count() === 0, `${rota}: o nome não se repete`);
}
await page.click('#topo-voltar');
await page.waitForSelector('#t-estudar');
ok(true, 'tocar na seta volta');
await P.abrir('#/habilidade/9N1.1');
await page.waitForSelector('.botao--voltar');
ok(await page.$eval('.botao--voltar', (e) => parseFloat(getComputedStyle(e).borderTopWidth) >= 1 && getComputedStyle(e).borderTopColor !== 'rgba(0, 0, 0, 0)'
  && getComputedStyle(e, '::before').borderLeftWidth === '3px'), '"Voltar ao mapa" tem contorno e seta');
await P.abrir('#/labs');
await page.waitForSelector('.lab-card');
ok(!/F9\./.test(await page.locator('#conteudo').innerText()), 'laboratórios sem os códigos internos');
ok(P.erros.length === 0, `sem erro no console (${P.erros.join(' | ')})`);
await b.close();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
