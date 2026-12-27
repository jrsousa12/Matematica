// Ponta a ponta das conquistas: grade no Perfil (5 grupos, cinza, barra, "Mais perto"), janela ao tocar, todas ganhas,
// "Nova conquista" no Resultado e celular estreito, claro e escuro.
// Uso: servidor na porta 8080 e  node tests/e2e-conquistas.mjs [--fotos]
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';
import { mkdirSync } from 'node:fs';
import { BADGES } from '../js/motor/conquistas-lista.js';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const fotos = process.argv.includes('--fotos');
const pasta = '../ferramentas/saida/fotos-conquistas/';
if (fotos) mkdirSync(pasta, { recursive: true });
const dar = (P, ids) => P.gravar('badges', ids.map((id) => ({ id, conquistada: true, conquistada_em: '2027-02-26' })));
const TODAS = BADGES.map((b) => b.id);

async function rodar(tema) {
  const P = await novaPessoa(browser, '2027-03-01', { colorScheme: tema, timezoneId: 'America/Sao_Paulo' });
  const { page } = P;
  const foto = async (nome, sel) => { if (fotos) { await page.waitForTimeout(500); await page.locator(sel).screenshot({ path: `${pasta}${tema}-${nome}.png` }); } };
  const secao = page.locator('#sec-conquistas');
  const abrir = async () => { await P.abrir('#/inicio'); await P.abrir('#/perfil'); await secao.waitFor(); await secao.evaluate((d) => { d.open = true; }); };
  await P.abrir(); await P.cadastrar('Ana Clara');

  await abrir();
  ok((await secao.locator('summary').innerText()).includes('Conquistas (0 de 36)'), `${tema}: aluno novo tem 0 de 36`);
  ok(await secao.locator('[data-grupo]').count() === 5 && await secao.locator('[data-grupo=constancia] [data-badge]').count() === 8
    && await secao.locator('.conquista__medalha--falta').count() === 37, `${tema}: 5 grupos, 36 em cinza e a mais perto`);
  ok((await secao.locator('[data-perto]').innerText()).includes('0 de 3 dias. Faltam 3.'), `${tema}: a mais perto é a sequência de 3`);

  await dar(P, ['streak_3', 'streak_7']);
  const progresso = (await P.ler('progresso'))[0];
  await P.gravar('progresso', [{ ...progresso, streak_atual: 13, ultimo_dia_ativo: '2027-03-01', sequencia_acertos: 6 }]);
  await abrir();
  ok((await secao.locator('summary').innerText()).includes('(2 de 36)') && await secao.locator('.conquista .conquista__medalha:not(.conquista__medalha--falta)').count() === 2, `${tema}: as 2 ganhas ficam coloridas`);
  ok((await secao.locator('[data-perto="streak_14"]').innerText()).includes('13 de 14 dias. Falta 1.'), `${tema}: a mais perto muda e diz "Falta 1"`);
  ok((await secao.locator('[data-badge=streak_3]').innerText()).includes('26/02/2027'), `${tema}: a ganha mostra a data`);
  await foto('perfil', '#sec-conquistas');

  const tocar = async (id) => { await secao.locator(`[data-badge=${id}]`).click(); return page.locator('.modal').innerText(); };
  const fechar = async () => { await page.click('.modal [data-f]'); };
  let texto = await tocar('sequencia_10');
  ok(texto.includes('Acerte 10 questões seguidas.') && texto.includes('6 de 10 acertos'), `${tema}: tocar na que falta diz como ganhar e quanto falta`);
  await foto('aberta', '.modal'); await fechar();
  ok(await page.locator('.modal').count() === 0 && await page.evaluate(() => document.activeElement.dataset.badge) === 'sequencia_10', `${tema}: Fechar volta para a conquista`);
  texto = await tocar('virou_o_jogo');
  ok(texto.includes('já errou 2 vezes') && await page.locator('.modal .barra-progresso').count() === 0, `${tema}: sem número, só a frase`);
  await fechar();
  texto = await tocar('streak_7');
  ok(texto.includes('7 dias seguidos de missão.') && texto.includes('Ganha em 26/02/2027'), `${tema}: a ganha diz o que fez e quando`);
  await fechar();

  for (const largura of [320, 390, 1100]) {
    await page.setViewportSize({ width: largura, height: 800 });
    const colunas = await secao.locator('[data-grupo=habilidades] .conquistas__grade').evaluate((g) => getComputedStyle(g).gridTemplateColumns.split(' ').length);
    ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth) && (largura > 390 ? colunas > 3 : colunas === 3 || (largura === 320 && colunas === 2)), `${tema}, ${largura} px: ${colunas} colunas, sem rolagem lateral`);
  }
  await page.setViewportSize({ width: 390, height: 800 });

  // Resultado da primeira missão
  await P.abrir('#/inicio');
  await page.locator('[data-acao=missao]').first().click(); await page.waitForSelector('#comecar'); await page.click('#comecar');
  await P.responderSessao(() => true);
  await page.waitForSelector('.conquista-nova', { state: 'attached' });
  const novas = page.locator('.conquista-nova');
  ok((await novas.textContent()).includes('Novas conquistas!') && await novas.locator('[data-nova=primeiro_passo] svg').count() === 1, `${tema}: o Resultado mostra as novas com o desenho`);
  await page.locator('.tela-ceu h1').click(); // um toque mostra tudo
  await novas.waitFor({ state: 'visible' });
  await foto('resultado', '.conquista-nova');

  // Fora da sessão: a janela "Nova conquista!" na lição lida até o fim, no laboratório usado e no jogo terminado
  const feitos = async () => (await P.ler('config', 'feitos'))?.value ?? { licoes: [], usados: [], dias: [] };
  const antes = async (campo, n) => P.gravar('config', [{ key: 'feitos', value: { ...await feitos(), [campo]: Array.from({ length: n }, (_, i) => `x${i}`) } }]);
  const janela = page.locator('.modal .conquista-nova');
  await antes('licoes', 4);
  await P.abrir('#/inicio');
  const licao = (await P.ler('licoes_hab'))[0].id;
  await P.abrir(`#/licao/${licao}`);
  await page.waitForSelector('.navegacao-licao');
  while (await page.locator('.bau-tela').count()) { await page.keyboard.press('Escape'); await page.waitForTimeout(200); }
  ok((await feitos()).licoes.length === 4, `${tema}: lição só aberta não conta`);
  while (await page.locator('#avancar').count()) { // em máquina lenta o baú grande abre atrasado, por cima da lição
    if (await page.locator('.bau-tela').count()) { await page.keyboard.press('Escape'); await page.waitForTimeout(200); continue; }
    await page.click('#avancar', { timeout: 1500 }).catch(() => {});
  }
  await janela.locator('[data-nova=licoes_5] svg').waitFor();
  ok((await feitos()).licoes.includes(licao), `${tema}: no fim da 5ª lição aparece o Leitor atento`);
  await foto('janela', '.modal');
  await page.click('.modal [data-f]');
  ok(await page.locator('.modal').count() === 0, `${tema}: Continuar fecha a janela`);
  await antes('usados', 5);
  await P.abrir('#/labs/sorte');
  await page.waitForSelector('[data-lancar="1"]');
  ok((await feitos()).usados.length === 5, `${tema}: laboratório só aberto não conta`);
  await page.click('[data-lancar="1"]');
  await janela.locator('[data-nova=explorador] svg').waitFor();
  ok((await feitos()).usados.includes('lab-sorte'), `${tema}: mexer no 6º laboratório dá o Explorador`);
  await page.click('.modal [data-f]');

  await dar(P, TODAS);
  await abrir();
  ok((await secao.innerText()).includes('Todas as conquistas são suas!') && await secao.locator('.conquista__medalha--falta').count() === 0, `${tema}: com as 36, nada em cinza`);
  ok(P.erros.length === 0, `${tema}: sem erros no console (${P.erros.slice(0, 3).join(' | ')})`);
  await P.ctx.close();
}

await Promise.all([rodar('light'), rodar('dark')]);
await browser.close();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Todos os testes passaram');
process.exit(estado.falhas ? 1 : 0);
