// Ponta a ponta das Olimpíadas (B2, B3 e C1): Praticar, escolha da prova, treino com solução comentada, continuar depois,
// simulado com relógio, troca de resposta, entrega, resultado, tempo que acaba e as 100 questões desenhadas sem vazar.
// Uso: servidor na porta 8080 e  node tests/e2e-olimpiadas.mjs [--fotos]  (fotos em ferramentas/saida/fotos-olimpiadas/)
import { mkdirSync, readFileSync } from 'node:fs';
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';
import { PROVAS, SO_TREINO, doSimulado, doTema } from '../js/motor/olimpiadas.js';

const { ok, estado } = conferidor();
const FOTOS = process.argv.includes('--fotos'), PASTA = new URL('../../ferramentas/saida/fotos-olimpiadas/', import.meta.url).pathname;
if (FOTOS) mkdirSync(PASTA, { recursive: true });
const lista = JSON.parse(readFileSync(new URL('../js/data/2027/olimpiadas.json', import.meta.url), 'utf8'));
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-03-01', { deviceScaleFactor: FOTOS ? 2 : 1 }), { page } = P;
const foto = async (nome, inteira = true) => { if (FOTOS) { await page.waitForTimeout(400); await page.screenshot({ path: `${PASTA}${nome}.png`, fullPage: inteira, style: inteira ? '.barra-inferior { visibility: hidden }' : '' }); } };
const tela = (id) => page.waitForSelector(`#${id}`, { timeout: 8000 });
const texto = (s) => page.locator(s).first().innerText();
const guardado = async () => (await P.ler('config', 'olimpiadas'))?.value;
const moedas = async () => (await P.ler('progresso'))[0].moedas || 0;
const daTela = async () => { const id = await page.locator('[data-questao]').first().getAttribute('data-questao'); return lista.find((x) => x.id === id); };
const errada = (q) => (q.correta === 'A' ? 'B' : 'A');
const tocar = (l) => page.click(`.alternativa[data-valor="${l}"]`);

await P.abrir(); await P.cadastrar('Aluno Olímpico');
await P.abrir('#/praticar'); await foto('praticar');
await page.click('#bloco-olimpiadas'); await tela('t-olimpiadas');
ok(await page.locator('.bloco-aba').count() === 2 && (await texto('#t-olimpiadas')).includes('não vale nota'), 'Olimpíadas: duas provas, e avisa que é opcional');
await foto('escolha');
await page.click('#prova-obmep'); await tela('t-olimpiada');
ok(await page.locator('.olimpiada-tema').count() === 5 && (await texto('#t-olimpiada')).includes('2h30'), 'OBMEP: 5 temas e o formato da prova');
ok(await page.locator('a[target=_blank]').getAttribute('href') === 'https://obmep.org.br', 'link do site oficial');
await foto('obmep');

// ---- Treino
await page.click('[data-tema="contagem"]'); await tela('t-fazer-olimpiada');
let q = await daTela();
ok(q.id === doTema(lista, 'obmep', 'contagem')[0].id && await page.locator('.alternativa').count() === 5, 'treino: começa pela primeira fácil, com 5 alternativas');
await foto('treino');
await tocar(errada(q)); await page.waitForSelector('#proxima');
ok((await texto('.feedback--erro')).includes(q.explicacao_alternativas[errada(q)]) && await page.locator('.alternativa--correta').getAttribute('data-valor') === q.correta, 'errou: motivo da letra marcada e a certa em verde');
await foto('treino-correcao');
await page.click('[data-passos]'); await page.waitForSelector('.pp-quadro[open]'); await foto('passos', false);
ok((await texto('.pp-lista')).includes(q.resolucao[0].texto), 'solução comentada em passos');
await page.keyboard.press('Escape');
await page.click('#proxima'); await page.waitForFunction((id) => document.querySelector('[data-questao]')?.dataset.questao !== id, q.id);
await page.click('#sair'); await tela('t-olimpiada');
await page.click('[data-tema="contagem"]'); await tela('t-fazer-olimpiada');
ok(await page.locator('.pontos .errado').count() === 1 && (await daTela()).id !== q.id, 'saiu e voltou: continua na segunda');
const errou = q.id, antes = await moedas();
async function acertarTudo() {
  for (;;) { q = await daTela(); await tocar(q.correta); await page.waitForSelector('#proxima'); const fim = (await texto('#proxima')).includes('resultado'); await page.click('#proxima');
    if (fim) break; await page.waitForFunction((id) => document.querySelector('[data-questao]')?.dataset.questao !== id, q.id); }
  await tela('t-olimpiada-fim');
}
await acertarTudo();
ok((await texto('.contas-placar')) === '9 de 10' && (await texto('#t-olimpiada-fim')).includes('9 de 10 questões deste tema') && (await texto('#mais')) === 'Fazer mais 1', 'fim do treino: 9 de 10, a barra do tema e Fazer mais 1');
await page.click('#t-olimpiada-fim a.botao'); await tela('t-olimpiada');
ok((await texto('[data-tema="contagem"]')).includes('9 de 10'), 'trilha: 9 de 10 certas');
await page.click('[data-tema="contagem"]'); await tela('t-fazer-olimpiada');
ok((await daTela()).id === errou && await page.locator('.pontos span').count() === 1, 'próximo treino: só a que faltou');
await acertarTudo();
ok((await texto('#t-olimpiada-fim')).includes('tema completo') && await moedas() === antes + 10, 'tema completo: 10 moedas');
await foto('tema-completo');

// ---- Simulado
await P.abrir('#/olimpiadas/olitef'); await tela('t-olimpiada'); await foto('olitef');
ok((await texto('#t-olimpiada')).includes('1h40') && (await texto('#t-olimpiada')).includes('As fáceis valem 3 pontos'), 'OLITEF: 1h40 e os pontos do regulamento');
await page.click('[data-simulado="1"] .botao'); await tela('t-simulado-olimpiada');
const prova = doSimulado(lista, 'olitef', 1);
ok(await page.locator('.olimpiada-grade button').count() === 20 && await page.locator('#anterior').isDisabled(), 'simulado: 20 questões, na primeira não há Anterior');
await page.waitForFunction(() => document.querySelector('.olimpiada-relogio').textContent < '1:39:59');
ok(true, 'o relógio anda');
await tocar(errada(prova[0])); await tocar(prova[0].correta);
await page.waitForFunction(() => document.querySelectorAll('.olimpiada-grade .tem-resposta').length === 1);
ok(await page.locator('.alternativa--marcada').count() === 1 && await page.locator('.alternativa--marcada').getAttribute('data-valor') === prova[0].correta && await page.locator('.feedback').count() === 0, 'troca a resposta, sem correção');
await foto('simulado');
await page.click('#seguinte'); await tocar(errada(prova[1]));
await page.click('[data-ir="19"]');
ok((await daTela()).id === prova[19].id && await page.locator('#seguinte').isDisabled(), 'vai direto para a 20ª, sem Próxima');
await page.click('#anterior'); ok((await daTela()).id === prova[18].id, 'Anterior volta uma');
await page.waitForTimeout(5500); // passa do tempo de guardar sozinho
ok((await guardado()).simulados['olitef:1'].aberto.usado >= 5000, 'o tempo usado é guardado sozinho');
await page.click('#sair'); await tela('t-olimpiada');
ok((await texto('[data-simulado="1"]')).includes('2 de 20'), 'saiu no meio: mostra 2 de 20 respondidas');
await page.click('[data-simulado="1"] .botao'); await tela('t-simulado-olimpiada');
ok((await daTela()).id === prova[18].id, 'continua na questão em que parou');
await page.click('#entregar'); ok((await texto('.modal')).includes('18 questões estão em branco'), 'entregar avisa das em branco');
await foto('entregar', false);
await page.click('[data-nao]'); ok(await page.locator('.modal').count() === 0, 'dá para voltar à prova');
const moedasAntes = await moedas();
await page.click('#entregar'); await page.click('[data-sim]'); await tela('t-simulado-olimpiada-fim');
await page.goBack(); await tela('t-olimpiada'); ok(true, 'voltar do resultado cai na trilha, sem abrir outra prova');
await page.goForward(); await tela('t-simulado-olimpiada-fim');
ok((await texto('.contas-placar')) === '1 de 20' && (await texto('.card')).includes('3 de 74 pontos') && await moedas() === moedasAntes + 20, 'resultado: 1 de 20, 3 de 74 pontos e 20 moedas');
ok(await page.locator('[data-rever]').count() === 19 && (await texto(`[data-rever="${prova[1].id}"]`)).includes(prova[1].explicacao_alternativas[errada(prova[1])]) && (await texto(`[data-rever="${prova[2].id}"]`)).includes('em branco'), 'revê as 19 que faltaram, com o motivo');
await page.click(`[data-rever="${prova[2].id}"] [data-passos]`); await page.waitForSelector('.pp-quadro[open]'); await page.keyboard.press('Escape');
await foto('resultado', false);
await page.click('#t-simulado-olimpiada-fim > .botao'); await tela('t-olimpiada');
ok((await texto('[data-simulado="1"]')).includes('3 de 74') && await page.locator('[data-simulado="1"] a').count() === 2, 'trilha: melhor resultado, fazer de novo e rever');

// ---- Tudo certo, nada em branco; e o tempo que acaba
const gabarito = (p, c) => Object.fromEntries(doSimulado(lista, p, c).map((x) => [x.id, x.correta]));
const comAberto = async (chave, aberto) => { const g = await guardado(); g.simulados[chave] = { ...g.simulados[chave], aberto }; await P.gravar('config', [{ key: 'olimpiadas', value: g }]); };
await comAberto('obmep:1', { respostas: gabarito('obmep', 1), usado: 60000, atual: 19 });
await P.abrir('#/fazer-olimpiada/obmep/simulado/1'); await tela('t-simulado-olimpiada');
await page.click('#entregar'); ok((await texto('.modal')).includes('Todas as questões têm resposta'), 'nada em branco: avisa que está completo');
await page.click('[data-sim]'); await tela('t-simulado-olimpiada-fim');
ok((await texto('#t-simulado-olimpiada-fim')).includes('Você acertou todas!') && !(await texto('.card')).includes('pontos'), 'acertou as 20 da OBMEP: sem falar em pontos');
await comAberto('obmep:2', { respostas: {}, usado: 150 * 60000 - 2500, atual: 0 });
await P.abrir('#/fazer-olimpiada/obmep/simulado/2'); await tela('t-simulado-olimpiada-fim');
ok((await guardado()).simulados['obmep:2'].ultimo.emBranco === 20, 'o tempo acabou: entrega sozinho');

// ---- Endereços errados e arquivo que não chega
await P.abrir('#/fazer-olimpiada/enem/x'); await tela('t-olimpiadas'); ok(true, 'prova que não existe: volta para a escolha');
await P.abrir('#/fazer-olimpiada/olitef/simulado/2/fim'); await tela('t-olimpiada'); ok(true, 'resultado que não existe: volta para a trilha');
ok(P.erros.length === 0, `sem erros no console${P.erros.length ? `: ${P.erros[0]}` : ''}`);

// ---- As 100 questões no celular pequeno: nada vaza, 5 alternativas, figura desenhada
await page.setViewportSize({ width: 320, height: 640 });
const ruins = [];
for (const [prov, c] of [['obmep', 1], ['obmep', 2], ['olitef', 1], ['olitef', 2]]) {
  await comAberto(`${prov}:${c}`, { respostas: {}, usado: 0, atual: 0 });
  await P.abrir(`#/fazer-olimpiada/${prov}/simulado/${c}`); await tela('t-simulado-olimpiada');
  for (const [i, x] of doSimulado(lista, prov, c).entries()) {
    await page.click(`[data-ir="${i}"]`);
    const m = await page.evaluate(() => ({ id: document.querySelector('[data-questao]').dataset.questao, n: document.querySelectorAll('.alternativa').length, fig: document.querySelectorAll('.figura svg').length, vaza: document.documentElement.scrollWidth > innerWidth }));
    if (m.id !== x.id || m.n !== 5 || m.fig !== (x.figura ? 1 : 0) || m.vaza) ruins.push(x.id);
    if (FOTOS && x.figura) await page.locator('.card--questao').screenshot({ path: `${PASTA}q-${x.id}.png` });
  }
}
// As extras (as 20 e os lotes de 50) só existem no treino: guarda um treino com elas e responde uma a uma
for (const p of Object.values(PROVAS)) for (const { id: tema } of p.temas) {
  const extras = doTema(lista, p.id, tema).filter((x) => x.caderno === SO_TREINO), g = await guardado();
  g.treinos[`${p.id}:${tema}`] = { ids: extras.map((x) => x.id), respostas: [], fim: null };
  await P.gravar('config', [{ key: 'olimpiadas', value: g }]);
  await P.abrir(`#/fazer-olimpiada/${p.id}/${tema}`); await tela('t-fazer-olimpiada');
  for (const x of extras) {
    await page.waitForFunction((id) => document.querySelector('[data-questao]')?.dataset.questao === id, x.id);
    await tocar(errada(x)); await page.waitForSelector('#proxima');
    if (await page.locator('.alternativa').count() !== 5 || await page.evaluate(() => document.documentElement.scrollWidth > innerWidth)) ruins.push(x.id);
    await page.click('#proxima');
  }
  await tela('t-olimpiada-fim');
}
ok(!ruins.length, `as 200 questões cabem em 320 px, com figura e 5 alternativas${ruins.length ? `: ${ruins.join(', ')}` : ''}`);
await page.emulateMedia({ colorScheme: 'dark' }); await page.setViewportSize({ width: 390, height: 800 });
await P.abrir('#/olimpiadas/obmep'); await tela('t-olimpiada'); await foto('escuro-obmep');
await P.abrir('#/fazer-olimpiada/obmep/simulado/2'); await tela('t-simulado-olimpiada'); await tocar('C'); await foto('escuro-simulado');
await page.setViewportSize({ width: 1280, height: 800 }); await foto('computador-simulado');

// Primeira abertura sem o arquivo: mensagem de falha, sem travar
const S = await novaPessoa(browser, '2027-03-01', { serviceWorkers: 'block' });
await S.page.route('**/olimpiadas.json', (r) => r.abort());
await S.abrir(); await S.cadastrar('Sem Arquivo');
for (const h of ['#/olimpiadas', '#/fazer-olimpiada/obmep/contagem']) { await S.abrir(h); ok(await S.page.locator('#t-olimpiadas, #t-fazer-olimpiada').count() === 0 && (await S.page.locator('#conteudo').innerText()).length > 10, `${h} sem o arquivo: mostra a falha`); }

// Rodadas de 10: o tema com 60 questões traz 10, e o fim oferece mais 10
const R = await novaPessoa(browser, '2027-03-01');
await R.abrir(); await R.cadastrar('Rodadas'); await R.abrir('#/fazer-olimpiada/olitef/orcamento'); await R.page.waitForSelector('#t-fazer-olimpiada');
const vistas = [];
for (let i = 0; i < 10; i += 1) {
  if (i) await R.page.waitForFunction((id) => document.querySelector('[data-questao]')?.dataset.questao !== id, vistas.at(-1));
  vistas.push(await R.page.locator('[data-questao]').first().getAttribute('data-questao'));
  await R.page.click(`.alternativa[data-valor="${lista.find((x) => x.id === vistas.at(-1)).correta}"]`); await R.page.click('#proxima');
}
await R.page.waitForSelector('#t-olimpiada-fim');
ok((await R.page.locator('#t-olimpiada-fim').innerText()).includes('10 de 60 questões') && (await R.page.locator('#mais').innerText()) === 'Fazer mais 10', 'tema de 60: rodada de 10 e Fazer mais 10');
await R.page.click('#mais'); await R.page.waitForSelector('#t-fazer-olimpiada');
ok(await R.page.locator('.pontos span').count() === 10 && !vistas.includes(await R.page.locator('[data-questao]').first().getAttribute('data-questao')), 'a rodada seguinte traz outras 10');

await browser.close();
console.log(estado.falhas ? `${estado.falhas} falha(s)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
