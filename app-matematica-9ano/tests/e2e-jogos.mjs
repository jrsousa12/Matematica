// Ponta a ponta da Etapa 8, F8.0: tela "Jogos e laboratórios" e a moldura comum dos jogos rápidos.
// A moldura é testada com um jogo de teste montado só dentro do navegador (o app ainda não tem jogo pronto).
// Uso: servidor na porta 8080 e  node tests/e2e-jogos.mjs
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-03-01');
const { page } = P;
await P.abrir(); await P.cadastrar('Aluno Jogos');

// Início: cartão abre a tela; a barra continua com 4 botões
await page.waitForSelector('[data-cartao=jogos]');
ok(await page.locator('.barra-inferior a').count() === 4, 'a barra de baixo continua com 4 botões');
await page.click('[data-cartao=jogos]');
await page.waitForSelector('#t-jogos');
ok(await page.textContent('#titulo-pagina') === 'Jogos e laboratórios', 'título da tela');
ok(await page.locator('[data-jogo]').count() === 6, 'os 6 jogos da fila aparecem');
ok(await page.locator('.selo-breve').count() === 6, 'sem jogo pronto, todos marcados "Em breve"');
ok(/Hoje ainda valem 3 partidas/.test(await page.textContent('[data-aviso-moedas]')), 'aviso das 3 partidas pagas do dia');
const labs = await page.locator('a[data-lab]').count();
ok(labs >= 10, `laboratórios dentro da tela (${labs})`);

// Laboratório abre e volta para os jogos; Voltar da tela dos jogos volta à Início
await page.locator('a[data-lab]').first().click();
await page.waitForSelector('#lab-palco');
await page.click('a[href="#/jogos"]');
await page.waitForSelector('#t-jogos');
ok(true, 'laboratório volta para "Jogos e laboratórios"');

// Perfil leva à mesma tela
await page.evaluate(() => { location.hash = '#/perfil'; });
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

ok(P.erros.length === 0, `sem erros no console ${P.erros.join(' | ')}`);
await browser.close();
console.log(estado.falhas ? `\n${estado.falhas} FALHA(S)` : '\nTudo certo.');
process.exit(estado.falhas ? 1 : 0);
