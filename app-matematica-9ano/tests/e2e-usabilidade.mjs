// Ponta a ponta dos ajustes de usabilidade (27/12/2026): botão "Ir" das missões, missão extra (lição curta e 5 questões),
// brasão grande e montagem com o brasão preso no alto, o que é clicável com cara de botão e o aviso de privacidade.
// Uso: servidor na porta 8080 e  node tests/e2e-usabilidade.mjs [--fotos]
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';
import { mkdirSync } from 'node:fs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const fotos = process.argv.includes('--fotos');
const pasta = '../ferramentas/saida/fotos-usabilidade/';
if (fotos) mkdirSync(pasta, { recursive: true });
const DIA = '2027-03-01';
const P = await novaPessoa(browser, DIA, { timezoneId: 'America/Sao_Paulo' });
const { page } = P;
const foto = async (nome) => { if (fotos) { await page.waitForTimeout(500); await page.screenshot({ path: `${pasta}${nome}.png` }); } };
const clicaveis = (sel) => page.$$eval(sel, (l) => l.length > 0 && l.every((e) => { const c = getComputedStyle(e);
  return parseFloat(c.borderTopWidth) >= 1 && parseFloat(c.borderTopWidth) <= 2 && /0px 3px 0px/.test(c.boxShadow) && getComputedStyle(e, '::after').content.includes('›'); }));

// ---- Aviso de privacidade no cadastro
await P.abrir();
const aviso = await page.locator('#passo-1').innerText();
ok(/No seu celular:/.test(aviso) && /No banco de dados do professor:/.test(aviso) && /seu nome não vai/.test(aviso), 'cadastro: o aviso separa o celular do banco de dados');
ok(/Por enquanto o banco está desligado/.test(aviso), 'cadastro: diz que o banco ainda está desligado');
await foto('1-aviso');
await P.cadastrar('Ana Clara');
await page.waitForSelector('[data-missoes]'); // o sorteio do dia já foi gravado

// ---- Missões: um "Ir" para cada destino
const folha = page.locator('.folha-missoes');
const missoes = (ids, contagem = {}) => P.gravar('config', [{ key: 'missoes_dia', value: { dia: DIA, ids,
  metas: { trilha: 1, seguidas: 5, erros: 3, estudo: 1, relampago: 1 }, contagem: { trilha: 0, seguidas: 0, atual: 0, erros: 0, estudo: 0, relampago: 0, ...contagem } } }]);
const abrirFolha = async () => { await P.abrir('#/inicio'); await page.locator('[data-missoes]').click(); await folha.waitFor(); };
const irDe = (id) => folha.locator(`[data-missao=${id}] .missao-ir`);

await missoes(['erros', 'estudo', 'relampago'], { relampago: 1 });
await abrirFolha();
ok(await irDe('relampago').count() === 0 && /Feita/.test(await folha.locator('[data-missao=relampago]').innerText()), 'missão feita não tem botão');
ok(await folha.locator('.missao-extra').count() === 0, 'sem habilidade abaixo de 50%, não há missão extra');
ok((await irDe('estudo').boundingBox()).height >= 44, 'o botão Ir tem área de toque de 44 px');
await foto('2-missoes');
await irDe('erros').click(); await page.waitForFunction(() => location.hash === '#/caderno'); await folha.waitFor({ state: 'detached', timeout: 3000 }).catch(() => {});
ok(await folha.count() === 0, 'revisar erros abre o caderno de erros');
await abrirFolha(); await irDe('estudo').click(); await page.waitForSelector('.licao');
ok(/^#\/licao\//.test(await page.evaluate(() => location.hash)), 'ler uma lição abre a lição da habilidade atual');
await missoes(['relampago', 'trilha', 'seguidas']);
await abrirFolha(); await irDe('relampago').click();
await page.waitForFunction(() => location.hash === '#/praticar/relampago');
ok(true, 'treino relâmpago abre o relâmpago');
await abrirFolha(); await irDe('seguidas').click(); await page.waitForSelector('#comecar');
ok((await P.ler('config', 'sessao_atual')).value.tipo === 'missao', 'acertar seguidas começa a missão');

// ---- Missão extra
const h = (await P.ler('habilidades')).filter((x) => x.bimestre === 1).sort((a, b) => a.ordem - b.ordem)[0];
await P.gravar('dominio_habilidade', [{ habilidade: h.codigo, situacao: 'reforco', total: 6, acertos_total: 1, medalha: null, medalha_em: null, inicio: null,
  ultima_atualizacao: null, ultimas: Array.from({ length: 6 }, (_, i) => ({ questao_id: `x${i}`, correta: i === 0, peso: 1 })) }]);
await abrirFolha();
ok(await folha.locator('.missao-extra').count() === 0, 'com outra sessão aberta, a missão extra espera');
await P.gravar('config', [{ key: 'sessao_atual', value: null }]);
await abrirFolha();
const cartao = folha.locator('.missao-extra');
const texto = await cartao.innerText();
ok(texto.includes(`Missão extra: ${h.titulo}`) && /5 questões\. Vale 10 moedas/.test(texto), 'a missão extra aparece na folha');
ok(!/dificuldade|reforço/i.test(await folha.innerText()), 'o aluno não lê "dificuldade" nem "reforço"');
await cartao.scrollIntoViewIfNeeded(); await foto('3-missao-extra');
await cartao.locator('.missao-ir').click(); await page.waitForSelector('.licao');
while (await page.locator('#avancar').count()) await page.click('#avancar');
await foto('4-fim-da-licao');
await page.click('#fazer-extra'); await page.waitForSelector('.card--questao');
ok(await page.textContent('#titulo-pagina') === 'Missão extra' && /de 5/.test(await page.textContent('.questao-meta')), 'o fim da lição leva às 5 questões');
await abrirFolha();
ok(/Falta terminar/.test(await cartao.innerText()), 'saiu no meio: a folha oferece continuar');
await cartao.locator('.missao-ir').click(); await page.waitForSelector('.card--questao');
await P.responderSessao();
await page.waitForSelector('.tela-ceu');
ok(/Missão extra concluída/i.test(await page.locator('#conteudo').innerText()), 'o Resultado diz "Missão extra concluída"');
await P.abrir('#/inicio'); while (await page.locator('.bau-tela').count()) { await page.keyboard.press('Escape'); await page.waitForTimeout(200); }
await page.locator('[data-missoes]').click();
ok(await cartao.count() === 0, 'feita hoje, a missão extra some');

// ---- Brasão
await P.abrir('#/perfil');
await page.click('[data-brasao-grande]');
const noite = page.locator('.janela-noite');
ok(/nível 1/.test(await noite.innerText()) && /XP/.test(await noite.innerText()) && await noite.locator('.brasao').count() === 1, 'tocar no brasão abre ele grande, com o nível e o XP que falta');
await foto('5-brasao-grande');
await noite.locator('[data-f]').click();
ok(await noite.count() === 0, 'Fechar fecha a janela');
ok(!await page.locator('[data-diminuir]').isVisible(), 'fora da montagem não há "Diminuir"');
await page.click('.nivel-perfil__montar summary');
await page.waitForSelector('.nivel-perfil--monta');
const visiveis = () => page.$$eval('#cartao-brasao .pecas', (l) => l.filter((e) => e.offsetParent).map((e) => e.id).join());
ok(await visiveis() === 'pecas-forma', 'a montagem começa na aba Formato, só com as peças dela');
await page.click('[data-aba-brasao=simbolo]');
ok(await visiveis() === 'pecas-simbolo' && await page.locator('[data-aba-brasao=simbolo][aria-selected=true]').count() === 1, 'a aba troca as peças');
await page.evaluate(() => { const p = document.querySelector('.nivel-perfil__montar').getBoundingClientRect(); scrollBy(0, p.top - 200); });
await page.waitForTimeout(200);
const preso = await page.evaluate(() => { const t = document.querySelector('.app-topo').getBoundingClientRect(), b = document.querySelector('.nivel-perfil__palco').getBoundingClientRect(); return b.top - t.bottom; });
ok(preso >= -2 && preso < 24, `rolando as peças, o brasão fica preso logo abaixo do topo (${preso.toFixed(0)} px)`);
await foto('6-montar');
const alto = () => page.locator('.nivel-perfil__palco .brasao').evaluate((e) => e.getBoundingClientRect().height);
const antes = await alto();
await page.click('[data-diminuir]');
ok(await alto() < antes / 2 && await page.textContent('[data-diminuir]') === 'Mostrar', '"Diminuir" encolhe sem sumir');
await foto('7-montar-menor');
await page.click('[data-diminuir]');
ok(await alto() === antes, '"Mostrar" volta ao tamanho');

// ---- Clicáveis com cara de botão
await page.evaluate(() => document.querySelectorAll('details.secao-aberta').forEach((d) => { d.open = true; }));
ok(await clicaveis('.selo-botao') && await clicaveis('.conquista'), 'selos e conquistas têm relevo e seta');
ok(await page.locator('.trofeu-card .ver').count() === 4, 'os 4 troféus têm "Ver"');
for (const id of ['sec-trofeus', 'sec-selos', 'sec-conquistas']) { await page.evaluate((i) => document.getElementById(i).scrollIntoView(), id); await foto(`8-${id}`); }
await P.abrir('#/cartas'); ok(await clicaveis('[data-c]'), 'as cartas têm relevo e seta'); await foto('9-cartas');
await P.abrir('#/album'); ok(await clicaveis('[data-cod]'), 'as figurinhas têm relevo e seta'); await foto('9-album');
await P.abrir('#/jogos'); ok(await page.locator('.lab-card .ver', { hasText: 'Jogar' }).count() === 6, 'os 6 jogos têm "Jogar"'); await foto('9-jogos');
await P.abrir('#/labs'); ok(await page.locator('.ver', { hasText: 'Abrir' }).count() === 12, 'os 12 laboratórios têm "Abrir"');
await page.locator('.labs-grade').scrollIntoViewIfNeeded(); await foto('9-labs');
await P.abrir('#/flashcards');
ok(await page.$$eval('.flashcard__face', (l) => l.every((f) => { const lum = (c) => { const [r, g, b] = c.match(/\d+/g).map((v) => { v /= 255; return v <= 0.03928 ? v / 12.92 : ((v + 0.055) / 1.055) ** 2.4; }); return 0.2126 * r + 0.7152 * g + 0.0722 * b; };
  const [x, y] = [lum(getComputedStyle(f.querySelector('strong')).color), lum(getComputedStyle(f).backgroundColor)].sort((m, n) => n - m); return (x + 0.05) / (y + 0.05) >= 4.5; })), 'flashcard: texto legível na frente e no verso');
await foto('10-flashcard'); await page.click('#fc-virar'); await page.waitForTimeout(700); await foto('10-flashcard-verso');
await P.abrir('#/sobre/privacidade');
ok(/No banco de dados do professor/.test(await page.locator('#conteudo').innerText()), 'Perfil, Privacidade: o mesmo aviso');
await page.setViewportSize({ width: 320, height: 700 });
for (const tela of ['perfil', 'cartas', 'album', 'jogos', 'labs', 'flashcards']) {
  await P.abrir(`#/${tela}`);
  ok(await page.evaluate(() => document.documentElement.scrollWidth <= 320), `${tela}: nada sai para o lado em 320 px`);
}
if (fotos) {
  await page.setViewportSize({ width: 390, height: 800 }); await page.emulateMedia({ colorScheme: 'dark' });
  await P.abrir('#/perfil'); await page.evaluate(() => document.querySelectorAll('details.secao-aberta').forEach((d) => { d.open = true; }));
  for (const id of ['sec-trofeus', 'sec-conquistas']) { await page.evaluate((i) => document.getElementById(i).scrollIntoView(), id); await foto(`escuro-${id}`); }
  await P.abrir('#/jogos'); await foto('escuro-jogos'); await P.abrir('#/flashcards'); await foto('escuro-flashcard');
}
// Lição de habilidade ainda fechada, aberta pelo endereço da missão extra: avisa, em vez de ir para uma prática vazia
const fechada = await page.evaluate(async () => { const m = await import('./js/db/hab-repo.js'); const { habilidades, liberadas } = await m.carregarEstado();
  return (await m.listarLicoesHab()).find((l) => habilidades.some((x) => x.codigo === l.habilidade) && !liberadas.some((x) => x.codigo === l.habilidade)).id; });
await P.gravar('config', [{ key: 'sessao_atual', value: null }]);
await P.abrir(`#/licao/${fechada}/extra`);
while (await page.locator('#avancar').count()) await page.click('#avancar');
await page.click('#fazer-extra'); await page.waitForFunction(() => /ainda não estão abertas/.test(document.body.innerText));
ok(/#\/licao\//.test(page.url()), 'missão extra de habilidade fechada: avisa e continua na lição');
ok(P.erros.length === 0, `sem erros no console (${P.erros.slice(0, 3).join(' | ')})`);
await browser.close();
process.exit(estado.falhas ? 1 : 0);
