// Ponta a ponta do modo leve (repaginação P1d): celular lento corta as animações pesadas sozinho.
// Casos: celular bom (nada muda), aparelho que se declara fraco (2 núcleos), quadros lentos medidos,
// app escondido no meio da medição (não guarda) e o cartão de Configurações (animações completas e automático).
// Uso: servidor na porta 8080 e  node tests/e2e-modo-leve.mjs
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const leve = (page) => page.evaluate(() => document.documentElement.dataset.leve || null);
const medido = (page) => page.evaluate(() => localStorage.getItem('mat9_lento_medido'));
const esperarMedida = (page, valor) => page.waitForFunction((v) => localStorage.getItem('mat9_lento_medido') === v, valor, { timeout: 15000 });
// Elemento de prova com animação e com transição: o modo leve tira a primeira e mantém a segunda.
const estilos = (page) => page.evaluate(() => {
  const d = document.createElement('div');
  d.style.animation = 'treme 1s infinite'; d.style.transition = 'transform 0.2s';
  document.body.appendChild(d);
  const s = getComputedStyle(d), r = { animacao: s.animationName, transicao: s.transitionDuration };
  d.remove(); return r;
});

// 1. Celular bom: mede, guarda "não" e nada muda; Configurações sem o cartão.
{
  const P = await novaPessoa(browser, '2027-02-15', { viewport: { width: 360, height: 740 }, modoLeve: true });
  await P.abrir(); await P.cadastrar('Aluno Rápido');
  await esperarMedida(P.page, 'nao');
  ok(await leve(P.page) === null, 'celular bom: sem modo leve depois da medição');
  ok((await estilos(P.page)).animacao === 'treme', 'celular bom: animações inteiras');
  await P.abrir('#/configuracoes');
  ok(await P.page.locator('#cartao-modo-leve').count() === 0, 'celular bom: Configurações sem o cartão "Modo leve"');
  ok(P.erros.length === 0, 'celular bom: sem erros no console: ' + P.erros.join(' | '));
  await P.ctx.close();
}

// 2. Aparelho que se declara fraco (2 núcleos): modo leve logo ao abrir; cartão troca para as animações completas e volta.
{
  const P = await novaPessoa(browser, '2027-02-15', { viewport: { width: 360, height: 740 }, modoLeve: true });
  await P.ctx.addInitScript(() => Object.defineProperty(Navigator.prototype, 'hardwareConcurrency', { get: () => 2 }));
  await P.abrir(); await P.cadastrar('Aluno Fraco');
  ok(await leve(P.page) === 'on', '2 núcleos: modo leve ligado ao abrir');
  const e = await estilos(P.page);
  ok(e.animacao === 'none' && e.transicao === '0.2s', `modo leve: corta a animação e mantém a transição curta (${e.animacao}, ${e.transicao})`);
  await P.abrir('#/configuracoes');
  ok(/parece lento/.test(await P.page.textContent('#modo-leve-texto')), 'Configurações: "Modo leve ligado: seu celular parece lento"');
  await P.page.click('#modo-leve-trocar');
  ok(await leve(P.page) === null && await P.page.evaluate(() => localStorage.getItem('mat9_modo_leve')) === 'completo',
    '"Usar animações completas": tira o modo leve e guarda a escolha');
  ok(/Voltar ao automático/.test(await P.page.textContent('#modo-leve-trocar')), 'o cartão passa a oferecer "Voltar ao automático"');
  await P.abrir('#/configuracoes');
  await P.page.waitForTimeout(4000);
  ok(await leve(P.page) === null && await medido(P.page) === null, 'animações completas: ao reabrir, sem modo leve e sem medir');
  await P.page.click('#modo-leve-trocar');
  ok(await leve(P.page) === 'on' && /parece lento/.test(await P.page.textContent('#modo-leve-texto')), '"Voltar ao automático": modo leve de novo');
  ok(P.erros.length === 0, '2 núcleos: sem erros no console: ' + P.erros.join(' | '));
  await P.ctx.close();
}

// 3. Quadros lentos (100 ms cada, simulados) e app escondido no meio da medição.
{
  const P = await novaPessoa(browser, '2027-02-15', { viewport: { width: 360, height: 740 }, modoLeve: true });
  await P.ctx.addInitScript(() => {
    if (localStorage.getItem('teste_quadros_lentos')) {
      let t = 0;
      window.requestAnimationFrame = (cb) => setTimeout(() => cb(t += 100), 5);
    }
    if (localStorage.getItem('teste_escondido')) Object.defineProperty(Document.prototype, 'hidden', { get: () => true });
  });
  await P.abrir(); await P.cadastrar('Aluno Lento');
  await esperarMedida(P.page, 'nao');
  await P.page.evaluate(() => { localStorage.removeItem('mat9_lento_medido'); localStorage.setItem('teste_escondido', '1'); });
  await P.abrir(); await P.page.waitForTimeout(3000);
  ok(await medido(P.page) === null && await leve(P.page) === null, 'app escondido durante a medição: não guarda nada');
  await P.page.evaluate(() => { localStorage.removeItem('teste_escondido'); localStorage.setItem('teste_quadros_lentos', '1'); });
  await P.abrir();
  await esperarMedida(P.page, 'sim');
  ok(await leve(P.page) === 'on', 'quadros lentos medidos: modo leve ligado na hora');
  await P.page.evaluate(() => localStorage.removeItem('teste_quadros_lentos'));
  await P.abrir();
  ok(await leve(P.page) === 'on', 'próxima abertura: modo leve já vale antes de medir (medida guardada)');
  await esperarMedida(P.page, 'nao');
  ok(await leve(P.page) === null, 'nova medição com o celular folgado: modo leve sai');
  ok(P.erros.length === 0, 'quadros lentos: sem erros no console: ' + P.erros.join(' | '));
  await P.ctx.close();
}

await browser.close();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
