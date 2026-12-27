// Ponta a ponta da Etapa 7, motivação: acertos seguidos (F7.2), festa nos momentos grandes (F7.1) e compartilhar (F7.3).
// Uso: servidor na porta 8080 e  node tests/e2e-motivacao.mjs
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-03-01', { viewport: { width: 390, height: 800 } });
const { page } = P;
await P.abrir(); await P.cadastrar('Aluno Festa');

// F7.2: 3 acertos seguidos mostram o contador na 4ª questão
await page.click('[data-acao=missao]');
await page.waitForSelector('#comecar'); await page.click('#comecar');
for (let i = 0; i < 3; i++) {
  await page.waitForSelector('[data-formato]');
  ok(await page.locator('.seguidos').count() === 0, `questão ${i + 1}: ainda sem contador`);
  await P.responder(true); await page.click('#proxima');
}
await page.waitForSelector('.seguidos');
ok((await page.textContent('.seguidos')).includes('3 seguidos!'), 'depois de 3 acertos: "3 seguidos!"');
await P.responder(false); await page.click('#proxima'); await page.waitForTimeout(500);
ok(await page.locator('.seguidos').count() === 0, 'errou: o contador some');

// termina a missão e testa o botão de compartilhar
await P.responderSessao();
await page.waitForSelector('#compartilhar');
ok(true, 'o resultado da missão tem o botão Compartilhar');
await page.click('#compartilhar');
await page.waitForTimeout(400);
const copiado = await page.evaluate(() => navigator.clipboard.readText()).catch(() => '');
ok(/^Fiz \d+ de 8 na missão do dia/.test(copiado), `o texto é copiado quando não há menu de compartilhar (${copiado.slice(0, 40)})`);
ok(!/Aluno Festa/.test(copiado), 'o texto não leva o nome do aluno');

// F7.1: confete no nível novo / habilidade dominada (cartão com data-festa) e nunca com animações desligadas
const festa = async () => {
  await page.evaluate(() => { const c = document.querySelector('.tela-ceu'); c.insertAdjacentHTML('beforeend', '<section class="card recompensa" data-festa id="teste-festa"></section>'); });
  await page.evaluate(async () => { const m = await import('/js/ui/festa.js'); m.confete(); });
  return page.locator('.confete').count();
};
ok(await festa() === 1, 'com animações ligadas, o confete aparece');
const pecas = await page.evaluate(() => {
  const lista = [...document.querySelectorAll('.confete span')];
  const cores = new Set(lista.map((p) => getComputedStyle(p.querySelector('path')).stroke + getComputedStyle(p.querySelector('path')).fill));
  return { total: lista.length, animadas: lista.filter((p) => p.getAnimations().length === 1).length, cores: cores.size };
});
ok(pecas.total === 130 && pecas.animadas === 130, `130 peças desenhadas e em movimento (${pecas.total}, ${pecas.animadas})`);
ok(pecas.cores >= 6, `as peças têm várias cores (${pecas.cores})`);
await page.waitForSelector('.confete', { state: 'detached', timeout: 9000 });
ok(await page.locator('.confete').count() === 0, 'o confete some sozinho');
await page.evaluate(() => { document.documentElement.dataset.animacoes = 'off'; });
ok(await festa() === 0, 'com animações desligadas, não há confete');

// o treino relâmpago não mostra "seguidos" nem a missão é compartilhada em simulado: coberto nos testes puros
ok(P.erros.length === 0, `sem erros no console ${P.erros.join(' | ')}`);
await browser.close();
console.log(estado.falhas ? `\n${estado.falhas} FALHA(S)` : '\nTudo certo.');
process.exit(estado.falhas ? 1 : 0);
