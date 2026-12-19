// Ponta a ponta do Caderno de erros (F3.1): vazio, erros da missão, tela, treino só com os erros.
// Uso: servidor na porta 8080 e  node tests/e2e-caderno.mjs
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-02-15', { viewport: { width: 360, height: 740 } });
const { page } = P;
await P.abrir(); await P.cadastrar('Aluno Caderno');

await P.abrir('#/caderno');
ok(await page.locator('.estado').count() === 1, 'sem erros: mostra o estado vazio');
ok(await page.locator('#treinar-erros').count() === 0, 'sem erros: sem botão de treinar');

await P.abrir('#/home');
await page.click('[data-acao=missao]');
await page.waitForSelector('#comecar'); await page.click('#comecar');
await page.waitForSelector('[data-formato]');
await P.responderSessao((i) => i >= 3);                 // erra as 3 primeiras
const fila = (await P.ler('revisao_hab')).filter((f) => f.tipo_item === 'questao');
ok(fila.length === 3, `3 erros na fila de revisão (${fila.length})`);

await P.abrir('#/praticar');
ok((await page.textContent('#bloco-erros')).includes('Revise seus erros (3)'), 'a aba Praticar mostra os 3 erros');
await page.click('#bloco-erros');
await page.waitForSelector('.erro-caderno');
ok(await page.locator('.erro-caderno').count() === 3, 'o caderno lista os 3 erros');
ok(await page.locator('.barra-inferior a[aria-current="page"][data-aba="praticar"]').count() === 1, 'aba Praticar marcada');
await page.click('.erro-caderno summary');
ok(await page.locator('.erro-caderno[open] :text("Resposta certa:")').count() >= 1, 'abrir mostra a resposta certa');

await page.click('#treinar-erros');
await page.waitForSelector('[data-formato]');
const sess = (await P.ler('config', 'sessao_atual')).value;
const ids = new Set(fila.map((f) => f.item));
ok(sess.plano.length === 3 && sess.plano.every((i) => ids.has(i.questao_id) && i.origem === 'treino'), 'o treino tem só as 3 questões erradas');
await P.responderSessao(() => true);
const depois = (await P.ler('revisao_hab')).filter((f) => f.tipo_item === 'questao');
ok(depois.length === 3 && depois.every((f) => f.etapa === 1), 'acertar no treino não adianta a revisão espaçada');
ok(P.erros.length === 0, 'sem erros no console: ' + P.erros.join(' | '));

await P.ctx.close(); await browser.close();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
