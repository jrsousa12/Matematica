// Ponta a ponta da Etapa 10, estudo extra: "Fonte da questão" (F10.9), ficha para imprimir (F10.1) e tabelas interativas (F10.7).
// Uso: servidor na porta 8080 e  node tests/e2e-extras.mjs
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-03-01', { viewport: { width: 390, height: 800 } });
const { page } = P;
await P.abrir(); await P.cadastrar('Aluno Extras');

// F10.9: fonte na correção, recolhida
await page.click('[data-acao=missao]');
await page.waitForSelector('#comecar'); await page.click('#comecar');
await page.waitForSelector('[data-formato]');
await P.responder(true);
await page.waitForSelector('details.fonte');
ok(await page.locator('details.fonte[open]').count() === 0, 'a fonte começa recolhida');
await page.click('details.fonte summary');
ok(/Questão escrita pelo professor|inteligência artificial|prova pública|questão-modelo/.test(await page.textContent('details.fonte')), 'a fonte diz de onde veio a questão');
ok(!/bloco \d|descritor/.test(await page.textContent('details.fonte')), 'sem o jargão interno do conteúdo antigo');
await P.gravar('config', [{ key: 'sessao_atual', value: null }]);

// F10.1: ficha para imprimir
await P.abrir('#/ficha/9N1.5');
await page.waitForSelector('#imprimir-ficha');
await page.evaluate(() => { window.__impressa = null; window.print = () => { window.__impressa = document.getElementById('folha-impressa')?.innerHTML ?? ''; }; });
await page.click('#imprimir-ficha');
await page.waitForTimeout(400);
const html = await page.evaluate(() => window.__impressa);
ok(html && html.includes('Nome: ____'), 'a folha tem campo de nome e data');
ok((html.match(/folha__questao/g) || []).length === 4, 'a folha tem 4 questões');
ok(html.includes('folha__gabarito') && /1\) /.test(html), 'a folha tem o gabarito');
ok(await page.locator('#folha-impressa').isHidden(), 'na tela a folha fica escondida');
const css = await page.evaluate(() => [...document.styleSheets].flatMap((s) => { try { return [...s.cssRules]; } catch { return []; } }).some((r) => r.media?.mediaText === 'print'));
ok(css, 'há regras de impressão no CSS');

// F10.7: tabelas interativas
await P.abrir('#/estudar');
await page.waitForSelector('a[href="#/tabelas"]');
await page.click('a[href="#/tabelas"]');
await page.waitForSelector('.tabela-cores');
ok(await page.locator('.tabela-cores tbody tr').count() === 10, 'tabela de potências de 10 com 10 linhas');
ok(await page.locator('.tabela-destaque').count() > 10, 'a parte que muda está pintada');
await page.click('a[href="#/tabelas/quadrados"]');
await page.waitForSelector('text=√225 = 15');
ok(await page.locator('.tabela-cores tbody tr').count() === 15, 'tabela de quadrados com 15 linhas');

ok(P.erros.length === 0, `sem erros no console ${P.erros.join(' | ')}`);
await browser.close();
console.log(estado.falhas ? `\n${estado.falhas} FALHA(S)` : '\nTudo certo.');
process.exit(estado.falhas ? 1 : 0);
