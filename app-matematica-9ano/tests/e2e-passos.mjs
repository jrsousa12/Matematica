// Ponta a ponta da resolução passo a passo (F10.2): correção da missão, "Anterior" e exercício guiado da lição.
// Os passos são gravados direto no banco (não dependem de quais questões já têm resolução publicada).
// Uso: servidor na porta 8080 e  node tests/e2e-passos.mjs [--fotos]  (fotos em ferramentas/saida/fotos-passos/)
import { readFileSync, mkdirSync } from 'node:fs';
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const FOTOS = process.argv.includes('--fotos');
const PASTA = new URL('../../ferramentas/saida/fotos-passos/', import.meta.url).pathname;
if (FOTOS) mkdirSync(PASTA, { recursive: true });
const bal = (n, dir) => ({ molde: 'balanca', dados: { esquerda: dir, direita: [n], valorX: 5 }, descricao: 'Balança em equilíbrio.' });
const PASSOS = [
  { texto: 'Três caixas x mais 4 é o mesmo que 19.', conta: '3x + 4 = 19', figura: bal(19, ['x', 'x', 'x', 4]) },
  { texto: 'Tire 4 dos dois pratos.', conta: '3x = 15' },
  { texto: 'Divida os dois lados por 3.', conta: 'x = 5', figura: bal(5, ['x']) },
  { texto: 'Pronto: a caixa pesa 5.' },
];
const licao = JSON.parse(readFileSync(new URL('../../conteudo-2027/licoes/9N1.5.json', import.meta.url))).find((l) => l.id === '9N1.5_l01');
const guiado = licao.telas.find((t) => t.tipo === 'guiado');
guiado.questao = { ...guiado.questao, resolucao: PASSOS };
// Voz falsa: guarda o que seria falado.
const vozFalsa = () => {
  window.__falas = [];
  window.SpeechSynthesisUtterance = class { constructor(t) { this.text = t; } };
  Object.defineProperty(window, 'speechSynthesis', { value: { speak: (u) => window.__falas.push(u.text), cancel() {}, getVoices: () => [] } });
};

const browser = await chromium.launch();
async function pessoa(colorScheme, width) {
  const P = await novaPessoa(browser, '2027-02-15', { colorScheme, viewport: { width, height: 740 } });
  await P.page.addInitScript(vozFalsa);
  await P.abrir(); await P.cadastrar('Aluno Passos');
  return P;
}
const P = await pessoa('light', 320);
const { page } = P;
const quadro = page.locator('dialog.pp-quadro');
const fechou = () => quadro.waitFor({ state: 'detached', timeout: 3000 }).then(() => true, () => false); // o aviso de fechar chega logo depois do toque
const comPassos = async (r) => P.gravar('questoes_hab', (await P.ler('questoes_hab')).map((q) => ({ ...q, resolucao: r })));

await comPassos(PASSOS);
await page.click('[data-acao=missao]');
await page.waitForSelector('#comecar'); await page.click('#comecar');
await page.waitForSelector('[data-formato]');
ok(await page.locator('[data-passos]').count() === 0, 'antes de responder não há botão do passo a passo');
await P.responder(false);
ok(await page.locator('.feedback--erro [data-passos]').count() === 1, 'errou: a correção mostra "Ver passo a passo"');
await page.click('[data-passos]');
ok(await quadro.isVisible() && await quadro.locator('li').count() === 1, 'abre por cima da tela, só com o 1º passo');
ok(await quadro.locator('[data-pp-volta]').isDisabled(), 'no 1º passo, Anterior fica desligado');
ok(await quadro.locator('.pp-figura svg').count() === 1, 'a figura do passo aparece');
await page.click('dialog [data-ouvir]');
ok(/3x mais 4 igual a 19/.test((await page.evaluate(() => window.__falas)).join(' ')), 'o alto-falante lê o passo, com a conta');
const fig1 = await quadro.locator('.pp-figura').innerHTML();
await page.click('[data-pp-vai]');
ok(await quadro.locator('li').count() === 2 && await quadro.locator('.pp-figura').innerHTML() === fig1, 'Próximo passo soma o 2º; sem figura nova, fica a de antes');
await page.evaluate(() => { window.__falas = []; }); await page.click('dialog [data-ouvir]');
const falas = (await page.evaluate(() => window.__falas)).join(' ');
ok(/Tire 4/.test(falas) && !/Três caixas/.test(falas), 'o alto-falante lê só o passo da vez');
await page.click('[data-pp-volta]');
ok(await quadro.locator('li').count() === 1, 'Anterior volta um passo');
await page.click('[data-pp-vai]'); await page.click('[data-pp-vai]');
ok(await quadro.locator('.pp-figura').innerHTML() !== fig1, 'a figura muda junto com o passo');
await page.click('[data-pp-vai]');
ok(await quadro.locator('[data-pp-vai]').innerText() === 'Entendi' && await quadro.locator('.pp-agora .pp-conta').count() === 0, 'último passo: botão Entendi; passo sem conta não mostra linha vazia');
const cabe = await quadro.evaluate((d) => { const r = d.getBoundingClientRect(); return d.scrollWidth <= d.clientWidth && r.top >= 0 && r.bottom <= innerHeight + 1; });
ok(cabe, 'em 320 px, o quadro cabe na tela, sem rolar para o lado');
await page.click('[data-pp-volta]');
ok(await quadro.locator('li').count() === 1, '"Ver de novo" recomeça do 1º passo');
await page.keyboard.press('Escape');
ok(await fechou() && await page.locator('#proxima').isVisible(), 'Esc fecha e a correção continua lá');
await page.click('[data-passos]'); await page.mouse.click(160, 5);
ok(await fechou(), 'tocar fora fecha');
await page.click('[data-passos]'); await page.click('[data-pp-fechar]');
ok(await fechou(), 'o X fecha');
await page.click('[data-passos]');
for (let i = 0; i < PASSOS.length; i++) await page.click('[data-pp-vai]');
ok(await fechou(), '"Entendi" fecha');

await page.click('#proxima'); await page.waitForSelector('#ver-anterior');
await page.click('#ver-anterior'); await page.click('.rever [data-passos]');
ok(await quadro.isVisible(), 'o "Anterior" também abre o passo a passo');
await page.click('[data-pp-fechar]'); await page.click('#rever-voltar');
await P.responder(true);
ok(await page.locator('.feedback--acerto [data-passos]').count() === 1, 'acertou: o botão também aparece');
await page.click('[data-passos]');
await page.evaluate(() => { location.hash = '#/home'; });
ok(await fechou(), 'trocar de tela fecha o quadro');

// Questão sem resolução: nada muda na correção.
await comPassos(undefined);
await P.abrir('#/pratica'); await page.waitForSelector('[data-formato]');
await P.responder(false);
ok(await page.locator('[data-passos]').count() === 0 && await page.locator('#proxima').count() === 1, 'questão sem passos: a correção fica como sempre');

// Exercício guiado da lição.
await P.gravar('licoes_hab', [licao]);
await P.abrir(`#/licao/${licao.id}`);
while (!(await page.locator('.tela-licao--guiado').count())) await page.click('#avancar');
for (const t of ['-', '5']) await page.click(`[data-tecla="${t}"]`);
await page.click('#conferir'); await page.click('#resposta-guiada [data-passos]');
ok(await quadro.isVisible(), 'exercício guiado: o passo a passo abre');
ok(P.erros.length === 0, 'sem erros no console: ' + P.erros.join(' | '));
await P.ctx.close();

if (FOTOS) {
  const piloto = JSON.parse(readFileSync(new URL('../../conteudo-2027/rascunho/passos-piloto.json', import.meta.url)));
  for (const [esquema, larg] of [['light', 390], ['dark', 390], ['light', 320], ['dark', 1200]]) {
    const F = await pessoa(esquema, larg);
    for (const [id, passos] of Object.entries(piloto)) {
      const r = await F.page.evaluate(async (p) => {
        (await import('./js/ui/passos.js')).abrirPassos(p);
        const d = document.querySelector('.pp-quadro'), estoura = [];
        for (let i = 0; i < p.length; i++) {
          d.querySelectorAll('.pp-conta, .pp-lista').forEach((e) => { if (e.scrollWidth > e.clientWidth + 1) estoura.push(i + 1); });
          if (i < p.length - 1) d.querySelector('[data-pp-vai]').click();
        }
        return estoura;
      }, passos);
      ok(r.length === 0, `${esquema} ${larg} ${id}: contas cabem na linha ${r}`);
      await F.page.waitForTimeout(350);
      await F.page.screenshot({ path: `${PASTA}${esquema}-${larg}-${id}.png` });
      await F.page.keyboard.press('Escape');
    }
    await F.ctx.close();
  }
}
await browser.close();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
