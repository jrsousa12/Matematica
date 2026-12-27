// Ponta a ponta dos caminhos raros das telas, parte 2 (regra dos 100%): restaurar com arquivo e com banco que
// recusa, iPhone (ajuda para instalar), navegador sem voz e sem consulta de permissão, glossário que não abre,
// lição que não existe, jogos abertos direto pelo endereço e o "Qual é?" sem pistas ou sem nada liberado.
// Uso: servidor na porta 8080 e  node tests/e2e-cantos-2.mjs
import { chromium, conferidor, novaPessoa, URL_APP } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();

// X: aluna com habilidades abertas. Gera o arquivo de progresso e gasta as 3 pistas do "Qual é?".
const X = await novaPessoa(browser, '2027-03-01');
await X.abrir(); await X.cadastrar('Aluna Arquivo');
await X.abrir('#/perfil');
await X.page.click('#exportar');
await X.page.click('[data-acao=mostrar]');
const arquivo = await X.page.inputValue('#json-exportado');
await X.page.click('.modal [data-acao=fechar]');
ok(arquivo.includes('Aluna Arquivo'), 'arquivo de progresso gerado');
const pistas = await X.page.evaluate(async () => (await (await fetch('js/data/jogos-pistas.json')).json()).itens);
await X.page.evaluate(async () => { // libera tudo para os jogos
  const { salvarCalendario } = await import('./js/db/hab-repo.js');
  const { itens } = await (await fetch('js/data/jogos-pistas.json')).json();
  const codigos = [...new Set(itens.map((i) => i.habilidade))];
  await salvarCalendario({ versao: 'teste', habilidades: codigos.map((codigo) => ({ codigo, desde: '2027-01-01' })) });
});
await X.page.evaluate(() => { location.hash = '#/jogos'; }); // sem recarregar: o calendário do arquivo voltaria
await X.page.waitForSelector('#t-jogos');
await X.page.click('a[data-jogo=pistas]');
await X.page.click('[data-comecar]');
await X.page.waitForSelector('[data-pista]');
const rotulos = (await X.page.locator('[data-opcao]').allTextContents()).map((x) => x.trim()).sort().join('|');
const item = pistas.find((i) => [...i.opcoes].sort().join('|') === rotulos);
// A certa é a opção 0. Texto EXATO: com "contém" o item 9N1.3 (7, −7, 24,5, √7) não deixava nenhum botão errado (falhava 1 em ~14).
const certaExata = new RegExp(`^\\s*${item.opcoes[0].replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}\\s*$`);
for (let t = 0; t < 3 && !(await X.page.locator('#jogo-proximo').count()); t++) {
  await X.page.locator('[data-opcao]:not([disabled])', { hasNotText: certaExata }).first().click();
}
await X.page.waitForSelector('#jogo-proximo');
ok(/Com as 3 pistas, a resposta era/.test(await X.page.textContent('#jogo-correcao')), '"Qual é?": errou as 3 pistas, mostra a resposta');

// B: iPhone, antes de o professor liberar, sem voz, sem guardar a dispensa e sem consulta de permissão.
const B = await novaPessoa(browser, '2027-01-10', { serviceWorkers: 'block',
  userAgent: 'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 Version/17.0 Mobile/15E148 Safari/604.1' });
const { page } = B;
await B.ctx.addInitScript(() => {
  window.__falhaBanco = false;
  window.SpeechSynthesisUtterance = undefined;
  navigator.permissions.query = async () => { throw new TypeError('sem consulta'); };
  const ler = Storage.prototype.getItem;
  Storage.prototype.getItem = function (k) { if (String(k).includes('instalar_dispensa')) throw new Error('bloqueado'); return ler.call(this, k); };
  const gravar = IDBObjectStore.prototype.put;
  IDBObjectStore.prototype.put = function (...a) {
    if (window.__falhaBanco) throw new DOMException('cheio', 'QuotaExceededError');
    return gravar.apply(this, a);
  };
});

// restaurar: o arquivo escolhido vai para a caixa de texto; banco que recusa avisa
await B.abrir();
await page.click('#restaurar');
await page.setInputFiles('#arquivo-progresso', { name: 'progresso.json', mimeType: 'application/json', buffer: Buffer.from(arquivo) });
await page.waitForFunction(() => document.querySelector('#texto-progresso').value.length > 0);
ok((await page.inputValue('#texto-progresso')) === arquivo, 'restaurar: o arquivo escolhido aparece na caixa');
await page.evaluate(() => { window.__falhaBanco = true; });
await page.click('[data-acao=restaurar]');
await page.waitForFunction(() => document.querySelector('#erro-restaurar').textContent.length > 0);
ok((await page.textContent('#erro-restaurar')).includes('Não foi possível restaurar'), 'restaurar recusado pelo banco avisa');
ok(!(await page.locator('[data-acao=restaurar]').isDisabled()), 'restaurar recusado: o botão volta a funcionar');
await page.evaluate(() => { window.__falhaBanco = false; });
await page.click('.modal [data-acao=fechar]');
await B.cadastrar('Aluno iPhone');

// início: sem ler a dispensa, o story de instalar aparece, com a ajuda do iPhone
await B.abrir('#/home');
await page.waitForSelector('.inicio-trilha');
ok(await page.locator('.stories [data-story="instalar"]').count() === 1, 'dispensa ilegível: o story de instalar aparece');
await page.click('[data-story="instalar"]'); await page.keyboard.press('ArrowRight');
ok((await page.textContent('.sv__corpo')).includes('Adicionar à Tela de Início'), 'iPhone: mostra o caminho pelo Safari');
await page.keyboard.press('Escape');

// Configurações: navegador sem voz; notificação ligada, mas sem consulta de permissão
await page.evaluate(() => localStorage.setItem('mat9_notificacao', 'sim'));
await B.abrir('#/configuracoes');
await page.waitForSelector('[data-instalar]');
ok((await page.textContent('body')).includes('Este navegador não tem voz'), 'sem voz: o cartão explica');

// glossário que não carrega e lição que não existe
await B.ctx.route('**/glossario.json', (r) => r.abort());
await B.abrir('#/glossario');
await page.waitForSelector('text=Não foi possível abrir o glossário');
ok(true, 'glossário que não carrega avisa');
await B.abrir('#/licao/nao-existe');
await page.waitForSelector('text=Lição em breve');
ok(true, 'lição que não existe: "Lição em breve"');

// jogos: aberto direto pelo endereço, a seta do topo leva a Praticar; "Qual é?" sem nada liberado
const [direto] = await Promise.all([B.ctx.waitForEvent('page'), // aba nova, com o endereço como 1º item do histórico
  page.evaluate((u) => { window.open(u, '_blank'); }, URL_APP + 'index.html#/jogos')]);
await direto.waitForSelector('#topo-voltar:visible');
await direto.click('#topo-voltar');
await direto.waitForFunction(() => location.hash === '#/praticar');
ok(true, 'jogos aberto direto: a seta vai para Praticar');
await direto.click('a[href="#/jogos"]').catch(() => direto.evaluate(() => { location.hash = '#/jogos'; }));
await direto.waitForSelector('a[data-jogo=pistas]');
await direto.evaluate(async () => {
  const { salvarCalendario } = await import('./js/db/hab-repo.js');
  await salvarCalendario({ versao: 'teste', habilidades: [] });
});
await direto.click('a[data-jogo=pistas]');
await direto.waitForSelector('text=Este jogo abre em breve');
ok(true, '"Qual é?" sem habilidade liberada avisa');

const esperados = /Failed to load resource|ERR_FAILED|cheio|QuotaExceeded/;
ok([...X.erros, ...B.erros].filter((e) => !esperados.test(e)).length === 0, `sem erros inesperados ${[...X.erros, ...B.erros].join(' | ')}`);
await browser.close();
console.log(estado.falhas ? `\n${estado.falhas} FALHA(S)` : '\nTudo certo.');
process.exit(estado.falhas ? 1 : 0);
