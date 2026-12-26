// Fase 6, passo 6.1e: questão com imagem (SVG) na tela. Monta as telas direto no navegador, sem banco, e serve um SVG falso
// no lugar de imagens/2027/. Confere: imagem na questão, ampliar e fechar (toque, Esc, voltar), voz lendo a descrição,
// imagem que falha (aparece a descrição), o resumo do Anterior/caderno/simulado (enunciadoQuestao) e a folha impressa.
// Uso: servidor na porta 8080 e  node tests/e2e-imagem.mjs [--fotos]  (fotos em ferramentas/saida/fotos-imagem/)
import { mkdirSync } from 'node:fs';
import { chromium, URL_APP, conferidor } from './auxiliar-e2e.mjs';

const FOTOS = process.argv.includes('--fotos');
const PASTA = new URL('../../ferramentas/saida/fotos-imagem/', import.meta.url).pathname;
if (FOTOS) mkdirSync(PASTA, { recursive: true });
const { ok, estado } = conferidor();

const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 120"><rect width="200" height="120" fill="#fff"/><polygon points="20,100 180,100 20,20" fill="#cfe3ff" stroke="#14203a" stroke-width="3"/><text x="90" y="116" font-size="12">4 cm</text></svg>';
const Q = (id, extra = {}) => ({ id, habilidade: '9N1.7', tipo: 'multipla_escolha', dificuldade: 'facil', enunciado: 'Qual é a área?',
  alternativas: ['6', '8', '12', '24'], correta: 'A', ativa: true,
  imagem: { arquivo: `${id}.svg`, descricao: 'Triângulo retângulo com base 4 cm e altura 3 cm.', fonte: 'gemini' }, ...extra });

const browser = await chromium.launch();
// Sem service worker: o roteamento do Playwright não enxerga o que o service worker busca.
const ctx = await browser.newContext({ viewport: { width: 390, height: 800 }, serviceWorkers: 'block' });
const page = await ctx.newPage();
const erros = [];
page.on('pageerror', (e) => erros.push(e.message));
await page.route('**/imagens/2027/**', (r) => (r.request().url().includes('quebrada')
  ? r.fulfill({ status: 404, body: 'x' }) : r.fulfill({ status: 200, contentType: 'image/svg+xml', body: SVG })));
await page.addInitScript(() => {
  window.__falado = [];
  window.SpeechSynthesisUtterance = function (t) { this.text = t; };
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
    getVoices: () => [{ name: 'Luciana', lang: 'pt-BR', localService: true }], addEventListener() {},
    speak(u) { window.__falado.push(u.text); setTimeout(() => u.onend?.(), 30); }, cancel() {} } });
});
await page.goto(URL_APP + 'index.html?x=' + Date.now());
await page.waitForSelector('#continuar:visible, #nome:visible'); // o app terminou de abrir: só então a tela de teste toma o lugar
await page.waitForTimeout(300);

const montar = (q, quem = 'corpoQuestao') => page.evaluate(async ([questao, f]) => {
  const ui = await import('./js/ui/questao-ui.js');
  document.body.innerHTML = '<main id="t" class="card"></main>';
  document.getElementById('t').innerHTML = ui[f](questao);
}, [q, quem]);

// ---- A questão
await montar(Q('9N1.7_q901'));
await page.waitForFunction(() => document.querySelector('.imagem-questao')?.complete);
ok(await page.locator('.figura--imagem img.imagem-questao').count() === 1, 'a questão mostra a imagem');
ok(await page.getAttribute('.imagem-questao', 'alt') === 'Triângulo retângulo com base 4 cm e altura 3 cm.', 'o alt da imagem é a descrição');
ok((await page.getAttribute('.imagem-questao', 'src')) === 'imagens/2027/9N1.7/9N1.7_q901.svg', 'o endereço é imagens/2027/<habilidade>/<arquivo>');
ok(await page.locator('.imagem-questao').evaluate((i) => i.naturalWidth > 0), 'a imagem carregou');
const fundo = await page.locator('.imagem-toque').evaluate((e) => getComputedStyle(e).backgroundColor);
ok(fundo === 'rgb(255, 255, 255)', 'moldura clara (o desenho é feito para fundo branco)');

// ---- Voz
const fala = await page.evaluate(async () => (await import('./js/ui/voz.js')).textoDaArea(document.getElementById('t')));
ok(fala.startsWith('Imagem: Triângulo retângulo com base 4 cm e altura 3 cm.'), 'a voz lê a descrição da imagem antes do enunciado');
ok(fala.includes('Qual é a área?'), 'e depois o enunciado');
ok(!fala.includes('24'), 'sem ler as alternativas');

// ---- Ampliar e fechar: toque, Esc, voltar
const aberta = () => page.locator('#imagem-ampliada').count();
await page.click('.imagem-toque');
ok(await aberta() === 1, 'tocar na imagem abre a tela cheia');
ok(await page.locator('#imagem-ampliada img').getAttribute('src') === 'imagens/2027/9N1.7/9N1.7_q901.svg', 'a tela cheia mostra a mesma imagem');
await page.click('#imagem-ampliada [data-fechar-imagem]');
ok(await aberta() === 0, 'o botão Fechar fecha');
await page.click('.imagem-toque'); await page.mouse.click(5, 790);
ok(await aberta() === 0, 'tocar fora da imagem fecha');
await page.click('.imagem-toque'); await page.keyboard.press('Escape');
ok(await aberta() === 0, 'a tecla Esc fecha');
await page.click('.imagem-toque'); await page.goBack(); await page.waitForTimeout(150);
ok(await aberta() === 0, 'o botão voltar fecha');
ok(await page.locator('.imagem-toque').count() === 1, 'depois de fechar a questão continua na tela');
await page.click('.imagem-toque'); await page.click('[data-fechar-imagem]'); await page.waitForTimeout(150);
await page.click('.imagem-toque'); await page.click('[data-fechar-imagem]'); await page.waitForTimeout(150);
ok(await page.evaluate(() => !history.state?.imagemAmpliada), 'fechar com o toque não deixa entrada sobrando no histórico');

// ---- Anterior, caderno, resultado do simulado e nova tentativa usam o mesmo desenho
await montar(Q('9N1.7_q902'), 'enunciadoQuestao');
ok(await page.locator('.figura--imagem img').count() === 1, 'o resumo da questão (Anterior, caderno, resultado) também mostra a imagem');

// ---- Imagem que não vem (sem internet e bimestre ainda não baixado)
await montar(Q('9N1.7_quebrada'));
await page.waitForSelector('.imagem-falta');
ok((await page.innerText('.imagem-falta')).includes('Triângulo retângulo com base 4 cm e altura 3 cm.'), 'imagem que falha vira a descrição numa caixa');
ok(await page.locator('.imagem-toque').count() === 0, 'sem a imagem não há toque para ampliar');
ok(/Imagem: Triângulo/.test(await page.evaluate(async () => (await import('./js/ui/voz.js')).textoDaArea(document.getElementById('t')))), 'a voz continua lendo a descrição');

// ---- Questão sem imagem não ganha nada
await montar(Q('9N1.7_q903', { imagem: undefined }));
ok(await page.locator('.figura--imagem').count() === 0, 'questão sem imagem não mostra moldura');

// ---- Folha impressa
await page.evaluate(async (q) => {
  const f = await import('./js/motor/folha-impressa.js');
  document.body.innerHTML = `<ol id="f">${f.htmlQuestaoImpressa(q, 1)}</ol>`;
}, Q('9N1.7_q904'));
ok(await page.locator('#f img.folha__imagem').getAttribute('alt') === 'Triângulo retângulo com base 4 cm e altura 3 cm.', 'a folha impressa leva a imagem');

// ---- Fotos nos 3 visuais, claro e escuro
if (FOTOS) {
  for (const visual of ['ceu', 'caderno', 'ilhas']) for (const tema of ['claro', 'escuro']) {
    const c2 = await browser.newContext({ viewport: { width: 390, height: 800 }, serviceWorkers: 'block', colorScheme: tema === 'escuro' ? 'dark' : 'light' });
    const p = await c2.newPage();
    await p.route('**/imagens/2027/**', (r) => r.fulfill({ status: 200, contentType: 'image/svg+xml', body: SVG }));
    await p.goto(URL_APP + 'index.html?x=' + Date.now()); await p.waitForTimeout(1000);
    await p.evaluate(async ([q, v, t]) => {
      document.documentElement.dataset.visual = v; document.documentElement.dataset.tema = t;
      const ui = await import('./js/ui/questao-ui.js');
      document.body.innerHTML = '<main class="card card--questao pilha" id="t"></main>';
      document.getElementById('t').innerHTML = ui.corpoQuestao(q);
    }, [Q('9N1.7_q905'), visual, tema]);
    await p.waitForTimeout(300);
    await p.screenshot({ path: `${PASTA}imagem-${visual}-${tema}.png` }); await c2.close();
  }
}

ok(erros.length === 0, 'sem erros no console' + (erros.length ? ': ' + erros[0] : ''));
await browser.close();
console.log(estado.falhas ? `${estado.falhas} falha(s)` : 'Tudo certo.');
process.exitCode = estado.falhas ? 1 : 0;
