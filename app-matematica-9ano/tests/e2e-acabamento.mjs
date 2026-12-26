// Acabamento P7b (Questão e Correção): numeração do erro sem repetir, balão legível nos dois céus,
// linha de contexto numa linha só e botão de seguir sempre à vista na correção longa.
// Uso (sobe o próprio servidor do app de teste):  node tests/e2e-acabamento.mjs
import { chromium, conferidor, novaPessoa, servirTester } from './auxiliar-e2e.mjs';

const T = await servirTester(8098);
const { ok, estado } = conferidor();
const browser = await chromium.launch();
const lum = (c) => { const [r, g, b] = c.match(/\d+/g).map(Number).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
const contraste = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + 0.05) / (y + 0.05); };

for (const esquema of ['light', 'dark']) {
  const P = await novaPessoa(browser, '2027-02-15', { url: T.url, viewport: { width: 360, height: 640 }, colorScheme: esquema });
  const { page } = P;
  await P.abrir(); await P.cadastrar('Aluno Acabamento');
  await P.abrir('#/home'); await page.click('[data-acao=missao]');
  await page.waitForSelector('#comecar'); await page.click('#comecar');
  await page.waitForSelector('[data-formato]');
  const alt = await page.evaluate(() => document.querySelector('.questao-meta').getBoundingClientRect().height);
  ok(alt < 30, `${esquema}: linha de contexto numa linha só (${Math.round(alt)} px)`);
  // acerto: balão legível
  await P.responder(true);
  const bal = async () => page.evaluate(() => { const e = document.querySelector('.fala-card__balao'); if (!e) return null; const s = getComputedStyle(e); return [s.color, s.backgroundColor]; });
  let b = await bal();
  if (b) ok(contraste(b[0], b[1]) >= 4.5, `${esquema}: balão do acerto com contraste ${contraste(b[0], b[1]).toFixed(1)}`);
  await page.click('#proxima'); await page.waitForSelector('[data-formato]');
  // erro: sem numeração dobrada e botão à vista
  await P.responder(false);
  const marc = await page.evaluate(() => getComputedStyle(document.querySelector('.passos-erro')).listStyleType);
  ok(marc === 'none', `${esquema}: passos do erro sem marcador automático (${marc})`);
  const texto = await page.evaluate(() => document.querySelector('.passos-erro').innerText);
  ok(!/1\.\s*1\./.test(texto), `${esquema}: sem "1. 1." na correção`);
  await page.evaluate(() => document.querySelector('.feedback').scrollIntoView({ block: 'start' })); await page.waitForTimeout(200);
  const vis = await page.evaluate(() => { const r = document.querySelector('#proxima').getBoundingClientRect(); return r.bottom <= innerHeight + 1 && r.top >= 0; });
  ok(vis, `${esquema}: botão de seguir à vista com a explicação longa na tela`);
  b = await bal();
  if (b) ok(contraste(b[0], b[1]) >= 4.5, `${esquema}: balão do erro com contraste ${contraste(b[0], b[1]).toFixed(1)}`);
  // P7b-3: no Resultado, XP e moedas sobem contando e o cartão de XP ganha o brilho
  await page.click('#proxima');
  await P.responderSessao(() => true);
  await page.waitForSelector('.indicador--xp', { timeout: 8000 });
  await page.waitForSelector('.indicador--brilha', { state: 'attached', timeout: 15000 }).catch(() => {}); // a rolagem revela uma parte por vez
  ok(await page.locator('.indicador--brilha').count() === 1, `${esquema}: cartão de XP com brilho no Resultado`);
  await page.waitForTimeout(1500);
  const xpFim = await page.$eval('.indicador--xp strong', (e) => e.textContent);
  const moFim = await page.$eval('.indicador--moeda strong', (e) => e.textContent);
  ok(/^\+[1-9]\d*$/.test(xpFim) && /^\+\d+$/.test(moFim), `${esquema}: contagem termina no valor final (${xpFim} XP, ${moFim} moedas)`);
  ok(P.erros.length === 0, `${esquema}: sem erros no console ${P.erros.join(' | ')}`);
  await P.ctx.close();
}
// P7 (conteúdo grande): o botão da missão responde já ao primeiro toque, mesmo logo depois de a Início aparecer
// (os toques são ligados antes de buscar as missões do dia).
for (let i = 0; i < 4; i++) {
  const P = await novaPessoa(browser, '2027-02-15', { url: T.url });
  await P.abrir(); await P.cadastrar('Aluno Toque');
  await P.page.click('[data-acao=missao]');
  // Espera a troca de tela (montar a missão demora em celular lento). Toque perdido não troca nunca e continua reprovando.
  await P.page.waitForURL((u) => !u.href.endsWith('/home'), { timeout: 8000 }).catch(() => {});
  ok(!P.page.url().endsWith('/home'), `toque ${i + 1}: o primeiro toque na missão leva à prática (${P.page.url().split('#')[1]})`);
  await P.ctx.close();
}
await browser.close(); T.parar();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
