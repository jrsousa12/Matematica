// Ponta a ponta das telas do céu (V6.6 em diante): mapa com as constelações e a página da habilidade.
// Uso: servidor na porta 8080 e  node tests/e2e-ceu.mjs [--fotos]  (fotos claro/escuro em ferramentas/saida/fotos-ceu/)
import { mkdirSync } from 'node:fs';
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const FOTOS = process.argv.includes('--fotos');
const PASTA = new URL('../../ferramentas/saida/fotos-ceu/', import.meta.url).pathname;
if (FOTOS) mkdirSync(PASTA, { recursive: true });
const browser = await chromium.launch();

// Domínio de mentira: algumas dominadas (uma com ouro), algumas em prática.
const ultimas = (certas, n = 10) => Array.from({ length: n }, (_, i) => ({ questao_id: `x${i}`, correta: i < certas, peso: 1 }));
const dom = (habilidade, situacao, certas, medalha = null) => ({ habilidade, ultimas: ultimas(certas), total: 12, acertos_total: certas,
  situacao, medalha, medalha_em: null, inicio: null, ultima_atualizacao: null });

async function pessoa(esquema) {
  const A = await novaPessoa(browser, '2027-02-15', { colorScheme: esquema });
  await A.abrir(); await A.cadastrar('Aluno Céu');
  const habs = (await A.ler('habilidades')).filter((h) => h.bimestre === 1).sort((a, b) => a.ordem - b.ordem).map((h) => h.codigo);
  await A.gravar('dominio_habilidade', [dom(habs[0], 'dominada', 10, 'ouro'), dom(habs[1], 'dominada', 9, 'prata'),
    dom(habs[2], 'dominada', 9, 'prata'), dom(habs[3], 'pratica', 6), dom(habs[4], 'reforco', 3)]);
  return { A, habs };
}

// ---- Abertura, cadastro em 3 passos e tour contado pelo astronauta (V6.9, P4c)
{
  const N = await novaPessoa(browser, '2027-02-15');
  const { page } = N;
  await N.abrir(); await page.waitForSelector('.abertura .ceu-mini');
  ok(await page.locator('.abertura .ceu-mini').count() === 1 && await page.locator('.estrela--apagada').count() === 59, 'abertura: céu do ano apagado');
  ok(await page.locator('#nome:visible').count() === 0, 'cadastro: passo 1 mostra o aviso, sem o nome');
  if (FOTOS) await page.screenshot({ path: `${PASTA}light-abertura.png`, fullPage: true });
  await page.click('#continuar');
  ok(await page.locator('#nome:visible').count() === 1 && /Passo 2 de 3/.test(await page.locator('#passo').innerText()), 'cadastro: passo 2 pede o nome');
  await page.click('button[type=submit]');
  ok(await page.locator('#passo-3:visible').count() === 0, 'cadastro: sem nome e sem aceite não passa ao passo 3');
  await page.fill('#nome', 'Aluna Nova'); await page.check('input[name=aceite]'); await page.click('button[type=submit]');
  await page.waitForSelector('#passo-3:visible');
  ok(/Passo 3 de 3/.test(await page.locator('#passo').innerText()), 'cadastro: passo 3 é o último');
  ok((await N.ler('perfil')).length === 0, 'cadastro: o perfil só nasce no "Começar" do passo 3');
  await page.waitForSelector('#passo-3 .mascote');
  const corDe = (cls) => page.$eval(`#passo-3 .mascote .${cls}`, (e) => getComputedStyle(e).fill);
  ok(await corDe('pele') === 'rgb(168, 104, 63)' && await corDe('cabelo') === 'rgb(26, 15, 5)', 'passo 3: astronauta nasce moreno de cabelo preto (o desenho original)');
  ok(await page.locator('#passo-3 [data-apar=pele]').count() === 5 && await page.locator('#passo-3 [data-apar=cabelo]').count() === 4, 'passo 3: 5 tons de pele e 4 cores de cabelo');
  await page.click('#passo-3 [aria-label="Pele escura"]'); await page.click('#passo-3 [aria-label="Cabelo ruivo"]');
  ok(await corDe('pele') === 'rgb(74, 44, 26)' && await corDe('cabelo') === 'rgb(181, 72, 42)', 'passo 3: tocar na cor repinta o astronauta na hora');
  ok(await page.locator('#passo-3 [aria-label="Pele escura"][aria-pressed=true]').count() === 1, 'passo 3: a cor escolhida fica marcada');
  await page.click('#passo-3 [data-ceu-cad="dia-noite"]');
  ok(await page.evaluate(() => localStorage.getItem([...Object.keys(localStorage)].find((k) => k.endsWith('mat9_ceu')))) === 'dia-noite', 'passo 3: o céu escolhido fica guardado');
  await page.click('#voltar-passo-2');
  ok(await page.locator('#nome').inputValue() === 'Aluna Nova', 'passo 3: Voltar mantém o nome digitado');
  await page.click('button[type=submit]'); await page.waitForSelector('#passo-3:visible');
  await page.click('#passo-3 [data-ceu-cad="escuro"]');
  if (FOTOS) await page.screenshot({ path: `${PASTA}light-cadastro-aparencia.png`, fullPage: true });
  await page.evaluate(() => { document.querySelector('#nome').value = ''; }); // nome some depois de validado: volta ao passo 2, sem perfil
  await page.click('#comecar'); await page.waitForSelector('#nome:visible');
  ok(await page.locator('#nome:visible').count() === 1 && /Passo 2 de 3/.test(await page.locator('#passo').innerText()) && (await N.ler('perfil')).length === 0,
    'cadastro: se o nome falhar no "Começar", volta ao passo 2 sem criar o perfil');
  await page.fill('#nome', 'Aluna Nova'); await page.click('button[type=submit]'); await page.waitForSelector('#passo-3:visible');
  await page.click('#comecar');
  await page.waitForSelector('#tour-proximo');
  ok(/Oi, Aluna!/.test(await page.locator('.tour h1').innerText()) && await page.locator('.tour .mascote').count() === 1, 'tour: 1ª tela é o astronauta chamando a aluna pelo nome');
  ok(await page.$eval('.tour .mascote .pele', (e) => getComputedStyle(e).fill) === 'rgb(74, 44, 26)', 'tour: o astronauta usa a aparência escolhida');
  const letra = await page.evaluate(async () => { await document.fonts.ready; const h = getComputedStyle(document.querySelector('.tour h1'));
    return { familia: h.fontFamily, peso: h.fontWeight, carregada: [...document.fonts].some((f) => f.family.replace(/"/g, '') === 'Baloo 2' && f.status === 'loaded') }; });
  ok(/^"?Baloo 2"?,/.test(letra.familia) && letra.peso === '800' && letra.carregada, `letras B: título em Baloo 2 800, de dentro do app (${letra.familia} ${letra.peso})`);
  if (FOTOS) await page.screenshot({ path: `${PASTA}light-tour.png`, fullPage: true });
  await page.click('#tour-proximo');
  ok(await page.locator('.tour h1').innerText() === 'Uma missão por dia', 'tour: 2ª tela é a missão');
  await page.click('#tour-proximo');
  ok(await page.locator('#pular-tour').count() === 0 && (await page.locator('#tour-proximo').innerText()).includes('Começar'), 'tour: 3ª tela termina com "Começar"');
  await page.click('#tour-proximo'); await page.waitForSelector('.trilha-topo');
  ok(await page.locator('[data-acao=missao]').count() === 1, 'tour leva ao Início');
  await page.evaluate(() => { location.hash = '#/perfil'; });
  await page.waitForSelector('.card');
  const pecas = await page.evaluate(() => {
    const ver = (sel) => { const e = document.querySelector(sel); if (!e) return null; const c = getComputedStyle(e);
      return { borda: parseFloat(c.borderTopWidth), sombra: c.boxShadow }; };
    return { card: ver('.card'), botao: ver('.botao:not(.botao--fantasma)') };
  });
  // Contorno A: cartão sem contorno escuro e com sombra desfocada; botão com contorno de 3 px e degrau sólido (desfoque 0)
  ok(pecas.card && pecas.card.borda <= 1 && /\d+px \d+px [1-9]\d*px/.test(pecas.card.sombra), `contorno A: cartão sem contorno, sombra macia (${pecas.card && pecas.card.sombra})`);
  ok(pecas.botao && pecas.botao.borda === 3 && /rgb\([^)]*\) 0px 5px 0px/.test(pecas.botao.sombra), `contorno A: botão com degrau (${pecas.botao && pecas.botao.sombra})`);
  await page.evaluate(() => { location.hash = '#/rota-que-quebra'; });
  ok(N.erros.length === 0, `abertura sem erros no console (${N.erros.slice(0, 2).join(' | ')})`);
  await N.ctx.close();
}

for (const esquema of FOTOS ? ['light', 'dark'] : ['light']) {
  const { A, habs } = await pessoa(esquema);
  const { page } = A;
  await A.abrir('#/mapa');
  if (esquema === 'light') {
    ok(await page.locator('.constelacao').count() === 1 && await page.locator('.chip-bim').count() === 4, 'mapa: um bimestre por vez e fileira de 4 botões');
    ok(await page.locator('.chip-bim[aria-pressed="true"]').getAttribute('data-bim') === '1', 'mapa: abre no bimestre da habilidade de agora');
    ok(await page.locator('[data-estrela]').count() === 11, 'mapa: uma estrela por habilidade do bimestre');
    ok(await page.locator('.estrela--ouro').count() === 1 && await page.locator('.estrela--acesa').count() === 2, 'mapa: estrelas acesas e de ouro');
    ok(await page.locator('.ceu-linha--ligada').count() === 2, 'mapa: linha liga as dominadas vizinhas');
    ok(/3 de \d+ estrelas/.test(await page.locator('.mapa-total').innerText()), 'mapa: total de estrelas acesas do ano');
    ok(await page.locator('.estrela--atual .estrela__aqui').count() <= 1 && await page.locator('.estrela--atual').count() === await page.locator('.estrela__pulso').count(), 'mapa: estrela de agora com anel e "Você está aqui"');
    ok(await page.locator('.mapa-lista[open]').count() === 0 && await page.locator('a[data-habilidade]').count() === 11, 'mapa: lista recolhida, com as 11 habilidades dentro');
    ok(await page.locator('.mapa-codigo[open]').count() === 0 && await page.locator('#form-codigo').count() === 1, 'mapa: código de liberação recolhido');
    await page.locator('.chip-bim[data-bim="2"]').click();
    await page.waitForSelector('.chip-bim[data-bim="2"][aria-pressed="true"]');
    ok(await page.locator('.constelacao--fechada').count() === 1 && await page.locator('.estrela--apagada').count() === 17 && await page.locator('.chip-bim[aria-pressed="true"]').getAttribute('data-bim') === '2', 'mapa: bimestre fechado fica apagado');
    await page.locator('.chip-bim[data-bim="1"]').click();
    await page.waitForSelector('.chip-bim[data-bim="1"][aria-pressed="true"]');
    ok(await page.locator('.constelacao--fechada').count() === 0 && await page.locator('[data-estrela]').count() === 11, 'mapa: voltar ao 1º bimestre');
  }
  // Céu vivo: as estrelas cintilam e flutuam, cada uma no seu tempo; com "menos movimento" tudo para
  const animacoes = () => page.evaluate(() => document.querySelector('.constelacao__svg').getAnimations({ subtree: true }).map((a) => a.animationName));
  const nomes = await animacoes();
  ok(['estrela-cintila', 'estrela-chama', 'estrela-voo', 'estrela-halo', 'estrela-lampejo'].every((n) => nomes.includes(n)), `mapa (${esquema}): estrelas cintilam, flutuam e soltam brilho`);
  ok(await page.locator('.constelacao__svg .estrela__lampejo').count() === 3, 'mapa: brilho de 4 pontas só nas 3 dominadas');
  ok(new Set(await page.locator('.estrela--viva').evaluateAll((g) => g.map((x) => x.style.getPropertyValue('--t')))).size > 5, 'mapa: cada estrela no seu tempo');
  await page.emulateMedia({ reducedMotion: 'reduce', colorScheme: esquema });
  ok((await animacoes()).length === 0, 'mapa: "reduzir movimento" para as estrelas');
  await page.emulateMedia({ reducedMotion: 'no-preference', colorScheme: esquema });
  await page.locator(`[data-estrela="${habs[3]}"]`).click();
  ok(await page.locator('.ceu-cartao').count() === 1, `mapa (${esquema}): tocar na estrela abre o cartão`);
  await page.waitForTimeout(400);
  if (FOTOS) await page.screenshot({ path: `${PASTA}${esquema}-mapa.png`, fullPage: true });
  await page.locator('.ceu-cartao a', { hasText: 'Abrir' }).click(); await page.waitForTimeout(400);
  ok(page.url().endsWith(`#/habilidade/${habs[3]}`), 'cartão leva à habilidade');
  await A.abrir(`#/habilidade/${habs[0]}`);
  if (esquema === 'light') {
    ok(await page.locator('.anel-dominio.estrela--ouro').count() === 1, 'habilidade: estrela grande com anel');
    ok(/Últimas 10: 10 certas/.test(await page.locator('.hab-cab').innerText()), 'habilidade: "Últimas 10: 10 certas"');
    ok(await page.locator('.caminho').count() === 4, 'habilidade: quatro caminhos (Aprender, Lembrar, Treinar, Relâmpago)');
    ok(await page.locator('#treinar:not([disabled])').count() === 1, 'habilidade: Treinar ativo');
  }
  if (FOTOS) await page.screenshot({ path: `${PASTA}${esquema}-habilidade.png`, fullPage: true });

  // ---- Loja (V6.7): moedas, compra, tema do céu e dica
  const prog = await A.ler('progresso', 'aluno');
  await A.gravar('progresso', [{ ...prog, moedas: 400, xp_total: 600 }]);
  await A.abrir('#/loja');
  if (esquema === 'light') {
    ok(await page.locator('.barra-inferior a[aria-current="page"][data-aba="perfil"]').count() === 1, 'loja: fica no Perfil (aba Perfil marcada)');
    ok(await page.locator('.item-loja').count() === 5 && await page.locator('.item-loja--oferta').count() === 1, 'loja: 5 itens com uma oferta do dia');
    await page.click('[data-comprar="dica"]'); await page.click('[data-sim]'); await page.waitForTimeout(300);
    ok((await A.ler('config', 'loja')).value.dicas === 1, 'loja: comprar dica guarda no estoque');
    ok((await A.ler('progresso', 'aluno')).moedas < 400, 'loja: a compra desconta as moedas');
    await page.click('[data-comprar="nebulosa"]'); await page.click('[data-sim]'); await page.waitForTimeout(300);
    ok(await page.evaluate(() => document.documentElement.dataset.temaCeu) === 'nebulosa', 'loja: tema comprado vai para o céu');
    ok(await page.locator('[data-item="por-do-sol"] .selo-loja--fechado').count() === 1, 'loja: tema de nível alto fica fechado');
    const antesDuplo = (await A.ler('progresso', 'aluno')).moedas;
    await page.locator('[data-comprar="protecao"]').click();
    await page.locator('[data-sim]').evaluate((b) => { b.click(); b.click(); }); await page.waitForTimeout(400);
    const lojaDuplo = (await A.ler('config', 'loja')).value;
    ok(lojaDuplo.protecoes === 1 && antesDuplo - (await A.ler('progresso', 'aluno')).moedas === lojaDuplo.compras.at(-1).preco, 'loja: dois toques rápidos em Comprar compram uma vez só');
    ok(await page.locator('.item-avatar').count() === 8, 'loja: 8 símbolos do perfil');
    await page.click('[data-avatar="lua"]'); await page.waitForTimeout(300);
    ok((await A.ler('config', 'loja')).value.avatar === 'lua', 'loja: símbolo de graça é escolhido sem pagar');
    await page.click('[data-comprar="cometa"]'); await page.click('[data-sim]'); await page.waitForTimeout(300);
    ok((await A.ler('config', 'loja')).value.avatar === 'cometa', 'loja: símbolo comprado vira o do perfil');
    await page.evaluate(() => { window.vazias = 0; new MutationObserver(() => { const c = document.getElementById('conteudo');
      if (c.querySelector('.inicio-trilha') && !c.querySelector('.trilha-topo')) window.vazias++; }).observe(document.body, { childList: true, subtree: true }); });
    await page.click('.barra-inferior a[data-aba="home"]'); await page.waitForSelector('.trilha-topo');
    ok(await page.evaluate(() => window.vazias) === 0, 'Início: nunca aparece vazia, só com o céu, enquanto carrega');
    await A.abrir('#/perfil');
    ok(await page.locator('.avatar-perfil .avatar[aria-label="Símbolo: Cometa"]').count() === 1, 'perfil: mostra o símbolo escolhido');
    await A.abrir('#/loja');
  }
  if (FOTOS) await page.screenshot({ path: `${PASTA}${esquema}-loja.png`, fullPage: true });
  if (esquema === 'light') {
    const dificil = (await A.ler('questoes_hab')).find((q) => q.tipo === 'multipla_escolha' && q.dificuldade === 'dificil' && q.habilidade === habs[0]);
    const plano = [{ questao_id: dificil.id, origem: 'treino', habilidade: dificil.habilidade, nivel: 3 }];
    await A.gravar('config', [{ key: 'sessao_atual', value: { id: 's_dica', tipo: 'treino', data: '2027-02-15', plano, itens: [], corrente: plano[0],
      habilidade_atual: dificil.habilidade, xp_ganho: 0, moedas_ganhas: 0, dominadas: [], medalhas: [], exibida_em: Date.now() } }]);
    await A.abrir('#/pratica');
    await page.click('#usar-dica'); await page.waitForTimeout(300);
    ok(await page.locator('.alternativa--riscada').count() === 1, 'dica: risca uma alternativa errada');
    ok(!(await page.locator('.alternativa--riscada').getAttribute('data-valor')).includes(dificil.correta), 'dica: nunca risca a certa');
    const lojaDepois = (await A.ler('config', 'loja')).value;
    ok(lojaDepois.dicas === 1 && lojaDepois.dicas_gratis === 0, 'dica: gasta primeiro a grátis do dia (1 por dia)');
  }

  // ---- Perfil (V6.7): brasão, seu céu e selos
  await A.abrir('#/perfil');
  if (esquema === 'light') {
    ok(await page.locator('.brasao').count() === 1, 'perfil: brasão do nível');
    await page.locator('.nivel-perfil__montar summary').click();
    ok(await page.locator('[data-peca="forma"]').count() === 5 && await page.locator('[data-peca="forma"][data-id="ogiva"]').isDisabled(), 'perfil: peça de nível alto fechada');
    await page.locator('[data-peca="cor"][data-id="mata"]').click();
    ok((await page.locator('.brasao').innerHTML()).includes('#2fbf71'), 'perfil: a cor escolhida pinta o brasão');
    await A.abrir('#/inicio'); await A.abrir('#/perfil');
    ok(await page.locator('[data-peca="cor"][data-id="mata"]').getAttribute('aria-pressed') === 'true', 'perfil: a escolha do brasão fica guardada');
    ok(await page.locator('.ceu-mini [data-estrela]').count() === (await A.ler('habilidades')).length, 'perfil: "Seu céu" com todas as estrelas');
    await page.evaluate(() => localStorage.removeItem('mat9_perfil_secoes'));
    await A.abrir('#/inicio'); await A.abrir('#/perfil');
    ok(await page.locator('#sec-conquistas[open]').count() === 1, 'perfil: na primeira visita, conquistas e troféus abertos');
    await A.abrir('#/inicio'); await A.abrir('#/perfil');
    ok(await page.locator('#sec-conquistas[open]').count() === 0 && await page.locator('#sec-trofeus[open]').count() === 0, 'perfil: depois da primeira visita, as seções vêm fechadas');
    await page.locator('#sec-conquistas > summary').click();
    ok(await page.locator('.selo--falta').count() > 0 && !/Como ganhar/.test(await page.locator('.selo--falta').first().innerText()), 'perfil: conquista que falta esconde o como ganhar');
    await page.locator('.selo--falta summary').first().click();
    ok(/Como ganhar/.test(await page.locator('.selo--falta').first().innerText()), 'perfil: tocar na conquista mostra como ganhar');
    ok(await page.locator('.grupo-badges').count() === 3 && await page.locator('.grupo-badges[data-grupo="constancia"] [data-badge]').count() === 5
      && await page.locator('[data-badge="streak_60"], [data-badge="virou_o_jogo"], [data-badge="caderno_limpo"]').count() === 3,
      'perfil: conquistas em 3 grupos (constância com 5, superação) e as 3 medalhas novas aparecem');
  }
  if (FOTOS) await page.screenshot({ path: `${PASTA}${esquema}-perfil.png`, fullPage: true });
  ok(A.erros.length === 0, `sem erros no console (${A.erros.slice(0, 3).join(' | ')})`);
}

await browser.close();
console.log(estado.falhas ? `\n${estado.falhas} falha(s)` : '\nTodos os testes passaram');
process.exit(estado.falhas ? 1 : 0);
