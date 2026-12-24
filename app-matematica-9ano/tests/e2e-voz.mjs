// Ponta a ponta de "Ouvir o texto" (F2.1): alto-falante na questão (lê só o enunciado), na lição, no simulado (só pelo
// botão), "Ler as perguntas sozinho" e a escolha da voz nas Configurações. A voz do aparelho é trocada por uma falsa
// que só anota as frases (o Chromium sem tela não fala).
// Uso: servidor na porta 8080 e  node tests/e2e-voz.mjs
import { readFileSync } from 'node:fs';
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';
import { criarCodigoSimulado, mascaraDe, habilidadesDoBimestre } from '../js/motor/codigo-simulado.js';

const { ok, estado } = conferidor();
const indice = JSON.parse(readFileSync(new URL('../js/data/2027/indice.json', import.meta.url), 'utf8'));
const CODIGO = criarCodigoSimulado({ bimestre: 1, mascara: mascaraDe(indice.habilidades, 1, habilidadesDoBimestre(indice.habilidades, 1)), quantidade: 5, semente: 7 });
const licao = JSON.parse(readFileSync(new URL('../../conteudo-2027/licoes/9N1.5.json', import.meta.url))).find((l) => l.id === '9N1.5_l01');

// Voz falsa: anota as frases em window.__falado; cada frase "termina" logo depois.
const VOZ_FALSA = () => {
  window.__falado = [];
  const vozes = [{ name: 'Inglesa', lang: 'en-US', localService: true },
    { name: 'Luciana', lang: 'pt-BR', localService: true }, { name: 'Natural Brasil', lang: 'pt-BR', localService: false }];
  const fila = [];
  window.SpeechSynthesisUtterance = function (texto) { this.text = texto; };
  Object.defineProperty(window, 'speechSynthesis', { configurable: true, value: {
    getVoices: () => vozes, addEventListener() {},
    speak(u) { window.__falado.push({ texto: u.text, voz: u.voice?.name || '' }); const t = setTimeout(() => u.onend?.(), 50); fila.push(t); },
    cancel() { fila.splice(0).forEach(clearTimeout); }
  } });
};

const browser = await chromium.launch();
const A = await novaPessoa(browser, '2027-02-15');
const { page } = A;
await page.addInitScript(VOZ_FALSA);
await A.abrir(); await A.cadastrar('Aluno Voz');
const falado = () => page.evaluate(() => window.__falado);
const limpar = () => page.evaluate(() => { window.__falado = []; });
const ouviu = () => page.waitForFunction(() => window.__falado.length > 0); // espera a voz, não um tempo fixo
// o baú das missões do dia pode aparecer por cima de qualquer tela (as missões variam de aluno para aluno): fecha
await page.addLocatorHandler(page.locator('.bau-cena'), () => page.keyboard.press('Escape'));

// ---- Missão: botão no enunciado, lê só o enunciado
await page.click('[data-acao=missao]'); await page.waitForSelector('#comecar'); await page.click('#comecar');
await page.waitForSelector('[data-formato]');
ok(await page.locator('.card--questao [data-ouvir]').count() === 1, 'a questão tem o alto-falante');
await page.waitForTimeout(500);
ok((await falado()).length === 0, '"ler sozinho" vem desligado: nada é lido ao abrir');
await page.click('.card--questao [data-ouvir]'); await ouviu();
const enunciado = await page.locator('.enunciado').innerText();
const lido = (await falado()).map((f) => f.texto).join(' ');
ok(lido.length > 0, 'tocar no alto-falante lê o texto');
const alternativas = await page.locator('.alternativa').allInnerTexts();
ok(alternativas.length === 0 || alternativas.every((a) => !lido.includes(a.replace(/^[A-D]\s*/, '').trim()) || enunciado.includes(a.replace(/^[A-D]\s*/, '').trim())),
  'as alternativas não são lidas');
ok((await falado())[0].voz === 'Natural Brasil', 'usa a voz mais natural em português do Brasil');
await page.waitForTimeout(400);
ok(await page.getAttribute('.card--questao [data-ouvir]', 'aria-pressed') === 'false', 'o botão volta ao normal no fim da leitura');

// ---- Configurações: ligar "ler sozinho" e escolher a voz
await A.abrir('#/configuracoes'); await page.waitForSelector('#escolha-voz');
ok(await page.locator('#escolha-voz option').count() === 2, 'a lista mostra só as vozes em português');
ok(await page.locator('[data-pref="lerSozinho"][data-valor="nao"][aria-pressed="true"]').count() === 1, '"Ler as perguntas sozinho" começa desligado');
await page.selectOption('#escolha-voz', 'Luciana');
await limpar(); await page.click('#ouvir-exemplo'); await ouviu();
ok((await falado())[0]?.voz === 'Luciana', 'o exemplo usa a voz escolhida');
ok(await page.evaluate(() => localStorage.getItem('mat9_voz')) === 'Luciana', 'a voz escolhida fica guardada');
await page.click('[data-pref="lerSozinho"][data-valor="sim"]');
ok(await page.evaluate(() => localStorage.getItem('mat9_ler_sozinho')) === 'sim', '"ler sozinho" ligado e guardado');

// ---- Com "ler sozinho": a questão é lida ao abrir
await A.abrir('#/home'); await limpar();
await page.click('[data-acao=continuar], [data-acao=missao]');
if (await page.locator('#comecar').count()) await page.click('#comecar');
await page.waitForSelector('[data-formato]'); await ouviu();
ok((await falado()).length > 0 && (await falado())[0].voz === 'Luciana', 'com "ler sozinho", a questão é lida ao abrir, na voz escolhida');

// ---- Simulado: só pelo botão (o código aparece depois da missão do dia)
await A.responderSessao();
await A.abrir('#/praticar/simulado'); await limpar();
await page.fill('#codigo-simulado', CODIGO); await page.click('#form-simulado button');
await page.waitForSelector('[data-formato]'); await page.waitForTimeout(600);
ok((await falado()).length === 0, 'no simulado não lê sozinho');
ok(await page.locator('.modo-prova [data-ouvir]').count() === 1, 'no simulado o alto-falante continua disponível');

// ---- Lição: alto-falante em cada tela
await A.gravar('licoes_hab', [licao]);
await A.abrir(`#/licao/${licao.id}`); await page.waitForSelector('.tela-licao [data-ouvir]'); await limpar();
ok(await page.locator('.tela-licao [data-ouvir]').count() === 1, 'a tela da lição tem o alto-falante');
await page.click('.tela-licao [data-ouvir]'); await ouviu();
ok((await falado()).length > 0 && !(await falado()).some((f) => f.texto.includes('[[')), 'lê a tela da lição sem as marcas [[ ]]');
await page.click('#avancar'); await page.waitForTimeout(100);
ok(await page.locator('.tela-licao [data-ouvir][aria-pressed="true"]').count() === 0, 'trocar de tela para a leitura');
ok(A.erros.length === 0, 'sem erros no console: ' + A.erros.join(' | '));

// ---- Navegador sem voz: o botão não aparece
const B = await novaPessoa(browser, '2027-02-15');
await B.page.addInitScript(() => { delete window.speechSynthesis; delete window.SpeechSynthesisUtterance; });
await B.abrir(); await B.cadastrar('Aluno Sem Voz');
await B.page.click('[data-acao=missao]'); await B.page.waitForSelector('#comecar'); await B.page.click('#comecar');
await B.page.waitForSelector('[data-formato]');
ok(await B.page.locator('[data-ouvir]').count() === 0, 'sem voz no navegador, o alto-falante não aparece');
ok(B.erros.length === 0, 'sem voz: sem erros no console: ' + B.erros.join(' | '));

await browser.close();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
