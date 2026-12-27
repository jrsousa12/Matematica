// Ponta a ponta da Etapa 8, F8.8: jogo "Ordenar na reta" (toque nos números na ordem pedida).
// Uso: servidor na porta 8080 e  node tests/e2e-jogos-reta.mjs
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-03-01');
const { page } = P;
await P.abrir(); await P.cadastrar('Aluno Reta');
await page.evaluate(async () => {
  const { salvarCalendario } = await import('./js/db/hab-repo.js');
  await salvarCalendario({ versao: 'teste', habilidades: [] });
});
await page.evaluate(() => { location.hash = '#/jogos'; });
await page.waitForSelector('#t-jogos');
await page.click('a[data-jogo=reta]');
await page.waitForSelector('text=Este jogo abre em breve');
ok(true, 'Ordenar na reta sem habilidade liberada avisa em vez de abrir vazio');

// Ordenar na reta (F8.8): toque na ordem pedida; número fora da vez conta erro
const reta = await page.evaluate(async () => (await (await fetch('js/data/jogos-reta.json')).json()).itens);
await page.evaluate(async () => {
  const { salvarCalendario } = await import('./js/db/hab-repo.js');
  await salvarCalendario({ versao: 'teste', habilidades: ['9N1.4', '9N1.6', '9N1.9'].map((codigo) => ({ codigo, desde: '2027-01-01' })) });
});
await page.evaluate(() => { location.hash = '#/jogos'; });
await page.waitForSelector('#t-jogos');
await page.click('a[data-jogo=reta]');
await page.click('[data-comecar]');
for (let t = 0; t < 5; t++) {
  await page.waitForSelector('[data-numero]');
  ok(await page.locator('[data-numero]').count() === 5, `item ${t + 1}: 5 números no banco`);
  const textos = (await page.locator('[data-numero]').allTextContents()).map((x) => x.trim());
  const item = reta.find((i) => i.valores.length === 5 && i.valores.every((v) => textos.includes(v.t)));
  const ordenados = [...item.valores].sort((a, b) => (item.ordem === 'crescente' ? a.v - b.v : b.v - a.v)).map((v) => v.t);
  if (t === 0) { // um erro de propósito: tocar no último antes do primeiro
    await page.evaluate((x) => [...document.querySelectorAll('[data-numero]')].find((b) => b.textContent.trim() === x).click(), ordenados[4]);
    ok(/erros: 1/.test(await page.textContent('[data-reta-placar]')), 'número fora da vez conta um erro');
    ok(await page.locator('[data-numero]').count() === 5, 'número errado continua no banco');
  }
  for (const txt of ordenados) {
    await page.evaluate((x) => [...document.querySelectorAll('[data-numero]')].find((b) => b.textContent.trim() === x).click(), txt);
  }
  await page.waitForSelector('#jogo-proximo');
  ok(/Acertou/.test(await page.textContent('#jogo-correcao')), `item ${t + 1}: reta completa com poucos erros conta acerto`);
  ok(await page.locator('[data-posto]').count() === 5, `item ${t + 1}: 5 números na reta`);
  await page.click('#jogo-proximo');
}
await page.waitForSelector('#jogo-de-novo');
ok(/de 5/.test(await page.textContent('.jogo-fim')), 'partida do Ordenar na reta tem 5 itens');
ok((await P.ler('config', 'jogos')).value.partidas.reta === 1, 'partida do Ordenar na reta contada');

ok(P.erros.length === 0, `sem erros no console ${P.erros.join(' | ')}`);
await browser.close();
console.log(estado.falhas ? `\n${estado.falhas} FALHA(S)` : '\nTudo certo.');
process.exit(estado.falhas ? 1 : 0);
