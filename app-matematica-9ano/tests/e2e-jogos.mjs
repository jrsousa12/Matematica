// Ponta a ponta da Etapa 8, F8.0: tela "Jogos e laboratórios" e a moldura comum dos jogos rápidos.
// A moldura é testada com um jogo de teste montado só dentro do navegador (o app ainda não tem jogo pronto).
// Uso: servidor na porta 8080 e  node tests/e2e-jogos.mjs
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-03-01');
const { page } = P;
await P.abrir(); await P.cadastrar('Aluno Jogos');

// Praticar abre a tela dos jogos (o cartão da Início saiu na P3c); a barra tem 5 botões (repaginação P2a)
await P.abrir('#/praticar');
ok(await page.locator('.barra-inferior a').count() === 5, 'a barra de baixo tem 5 botões');
await page.click('#t-praticar a[href="#/jogos"]');
await page.waitForSelector('#t-jogos');
ok(await page.textContent('#titulo-pagina') === 'Jogos e laboratórios', 'título da tela');
ok(await page.locator('[data-jogo]').count() === 6, 'os 6 jogos da fila aparecem');
ok(await page.locator('.selo-breve').count() === 0, 'Decida rápido, Jogo da memória, Mito ou verdade, Classifique e Qual é? e Ordenar na reta prontos; nenhum "Em breve"');
ok(await page.locator('a[data-jogo=decida]').count() === 1, 'Decida rápido abre pelo cartão');
ok(/Hoje ainda valem 3 partidas/.test(await page.textContent('[data-aviso-moedas]')), 'aviso das 3 partidas pagas do dia');
ok(await page.locator('a[data-lab]').count() === 0, 'a aba Jogos não mostra os laboratórios');

// Aba Laboratórios: os 12, o Voltar do laboratório cai nela e o Voltar dela vai ao Praticar
await page.click('[data-aba=labs]');
ok(await page.locator('a[data-lab]').count() === 12 && await page.locator('[data-jogo]').count() === 0, 'a aba Laboratórios mostra os 12');
ok(await page.locator('[data-aba=labs][aria-selected=true]').count() === 1, 'a aba aberta fica marcada');
await page.locator('a[data-lab]').first().click();
await page.waitForSelector('#lab-palco');
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await page.click('button[data-lab=barras]');
ok(await page.evaluate(() => window.scrollY) === 0, 'tocar num cartão de baixo sobe até o laboratório aberto');
await page.click('#topo-voltar');
await page.waitForSelector('[data-aba=labs][aria-selected=true]');
ok(await page.getAttribute('#topo-voltar', 'href') === '#/praticar', 'da aba Laboratórios, Voltar vai ao Praticar');
await page.click('[data-aba=jogos]');
ok(page.url().endsWith('#/jogos') && await page.locator('a[data-jogo]').count() === 6, 'volta para a aba Jogos');

// A aba Praticar leva à mesma tela (repaginação P2a)
await page.evaluate(() => { location.hash = '#/praticar'; });
await page.waitForSelector('a[href="#/jogos"]');
await page.click('a[href="#/jogos"]');
await page.waitForSelector('#t-jogos');
ok(true, 'o Perfil abre "Jogos e laboratórios"');

// Moldura com um jogo de teste: 2 itens, botões Certo e Errado
const montarTeste = () => page.evaluate(async () => {
  const { jogarRodada } = await import('./js/ui/jogo-rodada.js');
  const c = document.getElementById('conteudo');
  jogarRodada(c, {
    jogo: 'teste', titulo: 'Jogo de teste', sortear: () => [{ n: 1 }, { n: 2 }],
    desenharItem: (palco, item, responder) => {
      palco.innerHTML = `<p>Item ${item.n}</p><button id="t-certo">Certo</button><button id="t-errado">Errado</button>`;
      palco.querySelector('#t-certo').onclick = () => responder(true, 'Explicação do certo.');
      palco.querySelector('#t-errado').onclick = () => responder(false, 'Explicação do erro.');
    }
  });
});
const moedas = async () => (await P.ler('progresso')).at(0)?.moedas ?? 0;
const jogar = async (acertarPrimeiro) => {
  await page.click(acertarPrimeiro ? '#t-certo' : '#t-errado');
  await page.waitForSelector('#jogo-proximo');
  await page.click('#jogo-proximo');
  await page.waitForSelector('text=Item 2');
  await page.click('#t-errado');
  await page.click('#jogo-proximo');
  await page.waitForSelector('#jogo-de-novo');
};

const antes = await moedas();
await montarTeste();
await page.waitForSelector('text=Item 1');
ok(/1 de 2/.test(await page.textContent('[data-jogo-posicao]')), 'placar mostra o item 1 de 2');
await page.click('#t-certo');
await page.waitForSelector('.feedback--acerto');
ok(await page.locator('#t-errado').isDisabled(), 'depois de responder, o item trava');
ok(/1/.test(await page.textContent('[data-jogo-acertos]')), 'placar conta o acerto');
ok(/Explicação do certo/.test(await page.textContent('#jogo-correcao')), 'correção mostra a explicação do jogo');
await page.click('#jogo-proximo');
await page.click('#t-errado');
await page.waitForSelector('.feedback--erro');
ok(await page.textContent('#jogo-proximo') === 'Ver resultado', 'último item leva ao resultado');
await page.click('#jogo-proximo');
await page.waitForSelector('#jogo-de-novo');
const fim = await page.textContent('.jogo-fim');
ok(/1\s*de 2/.test(fim) && /Novo recorde/.test(fim), 'fim mostra os pontos e o recorde novo');
ok(/\+5 moedas/.test(fim) && (await moedas()) === antes + 5, 'partida terminada vale 5 moedas');

// Mais 3 partidas: só mais 2 pagam
await page.click('#jogo-de-novo'); await page.waitForSelector('text=Item 1'); await jogar(false);
ok(/Seu recorde: 1/.test(await page.textContent('.jogo-fim')), 'sem recorde novo, mostra o recorde guardado');
await page.click('#jogo-de-novo'); await page.waitForSelector('text=Item 1'); await jogar(true);
await page.click('#jogo-de-novo'); await page.waitForSelector('text=Item 1'); await jogar(true);
ok(/já ganhou moedas em 3 partidas/.test(await page.textContent('[data-jogo-moedas]')), 'a 4ª partida do dia não paga');
ok((await moedas()) === antes + 15, 'no máximo 15 moedas por dia');
const cfg = (await P.ler('config', 'jogos')).value;
ok(cfg.partidas.teste === 4 && cfg.pagas === 3 && cfg.recordes.teste.pontos === 1, 'config guarda partidas, pagas e recorde');
const xp = (await P.ler('progresso')).at(0)?.xp_total ?? 0;
ok(xp === 0, 'jogo não dá XP');

// Sair pelo X não conta a partida
await page.click('#jogo-de-novo'); await page.waitForSelector('text=Item 1');
await page.click('.jogo-sair');
await page.waitForSelector('#t-jogos');
ok(/já ganhou as moedas dos jogos hoje/.test(await page.textContent('[data-aviso-moedas]')), 'lista avisa que as moedas do dia acabaram');
ok((await P.ler('config', 'jogos')).value.partidas.teste === 4, 'sair pelo X não conta partida');

// Decida rápido (F8.3): sem habilidade liberada, avisa; liberando as três, joga uma partida de 10
await page.click('a[data-jogo=decida]');
await page.waitForSelector('text=Este jogo abre em breve');
ok(true, 'Decida rápido sem habilidade liberada avisa em vez de abrir vazio');
await page.evaluate(async () => {
  const { salvarCalendario } = await import('./js/db/hab-repo.js');
  await salvarCalendario({ versao: 'teste', habilidades: ['9N1.3', '9A1.8', '9G1.7'].map((codigo) => ({ codigo, desde: '2027-01-01' })) });
});
await page.evaluate(() => { location.hash = '#/jogos'; });
await page.waitForSelector('#t-jogos');
await page.click('a[data-jogo=decida]');
await page.waitForSelector('[data-decida-texto]');
const perguntas = new Set();
const oPares = { 'Racional ou irracional?': 'Racional', 'É função?': 'É função', 'Semelhantes ou não?': 'Semelhantes' };
for (let i = 0; i < 10; i++) {
  await page.waitForSelector('[data-decida-texto]');
  perguntas.add(await page.textContent('[data-decida-pergunta]'));
  ok(await page.locator('[data-opcao]').count() === 2, `item ${i + 1}: duas opções`);
  await page.locator('[data-opcao]').first().click();
  await page.waitForSelector('#jogo-proximo');
  if (i === 0) ok(/Acertou|Não foi dessa vez/.test(await page.textContent('#jogo-correcao')) && (await page.locator('#jogo-correcao p').count()) >= 2, 'correção mostra o resultado e o porquê');
  await page.click('#jogo-proximo');
}
await page.waitForSelector('#jogo-de-novo');
ok([...perguntas].every((p) => p in oPares), `perguntas do jogo conhecidas (${[...perguntas].join(' / ')})`);
ok(/de 10/.test(await page.textContent('.jogo-fim')), 'partida do Decida rápido tem 10 itens');
ok((await P.ler('config', 'jogos')).value.partidas.decida === 1, 'partida do Decida rápido contada');
await page.click('[data-ir-jogos]');
await page.waitForSelector('#t-jogos');
ok(await page.locator('a[data-jogo=decida] .pequeno.suave').count() >= 0, 'volta à lista de jogos');

// Jogo da memória (F8.1): sem habilidade liberada avisa; liberando, 3 tabuleiros de 8 cartas
await page.evaluate(async () => {
  const { salvarCalendario } = await import('./js/db/hab-repo.js');
  await salvarCalendario({ versao: 'teste', habilidades: [] });
});
await page.click('a[data-jogo=memoria]');
await page.waitForSelector('text=Este jogo abre em breve');
ok(true, 'Jogo da memória sem habilidade liberada avisa em vez de abrir vazio');
await page.evaluate(async () => {
  const { salvarCalendario } = await import('./js/db/hab-repo.js');
  await salvarCalendario({ versao: 'teste', habilidades: ['9N1.6', '9A1.1', '9M2.3', '9N1.9'].map((codigo) => ({ codigo, desde: '2027-01-01' })) });
});
await page.evaluate(() => { location.hash = '#/jogos'; });
await page.waitForSelector('#t-jogos');
await page.click('a[data-jogo=memoria]');
await page.waitForSelector('[data-carta]');
for (let t = 0; t < 3; t++) {
  await page.waitForSelector('[data-carta]');
  ok(await page.locator('[data-carta]').count() === 8, `tabuleiro ${t + 1}: 8 cartas`);
  if (t === 0) { // um erro de propósito: duas cartas de pares diferentes
    const ids = await page.$$eval('[data-carta]', (bs) => bs.map((b) => b.dataset.carta));
    const outra = ids.find((i) => i[0] !== ids[0][0]);
    await page.click(`[data-carta="${ids[0]}"]`); await page.click(`[data-carta="${outra}"]`);
    ok(/erros: 1/.test(await page.textContent('[data-memoria-placar]')), 'par errado conta um erro e as cartas desviram');
    await page.waitForFunction(() => document.querySelectorAll('.memoria-carta--aberta').length === 0);
  }
  for (const par of [0, 1, 2, 3]) {
    const ids = await page.$$eval('[data-carta]', (bs) => bs.map((b) => b.dataset.carta));
    const grupos = {}; ids.forEach((i) => { (grupos[i.slice(0, -1)] ??= []).push(i); });
    const abertos = await page.$$eval('.memoria-carta--par', (bs) => bs.map((b) => b.dataset.carta));
    const alvo = Object.values(grupos).find((g) => !abertos.includes(g[0]));
    for (const id of alvo) await page.click(`[data-carta="${id}"]`);
  }
  await page.waitForSelector('#jogo-proximo');
  ok(/Acertou/.test(await page.textContent('#jogo-correcao')), `tabuleiro ${t + 1}: concluído com poucos erros conta acerto`);
  await page.click('#jogo-proximo');
}
await page.waitForSelector('#jogo-de-novo');
ok(/de 3/.test(await page.textContent('.jogo-fim')), 'partida da memória tem 3 tabuleiros');
ok((await P.ler('config', 'jogos')).value.partidas.memoria === 1, 'partida da memória contada');

// Mito ou verdade (F8.5): mesmo desenho do Decida rápido, com outro arquivo; sem habilidade liberada avisa
await page.click('[data-ir-jogos]').catch(() => {});
await page.evaluate(() => { location.hash = '#/jogos'; });
await page.waitForSelector('#t-jogos');
await page.evaluate(async () => {
  const { salvarCalendario } = await import('./js/db/hab-repo.js');
  await salvarCalendario({ versao: 'teste', habilidades: [] });
});
await page.click('a[data-jogo=mitos]');
await page.waitForSelector('text=Este jogo abre em breve');
ok(true, 'Mito ou verdade sem habilidade liberada avisa em vez de abrir vazio');
await page.evaluate(async () => {
  const { salvarCalendario } = await import('./js/db/hab-repo.js');
  await salvarCalendario({ versao: 'teste', habilidades: ['9A1.4', '9A1.1', '9N1.6', '9N1.5'].map((codigo) => ({ codigo, desde: '2027-01-01' })) });
});
await page.evaluate(() => { location.hash = '#/jogos'; });
await page.waitForSelector('#t-jogos');
await page.click('a[data-jogo=mitos]');
for (let i = 0; i < 10; i++) {
  await page.waitForSelector('[data-decida-texto]');
  ok((await page.textContent('[data-decida-pergunta]')) === 'Mito ou verdade?', `afirmação ${i + 1}: pergunta Mito ou verdade?`);
  const rotulos = await page.$$eval('[data-opcao]', (bs) => bs.map((b) => b.textContent.trim()));
  if (i === 0) ok(rotulos.join('|') === 'Verdade|Mito', 'opções Verdade e Mito');
  await page.locator('[data-opcao]').first().click();
  await page.waitForSelector('#jogo-proximo');
  await page.click('#jogo-proximo');
}
await page.waitForSelector('#jogo-de-novo');
ok(/de 10/.test(await page.textContent('.jogo-fim')), 'partida do Mito ou verdade tem 10 afirmações');
ok((await P.ler('config', 'jogos')).value.partidas.mitos === 1, 'partida do Mito ou verdade contada');

// Classifique (F8.7): sem habilidade liberada avisa; liberando, 3 tabuleiros de 6 itens em caixas
await page.evaluate(() => { location.hash = '#/jogos'; });
await page.waitForSelector('#t-jogos');
await page.evaluate(async () => {
  const { salvarCalendario } = await import('./js/db/hab-repo.js');
  await salvarCalendario({ versao: 'teste', habilidades: [] });
});
await page.click('a[data-jogo=classifique]');
await page.waitForSelector('text=Este jogo abre em breve');
ok(true, 'Classifique sem habilidade liberada avisa em vez de abrir vazio');
await page.evaluate(async () => {
  const { salvarCalendario } = await import('./js/db/hab-repo.js');
  await salvarCalendario({ versao: 'teste', habilidades: ['9N1.3', '9G1.6', '9A1.8', '9G1.4'].map((codigo) => ({ codigo, desde: '2027-01-01' })) });
});
await page.evaluate(() => { location.hash = '#/jogos'; });
await page.waitForSelector('#t-jogos');
const classif = await page.evaluate(async () => (await (await fetch('js/data/jogos-classifique.json')).json()).conjuntos);
await page.click('a[data-jogo=classifique]');
for (let t = 0; t < 3; t++) {
  await page.waitForSelector('[data-ficha]');
  ok(await page.locator('[data-ficha]').count() === 6, `tabuleiro ${t + 1}: 6 itens`);
  const titulo = await page.textContent('[data-classif-titulo]');
  const conj = classif.find((c) => c.titulo === titulo);
  const mapa = Object.fromEntries(conj.itens.map((i) => [i.texto, i.caixa]));
  if (t === 0) { // um erro de propósito: caixa errada
    const f = page.locator('[data-ficha]').first();
    const certa = mapa[(await f.textContent()).trim()];
    const errada = conj.caixas.find((c) => c.id !== certa).id;
    await f.click(); await page.click(`[data-caixa="${errada}"]`);
    ok(/erros: 1/.test(await page.textContent('[data-classif-placar]')), 'caixa errada conta um erro e o item continua no banco');
  }
  while (await page.locator('[data-classif-banco] [data-ficha]').count()) {
    const f = page.locator('[data-classif-banco] [data-ficha]').first();
    const caixa = mapa[(await f.textContent()).trim()];
    await f.click(); await page.click(`[data-caixa="${caixa}"]`);
  }
  await page.waitForSelector('#jogo-proximo');
  ok(/Acertou/.test(await page.textContent('#jogo-correcao')), `tabuleiro ${t + 1}: concluído com poucos erros conta acerto`);
  await page.click('#jogo-proximo');
}
await page.waitForSelector('#jogo-de-novo');
ok(/de 3/.test(await page.textContent('.jogo-fim')), 'partida do Classifique tem 3 tabuleiros');
ok((await P.ler('config', 'jogos')).value.partidas.classifique === 1, 'partida do Classifique contada');

// Qual é? (F8.6): pistas, opção errada revela a pista seguinte, certa acerta
const pistas = await page.evaluate(async () => (await (await fetch('js/data/jogos-pistas.json')).json()).itens);
await page.evaluate(() => { location.hash = '#/jogos'; });
await page.waitForSelector('#t-jogos');
await page.click('a[data-jogo=pistas]');
for (let t = 0; t < 8; t++) {
  await page.waitForSelector('[data-pista]');
  ok(await page.locator('[data-pista]').count() === 1, `item ${t + 1}: começa com 1 pista`);
  const rotulos = (await page.locator('[data-opcao]').allTextContents()).map((x) => x.trim()).sort().join('|');
  const item = pistas.find((i) => [...i.opcoes].sort().join('|') === rotulos); // as opções identificam o item (pista 1 se repete)
  const certa = item.opcoes[0];
  if (t === 0) { // uma errada de propósito: aparece a 2ª pista e a opção é descartada
    const errada = page.locator('[data-opcao]', { hasNotText: certa }).first();
    await errada.click();
    ok(await page.locator('[data-pista]').count() === 2, 'opção errada mostra a pista seguinte');
    ok(await errada.isDisabled(), 'opção errada fica descartada');
  } else if (t === 1) {
    await page.click('[data-mais-pista]');
    ok(await page.locator('[data-pista]').count() === 2, '"Mais uma pista" mostra a segunda');
  }
  await page.evaluate((c) => [...document.querySelectorAll('[data-opcao]')].find((b) => b.textContent === c).click(), certa);
  await page.waitForSelector('#jogo-proximo');
  ok(/Acertou/.test(await page.textContent('#jogo-correcao')) && /Achou com/.test(await page.textContent('#jogo-correcao')), `item ${t + 1}: acerto mostra quantas pistas usou`);
  await page.click('#jogo-proximo');
}
await page.waitForSelector('#jogo-de-novo');
ok(/de 8/.test(await page.textContent('.jogo-fim')), 'partida do Qual é? tem 8 itens');
ok((await P.ler('config', 'jogos')).value.partidas.pistas === 1, 'partida do Qual é? contada');

ok(P.erros.length === 0, `sem erros no console ${P.erros.join(' | ')}`);
await browser.close();
console.log(estado.falhas ? `\n${estado.falhas} FALHA(S)` : '\nTudo certo.');
process.exit(estado.falhas ? 1 : 0);
