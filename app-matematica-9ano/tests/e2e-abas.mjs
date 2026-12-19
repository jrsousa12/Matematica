// Ponta a ponta da repaginação P2a e P2b: barra de 5 botões (Início, Mapa, Praticar, Estudar, Perfil), abas Praticar e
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

  // Estudar: Colinhas, Glossário, Tabelas e Extras
  await page.click('.barra-inferior a[data-aba="estudar"]'); await page.waitForTimeout(400);
  ok(await page.textContent('#titulo-pagina') === 'Estudar' && await marcada(page) === 'estudar', `${esquema}: aba Estudar abre e fica marcada`);
  const destinos = await page.$$eval('#t-estudar a', (as) => as.map((a) => a.getAttribute('href')));
  ok(destinos.join() === '#/colinhas,#/glossario,#/tabelas,#/extras', `${esquema}: Estudar tem Colinhas, Glossário, Tabelas e Extras`);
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

// Antes da primeira liberação nada está aberto: a lista do relâmpago avisa
const V = await novaPessoa(browser, '2026-11-20'); // antes da liberação do calendario.json
await V.abrir(); await V.cadastrar('Aluno Ferias'); await V.abrir('#/praticar/relampago'); await V.page.waitForSelector('#t-relampago');
ok(await V.page.locator('[data-hab]').count() === 0 && (await V.page.textContent('#t-relampago')).includes('Ainda não há habilidade aberta'),
  'relâmpago: sem habilidade aberta, mostra o aviso');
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
