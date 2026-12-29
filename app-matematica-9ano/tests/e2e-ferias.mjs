// Ponta a ponta das férias: cartões na Início, missão de férias com XP em dobro, uma por dia e sequência guardada.
// Uso: servidor na porta 8080 e  node tests/e2e-ferias.mjs
import { readFileSync } from 'node:fs';
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const cal = JSON.parse(readFileSync(new URL('../js/data/calendario.json', import.meta.url), 'utf8'));
cal.habilidades = cal.habilidades.map((h) => ({ ...h, desde: '2027-06-01' }));
cal.pausas = [{ de: '2027-07-12', ate: '2027-07-30', nome: 'Recesso de julho' }];

const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-07-09', { viewport: { width: 390, height: 800 } });
const { page } = P;
await P.ctx.route('**/js/data/calendario.json', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(cal) }));
await P.abrir(); await P.cadastrar('Aluno Ferias');
await P.abrir('#/home');
await page.waitForSelector('.trilha-topo');
ok(await page.locator('#cartao-ferias').count() === 0, 'fora da pausa não há cartão de férias');

await P.dia('2027-07-20');
await P.abrir('#/home');
await page.waitForSelector('#cartao-ferias');
ok((await page.textContent('#cartao-pausa')).includes('Recesso de julho'), 'o cartão traz o nome da pausa');
ok((await page.textContent('#cartao-pausa')).includes('31/07/2027'), 'e o dia em que a sequência volta a contar');

await page.click('#cartao-ferias [data-acao="ferias"]');
await page.waitForSelector('[data-formato]');
ok((await page.textContent('body')).includes('Missão de férias'), 'a tela da questão diz Missão de férias');
const sessao = (await P.ler('config', 'sessao_atual')).value;
ok(sessao.tipo === 'ferias' && sessao.plano.length === 8, 'a sessão é de férias, com 8 questões');

// Sai no meio: a Início oferece continuar.
await P.abrir('#/home');
await page.waitForSelector('#cartao-ferias [data-acao="continuar"]');
ok(await page.locator('.trilha-momento [data-acao="continuar"]').count() === 0, 'um só cartão com o botão Continuar: o das férias');
await page.click('#cartao-ferias [data-acao="continuar"]');
await page.waitForSelector('[data-formato]');

for (let i = 0; i < 8; i++) {
  await page.waitForSelector('[data-formato]');
  await P.responder(true);
  await page.click('#proxima');
}
await page.waitForSelector('.indicador--xp');
ok((await page.textContent('body')).includes('Missão de férias concluída'), 'o Resultado tem o título das férias');
const r = (await P.ler('config', 'ultimo_resultado')).value;
ok(r.tipo === 'ferias' && r.xp >= 8 * 20, `XP em dobro (veio ${r.xp})`);
ok(r.streak === 0, 'a missão de férias não conta como dia de sequência');

await P.abrir('#/home');
await page.waitForSelector('#cartao-ferias');
ok((await page.textContent('#cartao-ferias')).includes('Amanhã tem outra'), 'só uma missão de férias por dia');
ok(await page.locator('#cartao-ferias button').count() === 0, 'sem botão depois de feita');

await browser.close();
console.log(estado.falhas ? `${estado.falhas} falha(s)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
