// Troca de tela rápida: a tela que termina de carregar depois que o aluno já abriu outra não pode escrever por cima,
// mudar o topo nem puxar o aluno para outro lugar. O atraso é forçado segurando uma parte do banco.
// Uso: servidor na porta 8080 e  node tests/e2e-troca-de-tela.mjs
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-02-15');
const { page } = P;

// Uma gravação aberta na loja "config" faz as próximas leituras dela esperarem até window.soltar().
const segurar = () => page.evaluate(() => new Promise((pronto) => {
  const q = indexedDB.open('app_matematica_9ano');
  q.onsuccess = () => {
    const t = q.result.transaction('config', 'readwrite');
    let preso = true;
    const girar = () => { t.objectStore('config').get('x').onsuccess = () => { pronto(); if (preso) girar(); }; };
    window.soltar = () => { preso = false; return new Promise((r) => { t.oncomplete = () => { q.result.close(); r(); }; }); };
    girar();
  };
}));
const rota = (h) => page.evaluate((x) => { location.hash = `#/${x}`; }, h);
const soltar = async () => { await page.evaluate(() => window.soltar()); await page.waitForTimeout(800); }; // tempo de a tela velha terminar
const naSobre = async () => (await page.locator('#titulo-pagina').innerText()) === 'Sobre o app'
  && page.url().endsWith('#/sobre') && (await page.locator('#conteudo .inicio-trilha, #conteudo #cartao-alunos').count()) === 0
  && (await page.locator('#conteudo').innerText()).length > 40 && (await page.locator('#topo-extra').innerText()) === '';

await P.abrir(); await P.cadastrar('Lys Teste');

// Cada origem fica presa; o aluno vai para "Sobre o app"; a origem termina depois.
for (const origem of ['perfil', 'home', 'pratica/missao']) {
  await rota('glossario'); await page.waitForSelector('#conteudo h1');
  await segurar();
  await rota(origem); await page.waitForSelector('#conteudo .estado--carregando');
  await rota('sobre'); await page.waitForFunction(() => document.querySelector('#conteudo h1') && !document.querySelector('#conteudo .estado--carregando'));
  ok(await naSobre(), `de ${origem}: "Sobre o app" abre`);
  await soltar();
  ok(await naSobre(), `de ${origem}: a tela atrasada não toma o lugar de "Sobre o app"`);
}

// Sem pressa, tudo continua como antes.
await rota('perfil'); await page.waitForSelector('#cartao-alunos');
await rota('home'); await page.waitForSelector('.trilha-topo');
ok((await page.locator('#topo-extra').innerText()).startsWith('Nível') && (await page.locator('main#conteudo').count()) === 1,
  'a Início volta normal, com uma só área de conteúdo');

ok(P.erros.length === 0, 'sem erros no console: ' + P.erros.join(' | '));
await P.ctx.close(); await browser.close();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
