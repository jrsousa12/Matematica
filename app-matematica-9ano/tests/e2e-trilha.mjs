// Ponta a ponta da Início em trilha (P3e): S medido pelas posições, estados, balão, folha de toque, bimestres recolhidos,
// chefão (fechado, liberado e com troféu), estrelas de fundo, tablet e computador.
// Uso: servidor na porta 8080 e  node tests/e2e-trilha.mjs
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const centro = async (loc) => { const b = await loc.boundingBox(); return b.x + b.width / 2; };

const P = await novaPessoa(browser, '2027-03-01');
const { page } = P;
await P.abrir(); await P.cadastrar('Aluno Trilha');
await P.abrir('#/inicio');
const foco = '.trilha-bim:not(.trilha-bim--recolhida) ';
const nos = page.locator(foco + '.no');

// ---- O S: posição de cada bolinha em relação ao centro da coluna
const meio = await centro(page.locator('.trilha-s'));
const esperado = [0, 57, 80, 57, 0, -57, -80, -57, 0];
const desvios = [];
for (let i = 0; i < 9; i++) desvios.push(Math.round((await centro(nos.nth(i))) - meio));
ok(esperado.every((x, i) => Math.abs(x - desvios[i]) <= 2), `a trilha segue um S (desvios ${desvios})`);
ok(await page.locator('.no__nome--esquerda').count() > 0 && await page.locator('.no__nome--direita').count() > 0, 'o nome fica do lado de dentro da curva');

// ---- Estados, balão e astronauta
ok(await page.locator('.no--agora').count() === 1, 'uma bolinha de agora');
ok(await page.locator('.no--fechada').count() > 0 && await page.locator('.no--aberta, .no--pratica, .no--agora').count() > 0, 'há bolinhas abertas e fechadas');
// U3: cada habilidade com o seu símbolo; a situação vai no selo do canto
const desenhos = await page.locator('.no[data-no^="9"]').evaluateAll((bs) => bs.map((b) => b.querySelector('.simbolo')?.innerHTML));
ok(desenhos.length === 59 && desenhos.every(Boolean) && new Set(desenhos).size === 59, `59 símbolos diferentes na trilha (${new Set(desenhos).size})`);
ok(await page.locator('.no--fechada:not(:has(.no__selo))').count() === 0 && await page.locator('.no--agora .no__selo, .no--aberta .no__selo').count() === 0, 'cadeado só nas fechadas');
ok(await page.locator('.no--chefao_fechado .no__chefao').count() > 0, 'o chefão usa o escudo ilustrado');
ok(await page.locator('.no__balao').innerText() === 'COMEÇAR', 'balão COMEÇAR na bolinha de agora');
ok(await page.locator('.trilha-mascote svg').count() === 1, 'o astronauta aparece ao lado da bolinha de agora');
const caixa = await page.locator('.no--agora').boundingBox();
ok(caixa.y > 40 && caixa.y + caixa.height < 800, 'ao abrir, a trilha rola até a bolinha de agora');
ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'sem rolagem lateral');
// Em cada ponto da curva, sozinho ou com o tatu-bola, o astronauta cabe na tela e não a alarga (erro visto pelo professor em 24/12/2026)
const fora = [];
for (const width of [320, 360, 390]) {
  await page.setViewportSize({ width, height: 800 });
  fora.push(...await page.evaluate(() => {
    const caixa = document.querySelector('.no--agora').closest('.no-caixa'), astro = caixa.querySelector('.trilha-mascote'), nome = caixa.querySelector('.no__nome');
    const antes = [caixa.getAttribute('style'), astro.className, nome.className], erros = [];
    for (const par of [false, true]) for (const x of [0, 57, 80, -57, -80]) {
      const lado = x >= 0 ? ['direita', 'esquerda'] : ['esquerda', 'direita'];
      caixa.style.setProperty('--x', x);
      astro.className = `trilha-mascote trilha-mascote--${lado[0]}${par ? ' trilha-mascote--par' : ''}`;
      nome.className = `no__nome no__nome--${lado[1]} no__nome--agora`;
      const r = astro.getBoundingClientRect(), n = nome.getBoundingClientRect();
      if (r.left < 0 || r.right > innerWidth || n.left < 0 || n.right > innerWidth || document.documentElement.scrollWidth > innerWidth) erros.push(`${innerWidth}px x=${x}${par ? ' par' : ''}`);
    }
    [caixa.style.cssText, astro.className, nome.className] = antes;
    return erros;
  }));
  const cortados = await page.locator(foco + '.no__nome').evaluateAll((ns) => ns.filter((n) => n.scrollWidth > n.clientWidth + 1).map((n) => n.textContent));
  ok(cortados.length === 0, `${width}px: nenhum nome cortado de lado (${cortados.join(', ') || 'nenhum'})`);
}
await page.setViewportSize({ width: 390, height: 800 });
ok(fora.length === 0, `o astronauta e o nome cabem na tela em toda a curva (${fora.join('; ') || 'todas'})`);
ok(await page.locator('.lousa, .home-ceu, .trilha-faixa small').first().innerText().then((t) => /1º bimestre/i.test(t)), 'faixa do bimestre em foco');

// ---- Folha: bolinha fechada, aberta, Esc, botão X e fundo
await page.locator('.trilha-bim--fechada .trilha-faixa--botao').first().click();
const fechada = page.locator('.trilha-bim--fechada .no--fechada').first();
await fechada.scrollIntoViewIfNeeded(); await fechada.click();
ok(await page.locator('.folha-no__janela').count() === 1 && (await page.locator('.folha-no__janela').innerText()).includes('ainda está fechada'), 'toque na fechada: a folha diz que está fechada');
ok(await page.locator('.folha-no__janela a[href^="#/habilidade/"]').count() === 0, 'habilidade fechada não oferece Praticar');
await page.keyboard.press('Escape');
ok(await page.locator('.folha-no').count() === 0, 'Esc fecha a folha');
ok(await page.evaluate(() => document.activeElement?.classList.contains('no')), 'o foco volta para a bolinha');
await page.locator('.trilha-bim--fechada .trilha-faixa--botao').first().click();
const aberta = page.locator(foco + '.no--aberta, ' + foco + '.no--pratica').first();
await aberta.scrollIntoViewIfNeeded(); await aberta.click();
ok(await page.locator('.folha-no__janela a[href^="#/habilidade/"]').count() === 1, 'habilidade aberta oferece "Praticar esta habilidade"');
await page.click('.folha-no__fechar');
ok(await page.locator('.folha-no').count() === 0, 'o X fecha a folha');
await page.locator('.no--agora').click();
ok(await page.locator('.folha-no__janela [data-acao="missao"]').count() === 1, 'a folha da bolinha de agora tem o botão da missão');
await page.mouse.click(10, 300);
ok(await page.locator('.folha-no').count() === 0, 'tocar fora fecha a folha');
await page.locator('.no--agora').click();
await page.click('.folha-no__janela a[href^="#/habilidade/"]');
await page.waitForURL(/#\/habilidade\//);
ok(true, 'Praticar leva para a habilidade'); // e a folha sai junto com a tela
await P.abrir('#/inicio');

// ---- Chefão liberado (o do 1º bimestre) e a folha dele
const chefao = page.locator(foco + '.no--chefao');
ok(await chefao.count() === 1, 'chefão do bimestre liberado fica vermelho');
await chefao.scrollIntoViewIfNeeded(); await chefao.click();
ok(await page.locator('.folha-no__janela [data-acao="chefao"]').count() === 1, 'a folha do chefão tem "Enfrentar chefão"');
await page.keyboard.press('Escape');

// ---- Bimestres recolhidos: abrir e fechar
const faixa = page.locator('.trilha-faixa--botao').first();
ok(await faixa.getAttribute('aria-expanded') === 'false', 'bimestres de fora começam recolhidos');
await faixa.scrollIntoViewIfNeeded(); await faixa.click();
ok(await faixa.getAttribute('aria-expanded') === 'true' && await page.locator('.trilha-bim--recolhida .trilha-nos').first().isVisible(), 'tocar na faixa abre o bimestre');
await faixa.click();
ok(!(await page.locator('.trilha-bim--recolhida .trilha-nos').first().isVisible()), 'tocar de novo recolhe');
ok(await page.locator('.trilha-bim--fechada').count() >= 1, 'bimestre sem habilidade aberta aparece fechado');

// ---- Troféu: o chefão vencido vira "conquistado"
await P.gravar('config', [{ key: 'trofeus_bimestre', value: { 1: '2027-03-01' } }]);
await P.abrir('#/inicio');
ok(await page.locator(foco + '.no--chefao_feito').count() === 1 && await page.locator('.no--chefao').count() === 0, 'com o troféu, o chefão vira conquistado');
await page.locator(foco + '.no--chefao_feito').scrollIntoViewIfNeeded(); await page.locator(foco + '.no--chefao_feito').click();
ok((await page.locator('.folha-no__janela').innerText()).includes('conquistou o troféu'), 'a folha do chefão conquistado parabeniza');
await page.keyboard.press('Escape');

// ---- Chefão ainda fechado (bimestre sem habilidade aberta)
await P.gravar('config', [{ key: 'trofeus_bimestre', value: {} }]);
await P.abrir('#/inicio');
await page.locator('.trilha-bim--fechada .trilha-faixa--botao').first().click();
const fechado = page.locator('.trilha-bim--fechada .no--chefao_fechado').first();
await fechado.scrollIntoViewIfNeeded(); await fechado.click();
ok((await page.locator('.folha-no__janela').innerText()).includes('ainda não está disponível'), 'chefão ainda fechado: a folha explica');

ok(P.erros.length === 0, `sem erros no console (${P.erros.slice(0, 2).join(' | ')})`);
await P.ctx.close();

// ---- Estrelas de fundo: piscam no céu escuro, param no modo leve
for (const [leve, esperadoAnimacao] of [[false, true], [true, false]]) {
  const E = await novaPessoa(browser, '2027-03-01', { modoLeve: leve, colorScheme: 'dark' });
  if (leve) await E.ctx.addInitScript(() => Object.defineProperty(Navigator.prototype, 'hardwareConcurrency', { get: () => 2 }));
  await E.abrir(); await E.cadastrar('Aluno Estrelas'); await E.abrir('#/inicio');
  const n = await E.page.locator('.trilha-estrelas i').count();
  const anim = await E.page.locator('.trilha-estrelas i').first().evaluate((e) => getComputedStyle(e).animationName);
  ok(n === 36 && (anim !== 'none') === esperadoAnimacao, `estrelas de fundo ${leve ? 'paradas no modo leve' : 'piscando'} (${n}, ${anim})`);
  await E.ctx.close();
}

// ---- Tablet e computador: coluna central; no computador a folha abre ao lado
for (const [nome, largura, altura] of [['tablet', 820, 1100], ['computador', 1366, 800]]) {
  const T = await novaPessoa(browser, '2027-03-01', { viewport: { width: largura, height: altura } });
  await T.abrir(); await T.cadastrar('Aluno Colunas'); await T.abrir('#/inicio');
  const col = await T.page.locator('.inicio-trilha').boundingBox();
  ok(col.width <= 521 && Math.abs(col.x + col.width / 2 - largura / 2) < 40, `${nome}: a trilha numa coluna central de até 520 px`);
  await T.page.locator('.no--agora').click();
  const j = await T.page.locator('.folha-no__janela').boundingBox();
  if (nome === 'computador') ok(j.x > largura / 2 && j.y < 200, 'computador: a folha abre ao lado, à direita');
  else ok(j.y + j.height > altura - 5 && j.width <= 521, 'tablet: a folha abre embaixo');
  ok(await T.page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), `${nome}: sem rolagem lateral`);
  await T.ctx.close();
}

await browser.close();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
