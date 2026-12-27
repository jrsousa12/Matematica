// Ponta a ponta dos jogos rápidos Decida rápido (F8.3), Jogo da memória (F8.1) e os seguintes, cada um sem e com
// habilidade liberada. A moldura comum (placar, recorde, moedas) está em e2e-jogos.mjs.
// Uso: servidor na porta 8080 e  node tests/e2e-jogos-2.mjs
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-03-01');
const { page } = P;
await P.abrir(); await P.cadastrar('Aluno Jogos');
await P.abrir('#/jogos');
await page.waitForSelector('#t-jogos');

// Decida rápido (F8.3): sem habilidade liberada, avisa; liberando as três, joga uma partida de 10
// (desde a J1 o 1º bimestre tem conteúdo: para ver o jogo fechado, o calendário fica vazio)
await page.evaluate(async () => {
  const { salvarCalendario } = await import('./js/db/hab-repo.js');
  await salvarCalendario({ versao: 'teste', habilidades: [] });
});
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
await page.click('[data-comecar]');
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
await page.click('[data-comecar]');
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
await page.click('[data-comecar]');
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
await page.click('[data-comecar]');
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
await page.click('[data-comecar]');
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
