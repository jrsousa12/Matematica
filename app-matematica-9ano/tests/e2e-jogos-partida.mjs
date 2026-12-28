// Ponta a ponta da J3: abertura (recorde, escolha da habilidade, contagem 3, 2, 1), erros explicados no fim
// e treino dos erros, nos 6 jogos rápidos.
// Uso: servidor na porta 8080 e  node tests/e2e-jogos-partida.mjs [--fotos]
import { mkdirSync } from 'node:fs';
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const fotos = process.argv.includes('--fotos');
if (fotos) mkdirSync('../ferramentas/saida/fotos-jogos', { recursive: true });
const { ok, estado } = conferidor();
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-03-01');
const { page } = P;
// Conquista nova (ex.: o 6º jogo usado) abre uma janela por cima: fecha e segue.
await page.addLocatorHandler(page.locator('.modal-fundo [data-f]'), (b) => b.click());
const foto = async (nome) => { if (fotos) await page.screenshot({ path: `../ferramentas/saida/fotos-jogos/${nome}.png`, fullPage: true }); };
await P.abrir(); await P.cadastrar('Aluno Partida');
const liberar = (codigos) => page.evaluate(async (cs) => {
  const { salvarCalendario } = await import('./js/db/hab-repo.js');
  await salvarCalendario({ versao: 'teste', habilidades: cs.map((codigo) => ({ codigo, desde: '2027-01-01' })) });
}, codigos);
const abrirJogo = async (id) => {
  await page.evaluate(() => { location.hash = '#/jogos'; });
  await page.waitForSelector('#t-jogos');
  await page.click(`a[data-jogo=${id}]`);
  await page.waitForSelector('[data-comecar]');
};
const moedas = async () => (await P.ler('progresso')).at(0)?.moedas ?? 0;
const dados = (arq) => page.evaluate(async (a) => (await fetch(`js/data/${a}`)).json(), arq);
const texto = (s) => page.textContent(s);
const proximo = async () => { await page.click('#jogo-proximo'); };

// ---------- Mito ou verdade: abertura, escolha, contagem, erros e treino ----------
await liberar(['9N1.5', '9N1.6']);
await abrirJogo('mitos');
ok(/Primeira partida/.test(await texto('[data-jogo-fala]')), 'sem recorde, o astronauta convida para a primeira partida');
ok(await page.locator('.jogo-habs label').count() === 3, 'duas habilidades cheias: misturadas e cada uma');
ok(/Todas misturadas/.test(await texto('.jogo-habs')) && /12 afirmações/.test(await texto('.jogo-habs')), 'opções com a quantidade de afirmações');
ok(/Hoje ainda valem 3 partidas/.test(await texto('[data-jogo-paga]')), 'aviso das moedas na abertura');
await foto('abertura');
const mitos = (await dados('jogos-mitos.json')).modos;
const porTexto = new Map(mitos.flatMap((m) => m.itens.map((i) => [i.texto, { ...i, habilidade: m.habilidade }])));

await page.check('[name=habilidade][value="9N1.6"]');
await page.click('[data-comecar]');
await page.waitForSelector('.jogo-conta');
ok(/3/.test(await texto('.jogo-conta strong')), 'a contagem começa em 3');
await page.click('.jogo-conta'); // um toque pula
await page.waitForSelector('[data-decida-texto]');

const jogarMitos = async (erradas) => {
  const vistos = [];
  for (let i = 0; i < 10; i++) {
    await page.waitForSelector('[data-decida-texto]');
    const t = await texto('[data-decida-texto]');
    vistos.push(t);
    const certa = porTexto.get(t).certa;
    await page.click(`[data-opcao="${i < erradas ? (certa === 'v' ? 'm' : 'v') : certa}"]`);
    await page.waitForSelector('#jogo-proximo');
    await proximo();
  }
  await page.waitForSelector('#jogo-de-novo');
  return vistos;
};
const vistos = await jogarMitos(3);
ok(vistos.every((t) => porTexto.get(t).habilidade === '9N1.6'), 'a habilidade escolhida é a única que aparece');
ok(await page.locator('.jogo-erro').count() === 3, 'os 3 erros aparecem em lista');
ok(/Os 3 que você errou/.test(await texto('[data-jogo-erros]')) && /Você disse (verdade|mito)/.test(await texto('.jogo-erro')), 'mostra o que respondeu');
ok((await texto('.jogo-erro')).includes(porTexto.get(vistos[0]).porque), 'mostra o porquê');
ok(await texto('#jogo-treinar') === 'Treinar os 3 que errei', 'botão de treinar os erros');
ok(await page.locator('#jogo-trocar').count() === 1, 'botão de trocar a habilidade');
await foto('fim-com-erros');

const antesTreino = await moedas();
await page.click('#jogo-treinar');
await page.waitForSelector('[data-decida-texto]');
ok(await page.locator('.jogo-conta').count() === 0, 'o treino começa sem contagem');
ok(/1 de 3/.test(await texto('[data-jogo-posicao]')) && /Treino dos erros/.test(await texto('.jogo-topo')), 'treino só com os 3');
for (let i = 0; i < 3; i++) {
  const t = await texto('[data-decida-texto]');
  const certa = porTexto.get(t).certa;
  await page.click(`[data-opcao="${i === 0 ? (certa === 'v' ? 'm' : 'v') : certa}"]`);
  await proximo();
}
await page.waitForSelector('#jogo-de-novo');
ok(/Treino não dá moedas/.test(await texto('.jogo-fim')), 'o fim do treino avisa que não vale');
ok((await moedas()) === antesTreino && (await P.ler('config', 'jogos')).value.partidas.mitos === 1, 'treino não paga nem conta partida');
ok(await texto('#jogo-treinar') === 'Treinar o que errei', 'um erro só: texto no singular');
await page.click('#jogo-treinar');
await page.waitForSelector('[data-decida-texto]');
const um = porTexto.get(await texto('[data-decida-texto]')).certa;
await page.click(`[data-opcao="${um}"]`); await proximo();
await page.waitForSelector('#jogo-de-novo');
ok(/Nenhum erro/.test(await texto('.jogo-fim')) && /acertou tudo o que tinha errado/.test(await texto('.jogo-fim')) && await page.locator('#jogo-treinar').count() === 0, 'treino limpo: sem botão de treinar');

await page.click('#jogo-de-novo');
await page.waitForSelector('.jogo-conta');
await page.waitForSelector('[data-decida-texto]'); // a contagem acaba sozinha
await page.click('.jogo-sair');
await page.waitForSelector('[data-comecar]');
ok(/Seu recorde é 7/.test(await texto('[data-jogo-fala]')), 'sair pelo X volta à abertura, com o recorde');
ok(await page.locator('[name=habilidade][value="9N1.6"]:checked').count() === 1, 'a escolha da habilidade continua marcada');
await page.check('[name=habilidade][value="todas"]');
await page.click('[data-comecar]');
await page.click('.jogo-conta');
await jogarMitos(0);
ok(/Nenhum erro/.test(await texto('.jogo-fim')) && /Que tal tentar outra habilidade/.test(await texto('.jogo-fim')), 'partida sem erro');
ok(/Novo recorde/.test(await texto('.jogo-fim')), 'recorde novo');
await foto('fim-sem-erro');
await page.click('#jogo-trocar');
await page.waitForSelector('[data-comecar]');
ok(/Consegue repetir/.test(await texto('[data-jogo-fala]')), 'com 10 de 10, o astronauta pede para repetir');

// Voltar no meio da contagem: a partida não começa por cima da outra tela
await page.click('[data-comecar]');
await page.waitForSelector('.jogo-conta');
await page.evaluate(() => { location.hash = '#/jogos'; });
await page.waitForSelector('#t-jogos');
await page.waitForTimeout(2500);
ok(await page.locator('[data-decida-texto]').count() === 0 && await page.locator('#t-jogos').count() === 1, 'sair no meio da contagem cancela a partida');

// Animações desligadas: sem contagem
await page.emulateMedia({ reducedMotion: 'reduce' });
await abrirJogo('mitos');
await page.click('[data-comecar]');
await page.waitForSelector('[data-decida-texto]');
ok(await page.locator('.jogo-conta').count() === 0, 'com movimento reduzido não há contagem');

// ---------- Decida rápido: cartão com a pergunta e a resposta marcada ----------
await liberar(['9N1.3']);
await abrirJogo('decida');
ok(await page.locator('.jogo-habs').count() === 0, 'uma habilidade só: a escolha some');
await page.click('[data-comecar]');
for (let i = 0; i < 10; i++) {
  await page.waitForSelector('[data-decida-texto]');
  await page.locator('[data-opcao]').first().click();
  await proximo();
}
await page.waitForSelector('#jogo-de-novo');
if (await page.locator('.jogo-erro').count()) {
  ok(/Racional ou irracional\?/.test(await texto('.jogo-erro')) && /Você marcou: /.test(await texto('.jogo-erro')) && /Certo: /.test(await texto('.jogo-erro')), 'Decida rápido mostra a pergunta, a marcada e a certa');
}
ok(await page.locator('#jogo-trocar').count() === 0, 'sem outra habilidade, sem "Trocar a habilidade"');

// ---------- Qual é?: pistas na lista de erros ----------
await liberar(['9N1.3', '9G1.6', '9G1.4']);
await abrirJogo('pistas');
ok(await page.locator('.jogo-habs').count() === 0, 'Qual é?: nenhuma habilidade enche a partida, sem escolha');
await page.click('[data-comecar]');
const pistas = (await dados('jogos-pistas.json')).itens;
for (let t = 0; t < 8; t++) {
  await page.waitForSelector('[data-pista]');
  const rotulos = (await page.locator('[data-opcao]').allTextContents()).map((x) => x.trim()).sort().join('|');
  const certa = pistas.find((i) => [...i.opcoes].sort().join('|') === rotulos).opcoes[0];
  if (t === 0) {
    while (!(await page.locator('#jogo-proximo').count())) {
      const erradas = (await page.locator('[data-opcao]').allTextContents()).map((x) => x.trim() !== certa); // texto inteiro: "17" não é "7"
      const livres = await page.locator('[data-opcao]').evaluateAll((bs) => bs.map((b) => !b.disabled));
      await page.locator('[data-opcao]').nth(erradas.findIndex((errada, i) => errada && livres[i])).click();
    }
  } else await page.evaluate((c) => [...document.querySelectorAll('[data-opcao]')].find((b) => b.textContent === c).click(), certa);
  await proximo();
}
await page.waitForSelector('#jogo-de-novo');
ok(await page.locator('.jogo-erro').count() === 1 && await page.locator('.jogo-erro li').count() === 3, 'Qual é? mostra as 3 pistas do que errou');
await page.click('#jogo-treinar');
await page.waitForSelector('[data-pista]');
ok(/1 de 1/.test(await texto('[data-jogo-posicao]')), 'treino do Qual é? com o item errado');

// ---------- Classifique: fichas na caixa errada ----------
await liberar(['9N1.3', '9G1.6', '9A1.8', '9G1.4']);
await abrirJogo('classifique');
ok(await page.locator('.jogo-habs label').count() >= 2, 'Classifique oferece a habilidade com 18 itens');
await page.click('[data-comecar]');
const classif = (await dados('jogos-classifique.json')).conjuntos;
const resolver = async (errar) => {
  const titulo = await texto('[data-classif-titulo]');
  const c = classif.find((x) => x.titulo === titulo);
  const mapa = Object.fromEntries(c.itens.map((i) => [i.texto, i.caixa]));
  if (errar) {
    const f = page.locator('[data-classif-banco] [data-ficha]').first();
    const certa = mapa[(await f.textContent()).trim()];
    await f.click();
    await page.click(`[data-caixa="${c.caixas.find((x) => x.id !== certa).id}"]`);
  }
  while (await page.locator('[data-classif-banco] [data-ficha]').count()) {
    const f = page.locator('[data-classif-banco] [data-ficha]').first();
    const caixa = mapa[(await f.textContent()).trim()];
    await f.click(); await page.click(`[data-caixa="${caixa}"]`);
  }
  await proximo();
};
for (let t = 0; t < 3; t++) { await page.waitForSelector('[data-ficha]'); await resolver(t === 0); }
await page.waitForSelector('#jogo-de-novo');
ok(await page.locator('.jogo-erro').count() === 1 && /Você pôs em /.test(await texto('.jogo-erro')) && /É /.test(await texto('.jogo-erro')), 'Classifique mostra a ficha e a caixa certa');
await page.click('#jogo-treinar');
await page.waitForSelector('[data-ficha]');
ok(await page.locator('[data-ficha]').count() === 1, 'treino do Classifique só com a ficha errada');
await resolver(false);
await page.waitForSelector('#jogo-de-novo');
ok(/Nenhum erro/.test(await texto('.jogo-fim')), 'treino do Classifique termina');

// ---------- Ordenar na reta: ordem certa com o decimal ----------
await liberar(['9N1.4', '9N1.6', '9N1.9']);
await abrirJogo('reta');
await page.click('[data-comecar]');
const reta = (await dados('jogos-reta.json')).itens;
const tocar = (x) => page.evaluate((v) => [...document.querySelectorAll('[data-numero]')].find((b) => b.textContent.trim() === v).click(), x);
const ordenar = async (errar) => {
  await page.waitForSelector('[data-numero]');
  const textos = (await page.locator('[data-numero]').allTextContents()).map((x) => x.trim());
  const item = reta.find((i) => i.valores.every((v) => textos.includes(v.t)));
  const ordem = [...item.valores].sort((a, b) => (item.ordem === 'crescente' ? a.v - b.v : b.v - a.v)).map((v) => v.t);
  if (errar) await tocar(ordem[4]);
  for (const x of ordem) await tocar(x);
  await proximo();
};
for (let t = 0; t < 5; t++) await ordenar(t === 0);
await page.waitForSelector('#jogo-de-novo');
ok(await page.locator('.jogo-erro').count() === 1 && await page.locator('.jogo-erro__ordem li small').count() === 5, 'reta mostra a ordem certa com o decimal');
await foto('fim-reta');
await page.click('#jogo-treinar');
await ordenar(false);
await page.waitForSelector('#jogo-de-novo');
ok(/1\s*de 1/.test(await texto('.jogo-fim')), 'treino da reta com a sequência errada');

// ---------- Memória: tabuleiro com muitos erros ----------
await liberar(['9N1.6', '9A1.1']);
await abrirJogo('memoria');
ok(await page.locator('.jogo-habs').count() === 0, 'memória: 8 pares não enchem 3 tabuleiros, sem escolha');
await page.click('[data-comecar]');
const tabuleiro = async (errar) => {
  await page.waitForSelector('[data-carta]');
  const ids = await page.$$eval('[data-carta]', (bs) => bs.map((b) => b.dataset.carta));
  const grupos = {}; ids.forEach((i) => { (grupos[i.slice(0, -1)] ??= []).push(i); });
  const [a, b] = Object.values(grupos);
  for (let i = 0; i < errar; i++) {
    await page.click(`[data-carta="${a[0]}"]`); await page.click(`[data-carta="${b[0]}"]`);
    await page.waitForFunction(() => document.querySelectorAll('.memoria-carta--aberta').length === 0);
  }
  for (const g of Object.values(grupos)) for (const id of g) await page.click(`[data-carta="${id}"]`);
  await proximo();
};
await tabuleiro(5); await tabuleiro(1); await tabuleiro(0);
await page.waitForSelector('#jogo-de-novo');
ok(await page.locator('.jogo-erro').count() === 1 && await page.locator('.jogo-erro li').count() === 4, 'memória mostra os pares do tabuleiro com muitos erros');
await page.click('#jogo-treinar');
await tabuleiro(0);
await page.waitForSelector('#jogo-de-novo');
ok(/Nada para rever/.test(await texto('.jogo-fim')), 'memória sem tabuleiro reprovado');

ok(P.erros.length === 0, `sem erros no console ${P.erros.join(' | ')}`);
await browser.close();
console.log(estado.falhas ? `\n${estado.falhas} FALHA(S)` : '\nTudo certo.');
process.exit(estado.falhas ? 1 : 0);
