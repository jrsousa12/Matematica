// Ponta a ponta da repaginação P2a, P2b e P2c (busca e lições da aba Estudar): barra de 5 botões (Início, Mapa, Praticar, Estudar, Perfil), abas Praticar e
// Estudar com os blocos, Loja no Perfil e nas moedas do topo, e as estrelas que piscam no céu.
// Uso: servidor na porta 8080 e  node tests/e2e-abas.mjs [--fotos]  (fotos claro/escuro em ferramentas/saida/fotos-abas/)
import { mkdirSync } from 'node:fs';
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const FOTOS = process.argv.includes('--fotos');
const PASTA = '../ferramentas/saida/fotos-abas/';
if (FOTOS) mkdirSync(PASTA, { recursive: true });
const browser = await chromium.launch();
const marcada = (page) => page.getAttribute('.barra-inferior a[aria-current="page"]', 'data-aba');
const animacao = (page, pseudo) => page.evaluate((p) => getComputedStyle(document.body, p).animationName, pseudo);

for (const esquema of ['light', 'dark']) {
  const P = await novaPessoa(browser, '2027-03-01', { colorScheme: esquema });
  const { page } = P;
  await P.abrir(); await P.cadastrar('Aluno Abas');

  // Barra: 5 botões, na ordem combinada; a Loja saiu
  const abas = await page.$$eval('.barra-inferior a', (as) => as.map((a) => a.dataset.aba));
  ok(abas.join() === 'home,mapa,praticar,estudar,perfil', `${esquema}: barra com Início, Mapa, Praticar, Estudar e Perfil (${abas})`);
  ok(await page.locator('.barra-inferior a[data-aba="loja"]').count() === 0, `${esquema}: a Loja saiu da barra`);
  ok(await page.locator('.barra-inferior a[data-aba="praticar"] svg').count() === 1, `${esquema}: Praticar com ícone`);

  // Início da P3a: saudação pela hora e mascote provisório no lugar do avatar
  await P.abrir('#/inicio');
  const sau = await page.locator('.lousa__balao h1').innerText();
  ok(/^(Bom dia|Boa tarde|Boa noite), Aluno!$/.test(sau), `${esquema}: saudação com o nome (${sau})`);
  ok(await page.locator('.lousa__avatar').count() === 0, `${esquema}: o avatar com a inicial saiu`);
  ok(await page.locator('.lousa__bicho').evaluate((i) => i.complete && i.naturalWidth > 0), `${esquema}: mascote desenhado`);
  ok((await page.locator('.lousa__balao p').innerText()).length > 10, `${esquema}: frase do momento no balão`);

  // Início da P3b: mini-constelação do bimestre atual e o botão Continuar (o único botão amarelo da lousa)
  ok(await page.locator('.home-ceu').count() === 1, `${esquema}: mini-constelação do bimestre na Início`);
  ok(/1º bimestre: 0 de \d+ estrelas acesas\. Agora: /.test(await page.locator('.home-ceu').getAttribute('aria-label')), `${esquema}: "N de M" e a habilidade de agora`);
  ok(await page.locator('.home-ceu .estrela').count() > 5 && await page.locator('.estrela__agora').count() === 1, `${esquema}: estrelas desenhadas e a de agora marcada`);
  ok(/^Continuar: /.test(await page.locator('.lousa__missao button[data-acao="missao"]').innerText()), `${esquema}: botão "Continuar: habilidade"`);
  ok(await page.locator('.lousa__missao h2').count() === 0, `${esquema}: o bloco da missão não repete o título`);
  // Início da P3c: fileira "Para hoje" que anda para o lado; Jogos, Medalhas e o código do simulado saíram
  ok((await page.locator('.para-hoje > .rotulo').textContent()) === 'Para hoje', `${esquema}: a fileira se chama "Para hoje"`);
  ok(await page.locator('.fileira .fileira__item').count() >= 2 && await page.locator('.fileira [data-acao="desafio"]').count() === 1, `${esquema}: desafio diário e curiosidade na fileira`);
  ok(await page.locator('[data-cartao=jogos], #form-simulado, [aria-label="Suas medalhas"]').count() === 0, `${esquema}: Jogos, Medalhas e o código do simulado saíram da Início`);
  ok(await page.locator('.fileira [data-simulado="mini"]').count() === 0, `${esquema}: o mini-simulado só entra depois da missão`);
  ok(await page.locator('.fileira .avisos-home, .fileira [data-instalar]').count() === 0, `${esquema}: avisos ficam fora da fileira`);
  const fil = await page.locator('.fileira').evaluate((e) => ({ largura: e.scrollWidth > e.clientWidth + 20, snap: getComputedStyle(e).scrollSnapType, foco: e.tabIndex }));
  ok(fil.largura && fil.snap.startsWith('x') && fil.foco === 0, `${esquema}: no celular a fileira anda para o lado, com encaixe e foco`);
  await page.locator('.fileira').focus(); await page.keyboard.press('ArrowRight'); await page.waitForTimeout(500);
  ok(await page.locator('.fileira').evaluate((e) => e.scrollLeft) > 0, `${esquema}: as setas do teclado rolam a fileira`);
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${esquema}: a fileira não cria rolagem da página`);
  await page.locator('.home-ceu').click();
  await page.waitForURL(/#\/mapa/);
  ok(true, `${esquema}: tocar na mini-constelação abre o Mapa`);
  await P.abrir('#/inicio');

  // Praticar na ordem combinada (P2b): erros, relâmpago, jogos, flashcards, simulado, laboratórios
  await P.abrir('#/praticar');
  const ordem = await page.$$eval('#t-praticar a', (as) => as.map((a) => a.getAttribute('href')));
  ok(ordem.join() === '#/caderno,#/praticar/relampago,#/jogos,#/flashcards,#/praticar/simulado,#/labs', `${esquema}: Praticar na ordem combinada`);

  // Estrelas que piscam no céu (só a opacidade anima)
  ok(await animacao(page, '::before') === 'estrelas-piscam' && await animacao(page, '::after') === 'estrelas-piscam',
    `${esquema}: as duas camadas de estrelas piscam no céu`);

  // Moedas no topo levam à Loja, que fica marcada como parte do Perfil
  const prog = await P.ler('progresso', 'aluno');
  await P.gravar('progresso', [{ ...prog, moedas: 120 }]);
  await P.abrir('#/praticar');
  ok(!(await page.locator('#topo-moedas').isHidden()) && (await page.textContent('#topo-moedas')).includes('120'), `${esquema}: moedas no topo (120)`);

  // Praticar: erros no topo, Jogos, Flashcards e Laboratórios
  ok(await marcada(page) === 'praticar', `${esquema}: aba Praticar marcada`);
  ok((await page.textContent('#bloco-erros')).includes('Revise seus erros (0)'), `${esquema}: "Revise seus erros (0)" sem erros`);
  ok(await page.locator('#t-praticar a[href="#/jogos"]').count() === 1 && await page.locator('#t-praticar a[href="#/flashcards"]').count() === 1
    && await page.locator('#t-praticar a[href="#/labs"]').count() === 1, `${esquema}: Praticar tem Jogos, Flashcards e Laboratórios`);
  const corTitulo = await page.$eval('#bloco-erros .bloco-aba__titulo', (e) => getComputedStyle(e).color);
  ok(corTitulo === 'rgb(42, 26, 0)', `${esquema}: título do bloco amarelo em tinta escura (${corTitulo})`);
  if (FOTOS) await page.screenshot({ path: `${PASTA}${esquema}-praticar.png`, fullPage: true });
  await page.click('#bloco-erros'); await page.waitForTimeout(400);
  ok(page.url().endsWith('#/caderno') && await marcada(page) === 'praticar', `${esquema}: o bloco abre o caderno, com Praticar marcada`);
  await page.click('.barra-inferior a[data-aba="praticar"]'); await page.waitForTimeout(300);
  await page.click('#t-praticar a[href="#/labs"]'); await page.waitForTimeout(400);
  ok(page.url().endsWith('#/labs') && await marcada(page) === 'praticar', `${esquema}: Laboratórios abre com Praticar marcada`);

  // Erros de verdade aparecem no número
  await P.gravar('revisao_hab', [{ item: 'q-a', habilidade: '9N1.1', proxima: '2027-03-02', tipo_item: 'questao' }, { item: 'q-b', habilidade: '9N1.1', proxima: '2027-03-02', tipo_item: 'questao' }, { item: 'h-x', habilidade: '9N1.1', proxima: '2027-03-02', tipo_item: 'habilidade' }]);
  await P.abrir('#/praticar');
  ok((await page.textContent('#bloco-erros')).includes('Revise seus erros (2)'), `${esquema}: conta só as questões erradas (2)`);

  // Estudar: Lições, Colinhas, Glossário, Tabelas e Extras
  await page.click('.barra-inferior a[data-aba="estudar"]'); await page.waitForTimeout(400);
  ok(await page.textContent('#titulo-pagina') === 'Estudar' && await marcada(page) === 'estudar', `${esquema}: aba Estudar abre e fica marcada`);
  const destinos = await page.$$eval('#t-estudar a', (as) => as.map((a) => a.getAttribute('href')));
  ok(destinos.join() === '#/estudar/licoes,#/colinhas,#/glossario,#/tabelas,#/extras', `${esquema}: Estudar tem Lições, Colinhas, Glossário, Tabelas e Extras`);
  if (FOTOS) await page.screenshot({ path: `${PASTA}${esquema}-estudar.png`, fullPage: true });
  await page.click('#t-estudar a[href="#/glossario"]'); await page.waitForTimeout(400);
  ok(await marcada(page) === 'estudar', `${esquema}: Glossário abre com Estudar marcada`);

  // Perfil: cartão da Loja; caderno e "Para estudar" saíram
  await page.click('.barra-inferior a[data-aba="perfil"]'); await page.waitForTimeout(500);
  ok((await page.textContent('#bloco-loja')).includes('120 moedas'), `${esquema}: Perfil com o cartão da Loja e as moedas`);
  ok(await page.locator('#conteudo a[href="#/caderno"]').count() === 0 && await page.locator('#conteudo a[href="#/glossario"]').count() === 0,
    `${esquema}: caderno e estudo saíram do Perfil`);
  if (FOTOS) await page.screenshot({ path: `${PASTA}${esquema}-perfil.png`, fullPage: true });
  await page.click('#topo-moedas'); await page.waitForTimeout(500);
  ok(page.url().endsWith('#/loja') && await marcada(page) === 'perfil', `${esquema}: moedas do topo abrem a Loja, com Perfil marcada`);
  ok(await page.locator('#topo-moedas').isHidden(), `${esquema}: na Loja as moedas do topo somem`);

  // Telas sem a barra não mostram as moedas do topo
  await P.abrir('#/tour');
  ok(await page.evaluate(() => document.body.classList.contains('sem-barra')), `${esquema}: o tour abre sem a barra`);
  ok(await page.locator('#topo-moedas').isHidden(), `${esquema}: tour sem as moedas do topo`);

  ok(P.erros.length === 0, `${esquema}: sem erros no console: ` + P.erros.join(' | '));
  await P.ctx.close();
}

// P2b: Treino relâmpago (lista das abertas, a última praticada primeiro) e Simulado (mini e código)
const R = await novaPessoa(browser, '2027-03-01', { colorScheme: 'dark' });
const rp = R.page;
await R.abrir(); await R.cadastrar('Aluno Relampago');
await rp.click('.barra-inferior a[data-aba="praticar"]'); await rp.waitForTimeout(300);
await rp.click('#bloco-relampago'); await rp.waitForSelector('#t-relampago');
ok(await rp.textContent('#titulo-pagina') === 'Treino relâmpago' && await marcada(rp) === 'praticar', 'relâmpago: tela própria, com Praticar marcada');
const codigos = await rp.$$eval('[data-hab]', (bs) => bs.map((b) => b.dataset.hab));
ok(codigos.length >= 2, `relâmpago: lista as habilidades abertas com questões rápidas (${codigos.length})`);
ok(await rp.locator('.relampago-hab__marca').count() === 0, 'relâmpago: sem prática, nenhuma marcada como "Última praticada"');
await R.gravar('respostas', [{ id: 'r-teste', sessao_id: 's0', questao_id: 'x', bloco_id: 'b', habilidade: codigos[1], respondida_em: '2027-02-28T10:00:00', correta: true }]);
await R.abrir('#/praticar/relampago'); await rp.waitForSelector('#t-relampago');
ok(await rp.getAttribute('[data-hab]', 'data-hab') === codigos[1] && (await rp.textContent('.relampago-hab')).includes('Última praticada'),
  `relâmpago: a última praticada (${codigos[1]}) vem primeiro, com a marca`);
if (FOTOS) await rp.screenshot({ path: `${PASTA}dark-relampago.png`, fullPage: true });

await R.abrir('#/praticar/simulado'); await rp.waitForSelector('#t-simulado');
ok(await rp.textContent('#titulo-pagina') === 'Simulado' && await rp.locator('#form-simulado').count() === 1, 'simulado: tela própria com o simulado com código');
await rp.fill('#codigo-simulado', 'S-ERRO-0000'); await rp.click('#form-simulado button'); await rp.waitForTimeout(400);
ok((await rp.textContent('#erro-simulado')).includes('não reconhecido'), 'simulado: código errado mostra o aviso');
if (FOTOS) await rp.screenshot({ path: `${PASTA}dark-simulado.png`, fullPage: true });

await R.abrir('#/praticar/relampago'); await rp.waitForSelector('#t-relampago');
await rp.click(`[data-hab="${codigos[0]}"]`); await rp.waitForTimeout(800);
const sessao = (await R.ler('config', 'sessao_atual')).value;
ok(rp.url().endsWith('#/pratica') && sessao.relampago && sessao.itens.every((i) => i.habilidade === codigos[0]), `relâmpago: começa o treino de 60 s só da ${codigos[0]}`);
await R.abrir('#/praticar/relampago'); await rp.waitForSelector('#t-relampago');
await rp.click(`[data-hab="${codigos[1]}"]`); await rp.waitForTimeout(500);
ok(rp.url().endsWith('#/praticar/relampago') && await rp.locator('.aviso-toast').count() >= 1, 'relâmpago: com sessão em andamento, avisa e não começa outro');
await R.abrir('#/praticar/simulado'); await rp.waitForSelector('#t-simulado');
ok(await rp.locator('#t-simulado a[href="#/pratica"]').count() === 1, 'simulado: com sessão em andamento, oferece continuar a sessão');
ok(R.erros.length === 0, 'relâmpago e simulado: sem erros no console: ' + R.erros.join(' | '));
await R.ctx.close();

// P2c: busca "O que você quer rever?" e a tela das lições abertas
const B = await novaPessoa(browser, '2027-03-01');
const bp = B.page;
await B.abrir(); await B.cadastrar('Aluno Busca'); await B.abrir('#/estudar'); await bp.waitForSelector('#busca-estudar');
const buscar = async (q) => { await bp.fill('#busca-estudar', q); await bp.waitForTimeout(150); };
await buscar('p');
ok(await bp.locator('#achados-estudar').isHidden() && await bp.locator('#blocos-estudar').isVisible(), 'busca: 1 letra não busca e os blocos ficam');
await buscar('POTENCIA');
const achados = await bp.$$eval('#achados-estudar a', (as) => as.map((a) => a.getAttribute('href')));
ok(achados.length > 0 && await bp.locator('#blocos-estudar').isHidden(), `busca: acha sem acento e esconde os blocos (${achados.length})`);
if (FOTOS) await bp.screenshot({ path: `${PASTA}light-estudar-busca.png`, fullPage: true });
ok(achados.includes('#/tabelas/potencias10') && achados.includes('#/glossario/potencia'), 'busca: acha a tabela e o termo');
ok((await bp.textContent('#conta-estudar')).includes('resultado'), 'busca: diz quantos achou');
await buscar('juros compostos');
ok((await bp.getAttribute('#achados-estudar a', 'href')) === '#/extras/comparar', 'busca: acha o extra, com link para a seção');
await bp.click('#achados-estudar a'); await bp.waitForTimeout(400);
ok(await bp.locator('[data-aba="comparar"]:not(.botao--fantasma)').count() === 1, 'extras: abre direto na seção Comparar');
await B.abrir('#/estudar'); await bp.waitForSelector('#busca-estudar');
await buscar('xyzxyz');
ok(await bp.locator('#achados-estudar a').count() === 0 && (await bp.textContent('#conta-estudar')).includes('Nada encontrado'), 'busca: sem resultado, avisa');
await buscar('');
ok(await bp.locator('#blocos-estudar').isVisible(), 'busca: apagar a palavra volta aos blocos');
const termo = await B.page.evaluate(async () => (await (await fetch('js/data/glossario.json')).json()).termos.find((t) => t.bimestre === 1));
await buscar(termo.termo);
const linkTermo = `#/glossario/${termo.id}`;
ok(await bp.locator(`#achados-estudar a[href="${linkTermo}"]`).count() === 1, `busca: acha o termo do glossário (${termo.termo})`);
await bp.click(`#achados-estudar a[href="${linkTermo}"]`); await bp.waitForSelector('#busca-glossario');
ok(await bp.inputValue('#busca-glossario') === termo.termo && await bp.locator(`#termo-${termo.id}`).count() === 1, 'glossário: abre já com o termo');
await B.abrir('#/estudar'); await bp.click('#bloco-licoes'); await bp.waitForSelector('#t-estudar-licoes');
if (FOTOS) await bp.screenshot({ path: `${PASTA}light-estudar-licoes.png`, fullPage: true });
ok(await bp.textContent('#titulo-pagina') === 'Lições' && await marcada(bp) === 'estudar', 'lições: tela própria, com Estudar marcada');
const primeira = await bp.getAttribute('.estudar-licao', 'href');
ok(await bp.locator('.estudar-licao').count() > 0 && primeira.startsWith('#/licao/'), 'lições: lista as lições abertas');
const tituloLicao = (await bp.textContent('.estudar-licao')).trim();
await B.abrir('#/estudar'); await bp.waitForSelector('#busca-estudar');
await buscar(tituloLicao.normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase());
ok(await bp.getAttribute('#achados-estudar a', 'href') === primeira, `busca: acha a lição aberta pelo título, sem acento (${tituloLicao})`);
await bp.click('#achados-estudar a'); await bp.waitForTimeout(500);
ok(bp.url().endsWith(primeira), 'busca: tocar no resultado abre a lição');
await B.abrir('#/estudar/licoes'); await bp.waitForSelector('#t-estudar-licoes');
await bp.click('.estudar-licao'); await bp.waitForTimeout(500);
ok(bp.url().endsWith(primeira), 'lições: tocar abre a lição');
ok(B.erros.length === 0, 'busca e lições: sem erros no console: ' + B.erros.join(' | '));
await B.ctx.close();

// Antes da primeira liberação nada está aberto: a lista do relâmpago avisa
const V = await novaPessoa(browser, '2026-11-20'); // antes da liberação do calendario.json
await V.abrir(); await V.cadastrar('Aluno Ferias'); await V.abrir('#/praticar/relampago'); await V.page.waitForSelector('#t-relampago');
ok(await V.page.locator('[data-hab]').count() === 0 && (await V.page.textContent('#t-relampago')).includes('Ainda não há habilidade aberta'),
  'relâmpago: sem habilidade aberta, mostra o aviso');
await V.abrir('#/estudar/licoes'); await V.page.waitForSelector('#t-estudar-licoes');
ok((await V.page.textContent('#t-estudar-licoes')).includes('Ainda não há lição aberta'), 'lições: sem habilidade aberta, mostra o aviso');
await V.abrir('#/estudar'); await V.page.fill('#busca-estudar', 'potencia'); await V.page.waitForTimeout(150);
ok(await V.page.locator('#achados-estudar a[href^="#/licao/"]').count() === 0 && await V.page.locator('#achados-estudar a[href^="#/tabelas/"]').count() === 1,
  'busca: sem liberação, nada de lição, só tabela');
await V.ctx.close();

// Modo leve (marca do P1d): as estrelas ficam paradas; céu de dia: sem estrelas
const L = await novaPessoa(browser, '2027-03-01');
await L.abrir(); await L.cadastrar('Aluno Leve'); await L.abrir('#/praticar');
await L.page.evaluate(() => { document.documentElement.dataset.leve = 'on'; });
ok(await animacao(L.page, '::before') === 'none' && await animacao(L.page, '::after') === 'none', 'modo leve: estrelas paradas');
await L.page.evaluate(() => { delete document.documentElement.dataset.leve; document.documentElement.dataset.ceu = 'dia'; });
ok(await L.page.evaluate(() => getComputedStyle(document.body, '::before').content) === 'none', 'céu de dia: sem a camada de estrelas');
await L.ctx.close();

await browser.close();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
