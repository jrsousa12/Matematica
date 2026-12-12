// Ponta a ponta do "Refazer só os erros" (F3.3): botão no resultado, rodada só com as erradas, sem XP e sem moedas.
// Uso: servidor na porta 8080 e  node tests/e2e-refazer.mjs
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-02-15', { viewport: { width: 360, height: 740 } });
const { page } = P;
await P.abrir(); await P.cadastrar('Aluno Refazer');

await P.abrir('#/home');
await page.click('[data-acao=missao]');
await page.waitForSelector('#comecar'); await page.click('#comecar');
await page.waitForSelector('[data-formato]');
await P.responderSessao((i) => i >= 2);                 // erra a partir da 3ª
await page.waitForSelector('#refazer-erros');
const botao = await page.textContent('#refazer-erros');
const erradas = Number(botao.match(/\((\d+)\)/)[1]);
ok(erradas >= 1, `o resultado oferece refazer os erros (${botao.trim()})`);
const antes = (await P.ler('progresso'))[0];

await page.click('#refazer-erros');
await page.waitForSelector('[data-formato]');
const sess = (await P.ler('config', 'sessao_atual')).value;
ok(sess.refazer === true && sess.plano.length === erradas && sess.plano.every((i) => i.origem === 'treino'), 'a rodada tem só as questões erradas');
await P.responderSessao(() => true);
await page.waitForSelector('.rotulo');
ok((await page.textContent('.rotulo')).includes('Erros refeitos'), 'o resultado se chama "Erros refeitos"');
ok(await page.locator('.indicador--xp').count() === 0, 'sem quadro de XP e moedas');
ok(await page.locator('#refazer-erros').count() === 0, 'tudo certo: sem botão de refazer');
const depois = (await P.ler('progresso'))[0];
ok(depois.xp_total === antes.xp_total && depois.moedas === antes.moedas, `XP e moedas iguais (${antes.xp_total}/${antes.moedas} -> ${depois.xp_total}/${depois.moedas})`);
ok(P.erros.length === 0, 'sem erros no console: ' + P.erros.join(' | '));

await P.ctx.close(); await browser.close();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
