// Velocidade da Início (P3c) num celular simples: processador 6 vezes mais lento (CDP) e tela de 360 px.
// Confere: a Início aparece em até 4 s, a Início rola sem quadro travado (> 120 ms) e a página não estoura.
// RODA SOZINHO na bateria (ferramentas/cobertura/medicao.mjs): com 3 testes juntos, o tempo medido é o do computador.
// Uso: servidor na porta 8080 e  node tests/e2e-inicio-velocidade.mjs
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-03-01', { viewport: { width: 360, height: 640 } });
const { page } = P;
await P.abrir(); await P.cadastrar('Aluno Velocidade');

const cdp = await page.context().newCDPSession(page);
await cdp.send('Emulation.setCPUThrottlingRate', { rate: 6 });

// Tempo para a Início ficar pronta (trilha e stories) com o processador lento.
await P.abrir('#/mapa');
const t0 = Date.now();
await page.evaluate(() => { location.hash = '#/home'; });
await page.waitForSelector('.no--agora');
const levou = Date.now() - t0;
ok(levou < 4000, `Início pronta em ${levou} ms com o processador 6x mais lento (limite 4000)`);
ok(await page.locator('.trilha-bim .no').count() >= 8 && await page.locator('.no__balao').count() === 1, 'Início completa: trilha com a bolinha de agora e o balão');

// Rolar a página de ponta a ponta medindo o maior quadro.
const maior = await page.evaluate(() => new Promise((resolve) => {
  let ultimo = performance.now(), pior = 0, passo = 0;
  const alvo = document.documentElement.scrollHeight - innerHeight;
  const quadro = (agora) => {
    pior = Math.max(pior, agora - ultimo); ultimo = agora;
    scrollTo(0, Math.min(alvo, scrollY + alvo / 20)); passo += 1;
    if (passo < 30) requestAnimationFrame(quadro); else resolve(Math.round(pior));
  };
  requestAnimationFrame(quadro);
}));
ok(maior < 120, `rolagem da Início sem travar: maior quadro ${maior} ms (limite 120)`);
ok(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), 'a página não ganha rolagem lateral');
ok(P.erros.length === 0, `sem erros no console (${P.erros.slice(0, 2).join(' | ')})`);

await browser.close();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
