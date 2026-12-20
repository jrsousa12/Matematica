// Ponta a ponta da Etapa 4, apoio à lição: Reveja ao errar (F4.1), glossário e termos na lição (F4.2),
// Minhas colinhas (F4.4), curiosidade do dia (F4.5) e "Quero ler mais" (F4.6).
// Uso: servidor na porta 8080 e  node tests/e2e-estudo.mjs
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-02-15', { viewport: { width: 360, height: 740 } });
const { page } = P;
await P.abrir(); await P.cadastrar('Aluno Estudo');

// F4.5: curiosidade na tela inicial (story), a mesma no mesmo dia
const lerFato = async () => {
  await P.abrir('#/home'); await page.waitForSelector('[data-story="curiosidade"]');
  await page.click('[data-story="curiosidade"]');
  const t = await page.textContent('.sv__corpo p'); await page.keyboard.press('Escape'); return t;
};
const fato = await lerFato();
ok(fato.length > 20, 'a tela inicial mostra a curiosidade do dia');
ok(await lerFato() === fato, 'a curiosidade é a mesma no mesmo dia');

// F4.1: errar na missão e abrir o Reveja
await page.click('[data-acao=missao]');
await page.waitForSelector('#comecar'); await page.click('#comecar');
await page.waitForSelector('[data-formato]');
await P.responder(true); ok(await page.locator('#reveja').count() === 0, 'acertou: não tem botão de rever a lição');
await page.click('#proxima'); await page.waitForSelector('[data-formato]');
await P.responder(false);
await page.waitForSelector('#reveja');
ok(true, 'errou: aparece "Rever a lição"');
await page.click('#reveja');
await page.waitForSelector('.modal');
ok((await page.textContent('.modal h2')).includes('Reveja'), 'o Reveja abre a janela por cima da correção');
ok(await page.locator('.modal .resumo-licao li').count() >= 3, 'a janela mostra os tópicos da ficha');
ok(await page.locator('.modal a[href^="#/licao/"]').count() >= 1, 'a janela leva à lição completa');
await page.click('.modal button[data-fechar]');
ok(await page.locator('.modal').count() === 0, 'Fechar volta para a correção');
ok(await page.locator('#proxima').count() === 1, 'a correção continua na tela');

// F4.2 e F4.6: lição de teste com termo do glossário e texto longo
await P.gravar('licoes_hab', [{ id: 'T_l01', habilidade: '9N1.5', titulo: 'Lição de teste', telas: [
  { tipo: 'ideia', texto: 'Uma fração equivalente vale o mesmo, e o numerador muda junto.' },
  { tipo: 'exemplo', titulo: 'Exemplo', enunciado: 'Quanto é 1 + 1?', passos: ['1 + 1 = [[2]]', 'Resposta: 2'] }],
leia_mais: ['Primeiro parágrafo do texto longo.', 'Segundo parágrafo com [[destaque]].'] }]);
await P.abrir('#/licao/T_l01');
await page.waitForSelector('.termo');
const termos = await page.locator('.termo').allTextContents();
ok(termos.join('|') === 'fração equivalente|numerador', `os termos da tela ficam sublinhados (${termos.join('|')})`);
await page.click('.termo >> nth=0');
await page.waitForSelector('.modal');
ok((await page.textContent('.modal h2')) === 'fração equivalente', 'tocar no termo abre a explicação');
ok((await page.textContent('.modal')).includes('Exemplo'), 'a explicação traz um exemplo');
await page.keyboard.press('Escape');
ok(await page.locator('.modal').count() === 0, 'Esc fecha a explicação');
for (let i = 0; i < 6 && !(await page.locator('.tela-licao--fim').count()); i++) await page.click('#avancar'); // há também o guiado do banco
await page.waitForSelector('.tela-licao--fim');
ok(await page.locator('#leia-mais').count() === 1, 'a tela final tem o "Quero ler mais"');
await page.click('#leia-mais');
await page.waitForSelector('.modal');
ok(await page.locator('.modal p[data-falar]').count() === 2, 'o texto completo aparece por cima');
await page.click('#fechar-leia');
await P.gravar('licoes_hab', [{ id: 'T_l02', habilidade: '9N1.5', titulo: 'Lição sem texto longo', telas: [
  { tipo: 'ideia', texto: 'Uma ideia curta.' }] }]);
await P.abrir('#/licao/T_l02');
await page.waitForSelector('.tela-licao');
for (let i = 0; i < 12 && !(await page.locator('.tela-licao--fim').count()); i++) await page.click('#avancar');
ok(await page.locator('#leia-mais').count() === 0, 'lição sem "leia_mais": não tem o botão');

// F4.2: tela do glossário e busca
await P.abrir('#/estudar');
ok(await page.locator('a[href="#/glossario"]').count() === 1 && await page.locator('a[href="#/colinhas"]').count() === 1, 'a aba Estudar tem os dois atalhos');
await page.click('a[href="#/glossario"]');
await page.waitForSelector('.glossario__termo');
ok(await page.locator('.glossario__termo').count() >= 30, 'o glossário lista os termos');
await page.fill('#busca-glossario', 'HIPOTENUSA');
const achados = await page.locator('.glossario__termo h2').allTextContents();
ok(achados.includes('hipotenusa') && achados.length < 6, `a busca filtra (sem diferenciar maiúscula): ${achados.join(', ')}`);
await page.fill('#busca-glossario', 'funcao');
ok((await page.locator('.glossario__termo h2').allTextContents()).includes('função'), 'a busca ignora acento');

// F4.4: Minhas colinhas
await P.abrir('#/colinhas');
await page.waitForSelector('.erro-caderno');
ok(await page.locator('.erro-caderno').count() >= 1, 'as colinhas listam as habilidades abertas com lição');
const estudoAntes = (await P.ler('config', 'missoes_dia'))?.value?.contagem?.estudo ?? 0;
await page.click('.erro-caderno summary');
await page.waitForTimeout(300);
const missoesDia = (await P.ler('config', 'missoes_dia'))?.value;
ok(missoesDia?.dia === '2027-02-15' && missoesDia.contagem.estudo === estudoAntes + 1,
  `abrir a colinha conta para as missões do dia (P5b): ${estudoAntes} -> ${missoesDia?.contagem?.estudo}`);
ok(await page.locator('.erro-caderno[open] .resumo-licao li').count() >= 3, 'abrir mostra a ficha');
ok(await page.locator('.erro-caderno[open] a[href^="#/ficha/"]').count() === 1, 'a colinha leva à ficha completa');
ok(await page.locator('.barra-inferior a[aria-current="page"][data-aba="estudar"]').count() === 1, 'aba Estudar marcada');

ok(P.erros.length === 0, 'sem erros no console: ' + P.erros.join(' | '));
await P.ctx.close(); await browser.close();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
