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
await page.click('a[data-lab=sorte]');
await page.waitForSelector('#lab-palco');
await page.evaluate(() => window.scrollTo(0, document.body.scrollHeight));
await page.click('a[data-lab=barras]'); await page.waitForSelector('#br-sort');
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

ok(P.erros.length === 0, `sem erros no console ${P.erros.join(' | ')}`);
await browser.close();
console.log(estado.falhas ? `\n${estado.falhas} FALHA(S)` : '\nTudo certo.');
process.exit(estado.falhas ? 1 : 0);
