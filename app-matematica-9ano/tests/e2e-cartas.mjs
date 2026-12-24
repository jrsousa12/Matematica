// Ponta a ponta das cartas colecionáveis (F7.6): tela de cartas, aviso "Carta nova!" no resultado e carta aberta.
// Uso: servidor na porta 8080 e  node tests/e2e-cartas.mjs
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-03-01');
const { page } = P;
await P.abrir(); await P.cadastrar('Aluno Cartas');

// tela vazia: 0 de 15, todas bloqueadas, falta 10 para a primeira
await P.abrir('#/cartas');
ok((await page.textContent('.card strong')).includes('0 de 15 cartas'), 'sem acertos: 0 de 15 cartas');
ok((await page.locator('.figurinha--falta').count()) === 15, 'as 15 começam bloqueadas');
ok((await page.textContent('.card p')).includes('Faltam 10'), 'mostra quantos acertos faltam');
await page.click('[data-c=c01]');
ok((await page.textContent('.modal, dialog, body')).includes('Chegue a 10 acertos'), 'carta bloqueada diz a meta');

// 5 acertos antigos + uma missão de 8 certas = cruza a meta de 10: aviso "Carta nova!" no resultado
await P.gravar('respostas', Array.from({ length: 5 }, (_, i) => ({ id: `antiga-${i}`, sessao_id: 'antiga', questao_id: `x${i}`,
  habilidade: '9N1.5', correta: true, origem: 'treino', respondida_em: `2027-02-2${i}T10:00:00` })));
await P.abrir();
await page.click('[data-acao=missao]');
await page.waitForSelector('#comecar'); await page.click('#comecar');
await P.responderSessao();
await page.waitForSelector('[data-carta-nova]');
await page.waitForTimeout(2500); // espera as recompensas aparecerem uma a uma
const aviso = await page.textContent('[data-carta-nova]');
ok(aviso.includes('Carta nova!') && aviso.includes('Pitágoras'), `o resultado avisa a carta nova (${aviso.replace(/\s+/g, ' ').trim().slice(0, 40)})`);
await page.click('[data-carta-nova]'); await page.waitForTimeout(300);
ok((await page.locator('.carta-aberta').textContent()).includes('a² = b² + c²'), 'tocar no aviso abre a carta com o texto');

// na tela de cartas: Pitágoras ganha, com desenho próprio
await P.abrir('#/cartas');
await page.waitForSelector('.figurinha--colada'); // espera a tela desenhar, não um tempo fixo
// o baú da missão pode dar mais uma carta, sorteada: ela também aparece como ganha
const doBau = (await P.ler('config', 'cartas_bau'))?.value ?? [];
const ganhas = new Set(['c01', ...doBau]).size;
ok((await page.locator('.figurinha--colada').count()) === ganhas, `carta da meta ganha (${ganhas - 1} do baú)`);
ok(await page.locator('[data-c=c01] img').evaluate(async (i) => { await i.decode(); return i.naturalWidth > 0; }), 'a carta ganha mostra a ilustração');
ok((await page.textContent('[data-c=c01]')).includes('Pitágoras'), 'a carta ganha mostra o nome');

// nova missão sem cruzar meta: sem aviso
await P.dia('2027-03-02'); await P.abrir();
await page.click('[data-acao=missao]');
await page.waitForSelector('#comecar'); await page.click('#comecar');
await P.responderSessao(() => false);
await page.waitForSelector('.tela-ceu');
ok((await page.locator('[data-carta-nova]').count()) === 0, 'missão sem acertos: nenhum aviso de carta');

// Recordes no aparelho (F7.4): mostra a sessão gravada e o recorde de 60 s.
await P.gravar('sessoes', [{ id: 'rk1', data: '2027-03-01T10:00:00-03:00', tipo: 'missao', bloco_id: 1, xp_ganho: 45, acertos: 9, total: 10 }]);
await P.gravar('config', [{ key: 'recorde_relampago', value: { acertos: 14 } }]);
await P.abrir('#/ranking');
ok(/\+45 XP · 9\/10 acertos/.test(await page.textContent('.pilha')) && /90%/.test(await page.textContent('.pilha')), 'recordes: mostra a sessão com XP e aproveitamento');
ok(/14/.test(await page.textContent('.indicadores')), 'recordes: mostra o recorde de 60 segundos');

ok(P.erros.length === 0, `sem erros no console${P.erros.length ? ': ' + P.erros[0] : ''}`);
await browser.close();
process.exit(estado.falhas ? 1 : 0);
