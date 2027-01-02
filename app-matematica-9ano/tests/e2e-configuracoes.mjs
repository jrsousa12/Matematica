// Ponta a ponta da tela Configurações (V6.2b): engrenagem no Perfil, som, animações, alto contraste e letra guardados.
// Uso: servidor na porta 8080 e  node tests/e2e-configuracoes.mjs
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-02-15', { viewport: { width: 360, height: 740 },
  permissions: ['clipboard-read', 'clipboard-write', 'notifications'] });
const { page } = P;
await P.abrir(); await P.cadastrar('Aluno Config');
await P.abrir('#/perfil');

const marca = (nome) => page.evaluate((n) => document.documentElement.dataset[n] || null, nome);
// Chave liga e desliga: 'sim' = ligada; devolve 'true' quando está no valor perguntado.
const pressionado = async (pref, valor) => String((await page.getAttribute(`[data-pref="${pref}"]`, 'aria-checked') === 'true') === (valor === 'sim'));
const pref = (nome) => page.evaluate((n) => localStorage.getItem('mat9_' + n), nome);

ok(await page.locator('[data-letra][aria-pressed]').count() === 0, 'o Perfil não tem mais o cartão da letra');
await page.click('a[aria-label="Configurações"]');
await page.waitForSelector('[data-pref="som"]');
ok(page.url().endsWith('#/configuracoes'), 'a engrenagem abre #/configuracoes');
const fundo = () => page.$eval('[data-pref="som"] i', (b) => getComputedStyle(b).backgroundColor);
const corLigada = await fundo(); await page.click('[data-pref="som"]');
ok(await fundo() !== corLigada && await pressionado('som', 'nao') === 'true', 'a chave muda de cor ao desligar');
await page.click('[data-pref="som"]');
ok(await page.locator('.grupo-ajustes').count() === 5 && await page.locator('.grupo-ajustes .cartao-topo svg').count() === 5, '5 grupos, cada um com o seu desenho');
ok(await page.locator('.barra-inferior a[aria-current="page"][data-aba="perfil"]').count() === 1, 'a aba Perfil continua marcada');
ok(await pressionado('som', 'sim') === 'true', 'som começa ligado');
ok(await pressionado('animacoes', 'sim') === 'true', 'animações começam ligadas');
ok(await pressionado('contraste', 'nao') === 'true', 'alto contraste começa desligado');
ok(await page.getByText("Visual do app").count() === 0, 'no app principal não há "Visual do app" (só a Constelação, P1e)');

await page.click('[data-pref="animacoes"]');
ok(await marca('animacoes') === 'off', 'animações desligadas: marca na página');
const trans = await page.evaluate(() => getComputedStyle(document.querySelector('.botao')).transitionDuration);
ok(trans === '0s', 'animações desligadas: transições a 0 s');
await page.click('[data-pref="contraste"]');
ok(await marca('contraste') === 'alto', 'alto contraste: marca na página');
await page.click('[data-pref="som"]');
ok(await pressionado('som', 'nao') === 'true' && await pref('som') === 'nao', 'som desligado e guardado');
ok(await pressionado('vibracao', 'sim') === 'true', 'vibração vem ligada');
await page.click('[data-pref="vibracao"]');
ok(await pref('vibracao') === 'nao', 'vibração desligada e guardada');
await page.click('[data-letra="grande"]');

// Notificação de versão nova: vem desligada; ligar (o celular permite) guarda para o app e para o service worker.
const avisoSW = () => page.evaluate(async () => (await (await caches.open('mat9-avisos')).match('notificar'))?.text() ?? null);
ok(await pressionado('notificacao', 'nao') === 'true', 'notificação de versão nova começa desligada');
await page.click('[data-pref="notificacao"]');
await page.waitForSelector('[data-pref="notificacao"][aria-checked="true"]');
ok(await pressionado('notificacao', 'sim') === 'true' && await avisoSW() === 'sim', 'notificação ligada e guardada (app e service worker)');
await page.click('[data-pref="notificacao"]');
await page.waitForSelector('[data-pref="notificacao"][aria-checked="false"]');
ok(await pressionado('notificacao', 'nao') === 'true' && await avisoSW() === 'nao', 'notificação desligada de novo');
await page.click('[data-pref="notificacao"]');
await page.waitForFunction(() => localStorage.getItem('mat9_notificacao') === 'sim');

await P.abrir('#/configuracoes');
ok(await marca('animacoes') === 'off' && await marca('contraste') === 'alto', 'depois de reabrir o app, as marcas continuam');
ok(await pressionado('som', 'nao') === 'true', 'depois de reabrir, o som continua desligado');
ok(await pressionado('notificacao', 'sim') === 'true', 'depois de reabrir, a notificação continua ligada');
ok(await page.evaluate(() => document.documentElement.dataset.letra) === 'grande', 'a letra grande continua');
ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'sem rolagem para o lado');

// Repaginação P1c: dois céus. "Céu escuro" é o padrão; "Dia e noite" clareia das 6h às 18h (o teste roda às 10h).
const ceu = () => page.evaluate(() => ({ marca: document.documentElement.dataset.ceu || null,
  fundo: getComputedStyle(document.body).backgroundColor, barra: document.querySelector('meta[name="theme-color"]').content }));
ok(await page.getAttribute('button[data-ceu="escuro"]', 'aria-pressed') === 'true' && (await ceu()).marca === null, 'céu: começa no céu escuro');
await page.click('button[data-ceu="dia-noite"]');
const dia = await ceu();
ok(dia.marca === 'dia' && dia.fundo === 'rgb(143, 211, 255)' && dia.barra === '#8fd3ff', `céu: "Dia e noite" às 10h fica claro (${dia.fundo})`);
ok(await pref('ceu') === 'dia-noite' && /6h às 18h/.test(await page.textContent('#ceu-explica')), 'céu: escolha guardada e explicada');
await P.abrir('#/perfil');
ok((await ceu()).marca === 'dia' && await page.evaluate(() => getComputedStyle(document.querySelector('#conteudo')).color) === 'rgb(10, 14, 51)', 'céu: depois de reabrir, céu claro e texto escuro no Perfil');
if (process.argv.includes('--fotos')) {
  for (const rota of ['', '#/mapa', '#/perfil']) {
    await P.abrir(rota || '#/'); await page.waitForTimeout(300);
    await page.screenshot({ path: `../ferramentas/saida/fotos-ceu/dia-${rota.slice(2) || 'inicio'}.png`, fullPage: true });
  }
}
await page.clock.setFixedTime(new Date('2027-02-15T19:00:00-03:00'));
await page.evaluate(() => document.dispatchEvent(new Event('visibilitychange')));
ok((await ceu()).marca === null && (await ceu()).barra === '#0b1240', 'céu: às 19h, ao voltar ao app, o céu fica estrelado');
await page.clock.setFixedTime(new Date('2027-02-15T10:00:00-03:00'));
await P.abrir('#/configuracoes');
await page.click('button[data-ceu="escuro"]');
ok((await ceu()).marca === null && await pref('ceu') === 'escuro', 'céu: voltar ao céu escuro');

// F1.4 Zerar progresso: aviso, palavra ZERAR, apaga o progresso e mantém os ajustes do aparelho.
await P.abrir('#/configuracoes');
await page.click('[data-acao="zerar"]');
await page.waitForSelector('#palavra-zerar');
ok(await page.locator('.modal a[href="#/perfil/exportar"]').count() === 1, 'zerar: o aviso oferece "Exportar agora"');
ok(await page.locator('[data-acao="confirmar"]').isDisabled(), 'zerar: "Apagar tudo" começa travado');
await page.fill('#palavra-zerar', 'ZERA');
ok(await page.locator('[data-acao="confirmar"]').isDisabled(), 'zerar: palavra errada mantém travado');
await page.click('[data-acao="fechar"]');
ok(await page.locator('#palavra-zerar').count() === 0 && await P.ler('perfil', 'aluno') !== undefined, 'zerar: cancelar não apaga nada');
await page.click('[data-acao="zerar"]');
await page.fill('#palavra-zerar', 'zerar');
ok(await page.locator('[data-acao="confirmar"]').isEnabled(), 'zerar: digitando zerar libera o botão');
await page.click('[data-acao="confirmar"]');
await page.waitForSelector('#nome, #continuar');
ok(await P.ler('perfil', 'aluno') === undefined && await P.ler('progresso', 'aluno') === undefined, 'zerar: perfil e progresso apagados');
ok(await page.evaluate(() => document.documentElement.dataset.letra) === 'grande', 'zerar: a letra do aparelho continua');
await P.cadastrar('Aluno Novo');
ok(await page.locator('.barra-inferior').count() === 1, 'zerar: dá para se cadastrar de novo e entrar no app');
await P.abrir('#/configuracoes');

// F2.2 espaçamento amplo e F1.5/F1.6 telas Sobre o app.
await P.abrir('#/configuracoes');
const espaco = () => page.evaluate(() => getComputedStyle(document.body).letterSpacing + '|' + getComputedStyle(document.body).lineHeight);
const antes = await espaco();
ok(await pressionado('espacamento', 'nao') === 'true', 'espaçamento amplo começa desligado');
await page.click('[data-pref="espacamento"]');
ok(await marca('espacamento') === 'amplo' && await espaco() !== antes, 'espaçamento amplo muda o espaço das letras e das linhas');
await page.click('[data-pref="espacamento"]');
ok(await marca('espacamento') === null && await espaco() === antes, 'espaçamento amplo desligado volta ao normal');
await page.click('#topo-voltar');
await page.click('a[href="#/sobre/privacidade"]');
await page.waitForSelector('h1:has-text("Privacidade e responsáveis")');
ok(await page.getByText('não coleta e-mail, telefone, fotos ou localização').count() === 1, 'privacidade: texto do termo aparece');
await page.click('#topo-voltar');
await page.click('a[href="#/sobre/fontes"]');
await page.waitForSelector('h1:has-text("Fontes de referência")');
ok(await page.getByText('Matriz de Referência do SAEB').count() === 1, 'fontes: lista aparece');
ok(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), 'sobre: sem rolagem para o lado');
await P.abrir('#/configuracoes');

await page.click('[data-pref="contraste"]');
await page.click('[data-pref="animacoes"]');
ok(await marca('contraste') === null && await marca('animacoes') === null, 'ligar de novo tira as marcas');
// P4c: aparência do astronauta (pele e cabelo) em Configurações, guardada no aparelho.
await P.abrir('#/configuracoes'); await page.waitForSelector('#titulo-aparencia');
await page.waitForSelector('[data-apar-previa] .mascote');
const corAstro = (cls) => page.$eval(`[data-apar-previa] .mascote .${cls}`, (e) => getComputedStyle(e).fill);
ok(await corAstro('pele') === 'rgb(168, 104, 63)', 'aparência: o cartão mostra o astronauta com a pele de hoje');
await page.click('[data-apar=pele][aria-label="Pele muito clara"]'); await page.click('[data-apar=cabelo][aria-label="Cabelo loiro"]');
ok(await corAstro('pele') === 'rgb(243, 210, 179)' && await corAstro('cabelo') === 'rgb(217, 164, 65)', 'aparência: tocar na cor repinta o astronauta');
await P.abrir('#/configuracoes'); await page.waitForSelector('[data-apar-previa] .mascote');
ok(await page.getAttribute('[data-apar=pele][aria-label="Pele muito clara"]', 'aria-pressed') === 'true' && await corAstro('cabelo') === 'rgb(217, 164, 65)', 'aparência: a escolha continua depois de reabrir');
await P.abrir('#/home'); await page.waitForSelector('.trilha-mascote .mascote');
ok(await page.$eval('.trilha-mascote .mascote .pele', (e) => getComputedStyle(e).fill) === 'rgb(243, 210, 179)', 'aparência: o astronauta da Início usa a escolha');
await P.abrir('#/configuracoes'); await page.waitForSelector('#titulo-aparencia');
await page.click('#topo-voltar');
await page.waitForSelector('#exportar');
ok(page.url().endsWith('#/perfil'), 'a seta de voltar leva ao Perfil');
ok(P.erros.length === 0, 'sem erros no console: ' + P.erros.join(' | '));

await P.ctx.close(); await browser.close();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
