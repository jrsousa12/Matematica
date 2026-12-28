// Ponta a ponta das atividades abertas (F10.4), lado do aluno: escrever, guardar sozinho, enviar, receber a correção pela
// nuvem (emulador com as regras de verdade), melhorar a resposta, sem internet e celular sem ligação.
// As atividades são do próprio teste (a lista publicada fica vazia até o professor aprovar).
// Uso: node tests/e2e-abertas.mjs [--fotos]  (sobe tudo sozinho, porta 8126; precisa de Java; fotos em ferramentas/saida/fotos-abertas/)
import { mkdirSync, readFileSync } from 'node:fs';
import { chromium, conferidor, servirTester } from './auxiliar-e2e.mjs';
import { convite, criarCelular, DONO, gravar, noBanco, subirBanco } from './auxiliar-nuvem.mjs';

const { ok, estado } = conferidor();
const FOTOS = process.argv.includes('--fotos') ? new URL('../../ferramentas/saida/fotos-abertas/', import.meta.url).pathname : null;
if (FOTOS) mkdirSync(FOTOS, { recursive: true });
const ID = '9N1.5_a01', B = 'turmas/9A-2027/alunos/7';
const LISTA = JSON.parse(readFileSync(new URL('../../conteudo-2027/rascunho/abertas-piloto.json', import.meta.url)))
  .map(({ id, habilidade, titulo, enunciado }) => ({ id, habilidade, titulo, enunciado }));
const [emu, tester, browser] = await Promise.all([subirBanco(), servirTester(8126), chromium.launch()]);
const c = await criarCelular(browser, tester.url, 'cel', FOTOS);
const { page, ctx, P, rede, rota, foto } = c;
await ctx.route('**/js/data/2027/abertas.json', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(LISTA) }));
const espera = (re) => page.waitForFunction((r) => new RegExp(r).test(document.querySelector('#conteudo')?.innerText), re.source);
const abertas = () => c.banco(async (db, repo) => repo.obterConfig('abertas'));
const corrigir = async (marca, comentario) => gravar(DONO, [`${B}/correcoes/${ID}`, { marca, comentario, resposta_em: (await abertas())[ID].envios.at(-1).enviada_em, corrigida_em: new Date() }]);
const semRolar = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);

try {
  await P.abrir(); await P.cadastrar('Ana Aberta');
  // ---------- Celular sem ligação com o professor
  await rota('habilidade/9N1.5'); await page.waitForSelector('.ab-caminho');
  ok(/Explicar\s+Atividade para escrever/.test(await c.texto('.ab-caminho')), 'a habilidade mostra o caminho "Explicar"'); await foto('1-habilidade');
  await page.click('.ab-caminho'); await espera(/Menos com menos/);
  ok(await page.locator('#ab-enviar').isDisabled() && /0 de 1\.000/.test(await c.texto()), 'vazio: não envia'); await foto('2-escrever');
  await page.setViewportSize({ width: 320, height: 640 }); ok(await semRolar(), 'cabe em 320 px'); await page.setViewportSize({ width: 390, height: 800 });
  await page.locator('#ab-texto').pressSequentially('8  5'); await page.evaluate(() => document.querySelector('#ab-texto').setSelectionRange(2, 2));
  await page.click('[data-sinal="×"]'); ok(await page.inputValue('#ab-texto') === '8 × 5', 'o sinal entra onde o cursor está');
  await page.locator('.ab-teclas').evaluate((d) => d.click()); // toque no vão entre as teclas
  await page.reload(); await espera(/Menos com menos/); ok(await page.inputValue('#ab-texto') === '8 × 5', 'fechou e abriu: o texto continua');
  await rota('habilidade/9N1.5'); await espera(/Continue de onde parou/); ok(true, 'o caminho diz "Continue de onde parou"');
  await page.click('.ab-caminho'); await page.waitForSelector('#ab-texto');
  await page.fill('#ab-texto', 'x'.repeat(1000)); await page.click('[data-sinal="="]'); ok((await page.inputValue('#ab-texto')).length === 1000, 'não passa de 1.000 letras');
  await page.fill('#ab-texto', 'Não. −8 + 5 = −3 <b>oi</b>'); const antes = (await c.resumo()).moedas;
  await page.click('#ab-enviar'); await espera(/Você ganhou 5 moedas por enviar/);
  ok((await c.resumo()).moedas === antes + 5 && new RegExp(`${antes + 5}`).test(await c.texto('#topo-moedas')), '5 moedas, já somadas no topo');
  ok(/próximo arquivo/.test(await c.texto()) && await page.locator('.ab-minha b').count() === 0, 'sem ligação: explica o arquivo; o texto aparece como foi escrito');
  ok(rede.pedidos.length === 0, 'sem código, nada sai do celular'); await foto('3-enviada-sem-ligacao');
  const arquivo = await page.evaluate(async () => (await import('./js/export/snapshot.js')).gerarSnapshot());
  ok(arquivo.abertas.length === 1 && arquivo.abertas[0].atividade === ID, 'a resposta vai no arquivo de exportação');
  await rota('explicar/9N1.5_a99'); await page.waitForFunction(() => location.hash === '#/mapa'); ok(true, 'atividade que não existe volta ao mapa');

  // ---------- Liga o celular: a resposta sobe e a correção desce
  await convite('K7MP-X4TR-9BWE-3HQD', '7'); await rota('ligar'); await c.titulo('Digite o seu código'); await c.digitar('K7MP-X4TR-9BWE-3HQD');
  await page.click('#conteudo .botao:not(.botao--secundario)'); for (let i = 0; i < 60 && !(await c.banco(async (db, repo) => repo.obterConfig('nuvem')))?.ultimo_envio; i++) await page.waitForTimeout(200);
  ok(/9N1\.5_a01/.test((await noBanco(B)).extras.stringValue), 'o texto subiu para a nuvem');
  await rota(`explicar/${ID}`); await espera(/o comentário aparece aqui/); await foto('4-enviada');
  await corrigir('parte', 'Explique por que <i>o sinal</i> muda.'); await c.enviar(); await espera(/Comentário do professor/);
  ok(/Em parte/.test(await c.texto()) && await page.locator('.ab-prof i').count() === 0, 'a correção chega com a tela aberta, como texto'); await foto('5-corrigida');
  ok(/corrigiu a sua atividade/.test(await c.texto('.aviso-toast')), 'um aviso curto conta que chegou');
  const n = rede.corpos.filter((x) => /correcoes/.test(x)).length; await c.enviar();
  ok(rede.corpos.filter((x) => /correcoes/.test(x)).length === n + 1 && await page.locator('.aviso-toast').count() <= 1, 'a mesma correção não avisa de novo');
  await rota('habilidade/9N1.5'); await espera(/Corrigida: em parte/); await page.locator('.ab-caminho').evaluate((e) => e.scrollIntoView({ block: 'center' })); await foto('6-habilidade-corrigida');
  await page.click('.ab-caminho'); await page.click('#ab-melhorar'); await espera(/Melhore a sua resposta/);
  ok(/oi/.test(await page.inputValue('#ab-texto')) && /Explique por que/.test(await c.texto()), 'melhorar: parte do texto enviado, com o comentário à vista'); await foto('7-melhorar');
  // Correção que chega enquanto ele escreve não toma a tela
  await page.fill('#ab-texto', 'Agora sim: −(−5) = +5'); await corrigir('parte', 'Outro comentário'); await c.enviar();
  ok(await page.inputValue('#ab-texto') === 'Agora sim: −(−5) = +5', 'chegou correção no meio da escrita: o texto não se perde');
  // O outro celular enviou antes: o app avisa e o texto não some
  const guardado = await c.banco(async (db, repo) => repo.obterConfig('abertas'));
  await page.evaluate(async (id) => { const repo = await import('./js/db/progress-repo.js'); const t = await repo.obterConfig('abertas'); t[id] = { rascunho: '', envios: [...t[id].envios, { texto: 'do outro', enviada_em: '2099-01-01T00:00:00-03:00' }] }; await repo.definirConfig('abertas', t); }, ID);
  await page.click('#ab-enviar'); await page.waitForFunction(() => /já foi enviada/.test(document.querySelector('.aviso-toast')?.innerText ?? ''));
  ok(await page.inputValue('#ab-texto') === 'Agora sim: −(−5) = +5', 'envio recusado: avisa e mantém o texto no campo');
  await page.evaluate(async (t) => (await import('./js/db/progress-repo.js')).definirConfig('abertas', t), guardado);
  await page.fill('#ab-texto', ''); await page.fill('#ab-texto', 'Agora sim: −(−5) = +5');
  // Sem internet: envia do mesmo jeito e sobe depois
  await page.clock.setFixedTime(new Date(Date.now() + 3600000)); // o relógio do teste fica parado: a segunda resposta é mais tarde
  rede.falha = () => 'cai'; await page.click('#ab-enviar'); await espera(/Enviada/);
  ok((await c.resumo()).moedas === antes + 5, 'o segundo envio não dá moedas'); rede.falha = null; await c.enviar();
  ok(/Agora sim/.test((await noBanco(B)).extras.stringValue), 'voltou a internet: o segundo envio subiu');
  // Banco com as regras antigas (correções recusadas) ou fora do ar: o app segue calado
  rede.falha = (u) => (/alunos\/7:runQuery/.test(u) ? { status: 403, corpo: { error: { status: 'PERMISSION_DENIED' } } } : null);
  ok(await c.enviar() === 'em_dia', 'correções recusadas não atrapalham o envio'); rede.falha = null;
  await corrigir('certo', ''); await c.enviar(); await espera(/Certo/);
  ok(await page.locator('.ab-prof').count() === 0 && await page.locator('#ab-melhorar').count() === 0, 'certo e sem comentário: só o selo'); await foto('8-certo');
  await gravar(DONO, [`${B}/correcoes/9N1.7_a01`, { marca: 'estranha', comentario: 'x', resposta_em: 'x', corrigida_em: new Date() }]);
  await c.enviar(); ok(!(await c.banco(async (db, repo) => repo.obterConfig('abertas_correcoes')))['9N1.7_a01'], 'marca desconhecida é ignorada');
  await page.click('#conteudo a.botao'); await page.waitForFunction(() => location.hash === '#/habilidade/9N1.5');
  await page.click('.ab-caminho'); await espera(/Certo/); await page.click('#topo-voltar'); await page.waitForFunction(() => location.hash === '#/habilidade/9N1.5'); ok(true, 'a seta volta à habilidade');

  // Habilidade fechada: o caminho aparece, mas não abre
  const fechada = LISTA.map((a) => a.habilidade).find((h) => h !== '9N1.5');
  await rota(`habilidade/${fechada}`); await page.waitForSelector('.ab-caminho'); const travado = await page.locator('button.ab-caminho[disabled]').count();
  ok(travado === 1 || await page.locator('a.ab-caminho').count() === 1, 'cada habilidade mostra a sua atividade');
  ok(await page.evaluate(async () => (await import('./js/ui/explicar.js')).htmlCaminhos([{ id: 'x' }], false)).then((h) => /disabled/.test(h) && /Ainda fechado/.test(h)), 'fechada: "Ainda fechado"');
  const graves = P.erros.filter((e) => !/Failed to load resource|ERR_|reading 'update'/.test(e));
  ok(graves.length === 0, `sem erros na página ${graves.join(' | ')}`);
} catch (e) {
  ok(false, `parou: ${e.message.split('\n')[0]} | ${page.url()} | ${(await c.texto().catch(() => '')).slice(0, 300)} | ${P.erros.slice(-3)}`);
  console.log(e.stack.split('\n').find((l) => l.includes('e2e-abertas')));
}
await browser.close(); tester.parar(); emu.desligar();
console.log(estado.falhas ? `${estado.falhas} falha(s)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
