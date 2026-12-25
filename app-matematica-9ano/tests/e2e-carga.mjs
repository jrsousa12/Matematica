// Ponta a ponta da tela de abertura (sinais em órbita): aparece antes do app, anda até o fim, sai sem atrasar; frases de
// primeira vez, dia a dia e versão nova; "Quem vai estudar?" fica livre; sem internet não prende; sem movimento.
// Uso: servidor na porta 8080 e  node tests/e2e-carga.mjs [--fotos]
import { mkdirSync } from 'node:fs';
import { chromium, conferidor, novaPessoa, URL_APP } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const FOTOS = process.argv.includes('--fotos') ? new URL('../../ferramentas/saida/fotos-carga/', import.meta.url).pathname : null;
if (FOTOS) mkdirSync(FOTOS, { recursive: true });
const browser = await chromium.launch();

// Segura o conteúdo até o teste soltar, para olhar a abertura parada no meio do caminho.
async function segurar(page, padrao) {
  let soltar;
  const porta = new Promise((r) => { soltar = r; });
  await page.route(padrao, async (rota) => { await porta; await rota.continue(); });
  return async () => { soltar(); };
}
const titulo = (page) => page.locator('#carga .carga__titulo').innerText();
const anel = (page) => page.evaluate(() => Number(document.querySelector('.carga__anel').style.strokeDashoffset));
const saiu = (page) => page.waitForSelector('#carga', { state: 'detached', timeout: 20000 });

const P = await novaPessoa(browser, '2027-03-10', { serviceWorkers: 'block' });
const { page } = P;

let soltar = await segurar(page, '**/js/data/2027/bimestre-1.json');
await page.goto(URL_APP, { waitUntil: 'commit' });
await page.waitForFunction(() => document.querySelector('#carga .carga__titulo')?.textContent);
ok(await titulo(page) === 'Preparando as questões', 'primeira vez: "Preparando as questões"');
await page.waitForFunction(() => Number(document.querySelector('.carga__anel').style.strokeDashoffset) < 0.8);
const meio = await anel(page);
ok(meio > 0.1, `o anel anda e ainda não está completo (${meio.toFixed(2)})`);
ok(await page.locator('#carga .carga__sinal').count() === 4, '4 sinais em órbita');
if (FOTOS) { await page.waitForTimeout(700); await page.screenshot({ path: `${FOTOS}primeira.png` }); }
await soltar();
await saiu(page);
ok(await page.locator('#nome, #continuar').count() > 0, 'saiu e mostrou o cadastro');
await page.unroute('**/js/data/2027/bimestre-1.json');
await P.cadastrar('Aluno Carga');

soltar = await segurar(page, '**/js/data/calendario.json');
await page.goto(URL_APP, { waitUntil: 'commit' });
await page.waitForFunction(() => document.querySelector('#carga .carga__titulo')?.textContent);
ok(await titulo(page) === 'Abrindo o seu céu...', 'dia a dia: "Abrindo o seu céu..."');
await soltar();
await saiu(page);
ok(await page.locator('.barra-inferior').isVisible(), 'saiu e a Início apareceu');

// Versão nova: a guardada é diferente da que está no controle.
await page.evaluate(() => localStorage.setItem('mat9_versao_vista', '0.0.1'));
const N = await novaPessoa(browser, '2027-03-10');
await N.abrir(); await N.cadastrar('Aluno Novo');
await N.page.evaluate(() => navigator.serviceWorker.ready.then(() => localStorage.setItem('mat9_versao_vista', '0.0.1')));
await N.page.reload({ waitUntil: 'commit' });
await N.page.waitForFunction(() => document.querySelector('#carga')?.dataset.situacao === 'nova', null, { polling: 'raf' }).then(
  () => ok(true, 'versão nova: "Preparando a versão nova"'), () => ok(false, 'versão nova: frase não apareceu'));
await saiu(N.page);

// Sem movimento pedido no aparelho: nada gira.
await page.emulateMedia({ reducedMotion: 'reduce' });
soltar = await segurar(page, '**/js/data/calendario.json');
await page.goto(URL_APP, { waitUntil: 'commit' });
await page.waitForSelector('.carga__orbita', { state: 'attached' });
await page.waitForFunction(() => getComputedStyle(document.querySelector('.carga__orbita')).animationName === 'none');
ok(true, 'com "reduzir movimento" os sinais ficam parados');
await soltar();
await saiu(page);

// Celular compartilhado: a abertura sai da frente enquanto se escolhe o aluno.
await page.evaluate(() => { localStorage.setItem('mat9_alunos', JSON.stringify([{ n: 1, nome: 'Ana', senha: 'x' }, { n: 2, nome: 'Bia', senha: 'y' }])); sessionStorage.clear(); });
await page.goto(URL_APP);
await page.waitForSelector('.escolher');
ok(await page.locator('#carga').isHidden(), '"Quem vai estudar?" sem a abertura por cima');

// Sem internet na primeira vez: aparece o aviso, sem a abertura presa.
const S = await novaPessoa(browser, '2027-03-10', { serviceWorkers: 'block' });
await S.page.route('**/js/data/blocos.json', (r) => r.abort());
await S.page.goto(URL_APP);
await saiu(S.page);
ok((await S.page.locator('#conteudo').innerText()).includes('Sem conexão'), 'sem internet: aviso visível e abertura removida');

ok(P.erros.length === 0, `sem erros na página (${P.erros.join(' | ')})`);
await browser.close();
console.log(`\n${estado.falhas} falha(s)`);
process.exit(estado.falhas ? 1 : 0);
