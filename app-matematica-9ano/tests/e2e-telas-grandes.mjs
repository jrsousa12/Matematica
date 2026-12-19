// Ponta a ponta do visual em celular, tablet e computador (plano em materiais/plano-visual-telas-grandes.md):
// sem rolagem para o lado, largura do conteúdo, barra de baixo, letra que cresce com a tela e ajuste "Tamanho da letra".
// Uso: servidor na porta 8080 e  node tests/e2e-telas-grandes.mjs [--fotos]
// Com --fotos, grava fotos claro/escuro de cada tela em ferramentas/saida/fotos-telas-grandes/ (fora do git).
import { mkdirSync } from 'node:fs';
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const FOTOS = process.argv.includes('--fotos');
const PASTA = new URL('../../ferramentas/saida/fotos-telas-grandes/', import.meta.url).pathname;
const TAMANHOS = [
  { nome: 'celular', largura: 390, altura: 844, conteudo: 560, letra: 16 },
  { nome: 'tablet', largura: 820, altura: 1180, conteudo: 720, letra: 17 },
  { nome: 'computador', largura: 1366, altura: 800, conteudo: 1040, letra: 18 }
];
const TELAS = ['#/home', '#/mapa', '#/perfil'];

const { ok, estado } = conferidor();
const browser = await chromium.launch();
if (FOTOS) mkdirSync(PASTA, { recursive: true });

const semRolagemLateral = (page) => page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth);
const tamanhoLetra = (page) => page.evaluate(() => parseFloat(getComputedStyle(document.documentElement).fontSize));

for (const t of TAMANHOS) {
  for (const tema of FOTOS ? ['light', 'dark'] : ['light']) {
    const P = await novaPessoa(browser, '2027-02-15', { viewport: { width: t.largura, height: t.altura }, colorScheme: tema });
    const { page } = P;
    await P.abrir(); await P.cadastrar('Aluno Tela Grande');
    for (const tela of TELAS) {
      await P.abrir(tela);
      if (tema === 'light') {
        ok(await semRolagemLateral(page), `${t.nome} ${tela}: sem rolagem para o lado`);
        const largura = await page.evaluate(() => document.getElementById('conteudo').getBoundingClientRect().width);
        ok(largura <= t.conteudo + 1, `${t.nome} ${tela}: conteúdo com no máximo ${t.conteudo} px (tem ${Math.round(largura)})`);
      }
      if (FOTOS) await page.screenshot({ path: `${PASTA}${t.nome}-${tela.slice(2)}-${tema === 'light' ? 'claro' : 'escuro'}.png` });
    }
    if (tema === 'light') {
      ok(await tamanhoLetra(page) === t.letra, `${t.nome}: letra base de ${t.letra} px`);
      const barra = await page.locator('.barra-inferior').boundingBox();
      ok(barra && Math.abs(barra.y + barra.height - t.altura) < 2, `${t.nome}: barra de navegação embaixo`);
    }
    ok(P.erros.length === 0, `${t.nome} (${tema}): sem erros no console${P.erros.length ? `: ${P.erros[0]}` : ''}`);
    await P.ctx.close();
  }
}

// ---- Ajuste "Tamanho da letra" no Perfil (celular pequeno, o caso mais apertado)
const A = await novaPessoa(browser, '2027-02-15', { viewport: { width: 360, height: 740 } });
await A.abrir(); await A.cadastrar('Aluno Letra');
await A.abrir('#/configuracoes');
await A.page.click('.opcoes-letra [data-letra="maior"]');
ok(await tamanhoLetra(A.page) === 20, 'Muito grande: letra base passa de 16 para 20 px na hora');
ok((await A.page.getAttribute('.opcoes-letra [data-letra="maior"]', 'aria-pressed')) === 'true', 'o botão escolhido fica marcado');
for (const tela of TELAS) {
  await A.abrir(tela);
  ok(await semRolagemLateral(A.page), `Muito grande no celular de 360 px, ${tela}: sem rolagem para o lado`);
}
ok(await tamanhoLetra(A.page) === 20, 'a escolha continua depois de abrir o app de novo');
await A.abrir('#/configuracoes');
if (FOTOS) {
  await A.page.evaluate(() => scrollTo(0, 0));
  await A.page.screenshot({ path: `${PASTA}celular-perfil-letra-muito-grande-topo.png` });
  await A.page.locator('.opcoes-letra').scrollIntoViewIfNeeded();
  await A.page.screenshot({ path: `${PASTA}celular-perfil-letra-muito-grande-ajuste.png` });
}
await A.page.click('.opcoes-letra [data-letra="normal"]');
ok(await tamanhoLetra(A.page) === 16, 'Normal: volta a 16 px');
ok(A.erros.length === 0, 'ajuste da letra: sem erros no console');

await A.ctx.close();

// ---- Cartões em 2 colunas (V5b), coluna de leitura (V5c) e teclado do computador (V5d)
const topo = (page, sel, i = 0) => page.locator(sel).nth(i).boundingBox();
for (const t of TAMANHOS.slice(1)) {
  const P = await novaPessoa(browser, '2027-02-15', { viewport: { width: t.largura, height: t.altura } });
  const { page } = P;
  await P.abrir(); await P.cadastrar('Aluno Colunas');
  await P.abrir('#/home');
  const cartoes = '.fileira > .fileira__item';
  if (t.nome === 'computador') {
    const [lousa, lista] = [await topo(page, '.grade-home > .pilha', 0), await topo(page, '.grade-home > .pilha', 1)];
    ok(lousa.x + lousa.width < lista.x && Math.abs(lousa.y - lista.y) < 2, 'computador, Início: lousa à esquerda e cartões à direita');
    ok(await page.locator('.fileira').evaluate((e) => e.scrollWidth <= e.clientWidth + 1), 'computador, Início: a fileira vira grade, sem arrastar');
  } else {
    const [c1, c2] = [await topo(page, cartoes, 0), await topo(page, cartoes, 1)];
    ok(Math.abs(c1.y - c2.y) < 2 && c1.x < c2.x, 'tablet, Início: "Para hoje" em 2 colunas');
    ok(await page.locator('.fileira').evaluate((e) => e.scrollWidth <= e.clientWidth + 1), 'tablet, Início: a fileira vira grade, sem arrastar');
  }
  await P.abrir('#/mapa');
  const [h1, h2] = [await topo(page, '.trilha > li', 0), await topo(page, '.trilha > li', 1)];
  ok(Math.abs(h1.y - h2.y) < 2, `${t.nome}, Mapa: habilidades lado a lado`);
  await P.abrir('#/perfil');
  const [p1, p2] = [await topo(page, '.grade-2 > *', 0), await topo(page, '.grade-2 > *', 1)];
  ok(Math.abs(p1.y - p2.y) < 2, `${t.nome}, Perfil: cartões em 2 colunas`);
  ok(await semRolagemLateral(page), `${t.nome}, telas em colunas: sem rolagem para o lado`);
  await P.ctx.close();
}

const C = await novaPessoa(browser, '2027-02-15', { viewport: { width: 1366, height: 800 } });
await C.abrir(); await C.cadastrar('Aluno Teclado');
const multipla = (await C.ler('questoes_hab')).find((q) => q.tipo === 'multipla_escolha');
const ids = [multipla.id, '9N1.5_q001', '9N1.8_q001'];
const plano = ids.map((id) => ({ questao_id: id, origem: 'treino', habilidade: id.split('_')[0], nivel: 1 }));
await C.gravar('config', [{ key: 'sessao_atual', value: { id: 's_teclado', tipo: 'treino', data: '2027-02-15', plano, itens: [],
  corrente: plano[0], habilidade_atual: plano[0].habilidade, xp_ganho: 0, moedas_ganhas: 0, dominadas: [], medalhas: [], exibida_em: Date.now() } }]);
await C.abrir('#/pratica');
const larguraLeitura = await C.page.evaluate(() => document.getElementById('conteudo').getBoundingClientRect().width);
ok(larguraLeitura <= 761, `computador, questão: coluna de leitura de no máximo 760 px (tem ${Math.round(larguraLeitura)})`);
ok(await C.page.locator('.dica-teclado').isVisible(), 'computador: aparece a dica das teclas A, B, C e D');
await C.page.keyboard.press(multipla.correta.toLowerCase());
await C.page.waitForSelector('#proxima');
ok((await C.page.locator('.feedback--acerto').count()) === 1, `tecla ${multipla.correta} responde a múltipla escolha`);
await C.page.keyboard.press('Enter'); await C.page.waitForTimeout(400);
ok((await C.page.locator('[data-formato]').getAttribute('data-formato')) === 'numerica', 'Enter vai para a próxima questão');
const larguraTeclado = (await topo(C.page, '.digitada')).width;
ok(larguraTeclado <= 441, `computador: teclado numérico com no máximo 440 px (tem ${Math.round(larguraTeclado)})`);
const numerica = await C.ler('questoes_hab', '9N1.5_q001');
await C.page.locator('body').click({ position: { x: 5, y: 400 } }); // foco fora do visor
await C.page.keyboard.type(numerica.resposta.replace(',', '.'));
ok((await C.page.inputValue('#digitado')) === numerica.resposta, `teclado do computador digita ${numerica.resposta} (ponto vira vírgula)`);
await C.page.keyboard.press('Backspace');
await C.page.keyboard.type(numerica.resposta.slice(-1));
await C.page.keyboard.press('Enter'); await C.page.waitForSelector('#proxima');
ok((await C.page.locator('.feedback--acerto').count()) === 1, 'Backspace apaga e Enter confere a numérica');
await C.page.keyboard.press('Enter'); await C.page.waitForTimeout(400);
const vf = await C.ler('questoes_hab', '9N1.8_q001');
await C.page.keyboard.press('a'); await C.page.waitForTimeout(200);
ok((await C.page.locator('#proxima').count()) === 0, 'no verdadeiro ou falso, a tecla A não faz nada');
await C.page.keyboard.press(vf.correta ? 'v' : 'f'); await C.page.waitForSelector('#proxima');
ok((await C.page.locator('.feedback--acerto').count()) === 1, 'teclas V e F respondem o verdadeiro ou falso');
if (FOTOS) await C.page.screenshot({ path: `${PASTA}computador-questao-claro.png` });
ok(C.erros.length === 0, 'teclado do computador: sem erros no console');

await browser.close();
console.log(estado.falhas ? `\n${estado.falhas} falha(s).` : '\nTudo certo.');
process.exit(estado.falhas ? 1 : 0);
