// Ponta a ponta da trilha adaptada: código T- em Configurações, missão de 5 questões e exportação.
// Uso: servidor na porta 8080 e  node tests/e2e-trilha-adaptada.mjs [--fotos]
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';
import { criarCodigoTrilha } from '../js/motor/trilha-adaptada.js';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-07-09', { viewport: { width: 390, height: 800 } });
const { page } = P;
await P.abrir(); await P.cadastrar('Aluno Trilha');
const usar = async (codigo) => {
  await P.abrir('#/configuracoes');
  await page.fill('#codigo-professor', codigo);
  await page.click('#form-codigo-professor button');
  await page.waitForFunction(() => document.querySelector('#aviso-codigo-professor').textContent);
  return page.textContent('#aviso-codigo-professor');
};
const inicio = async () => { await P.abrir('#/home'); await page.waitForSelector('.trilha-topo'); return page.textContent('body'); };

ok((await usar('T-2222')).includes('não confere'), 'código errado é recusado');
ok(await usar(criarCodigoTrilha(true, 77).toLowerCase()) === 'Código aplicado.', 'código certo: só "Código aplicado."');
ok(await page.inputValue('#codigo-professor') === '', 'o campo fica vazio depois de aplicar');
if (process.argv.includes('--fotos')) await page.locator('#form-codigo-professor').screenshot({ path: '../ferramentas/saida/codigo-professor.png' });
ok(!/adaptad/i.test(await page.textContent('body')), 'Configurações não mostra rótulo');
const casa = await inicio();
ok(!/adaptad/i.test(casa), 'a Início não mostra rótulo');

await page.click('[data-acao="missao"]');
await page.waitForSelector('.antes');
ok((await page.textContent('.antes')).includes('5 questões, cerca de 6 minutos'), 'o plano de hoje diz 5 questões');
const sessao = (await P.ler('config', 'sessao_atual')).value;
ok(sessao.plano.length === 5 && sessao.plano.every((i) => i.nivel < 3), 'a missão tem 5 questões e nenhuma difícil');
ok(sessao.plano.filter((i) => i.nivel === 1).length === 4, '4 fáceis');
for (let i = 0; i < 5; i++) {
  await page.waitForSelector('[data-formato]');
  await P.responder(true);
  await page.click('#proxima');
}
await page.waitForSelector('.indicador--xp');
ok((await P.ler('config', 'ultimo_resultado')).value.streak === 1, 'a missão menor vale um dia de sequência');
ok(await page.locator('.selo-novo').count() === 1, 'a missão menor perfeita também dá o selo');
const prefs = await page.evaluate(async () => (await (await import('./js/export/snapshot.js')).gerarSnapshot()).preferencias);
ok(prefs.trilha_adaptada === true, 'a exportação avisa o painel');

ok(await usar(criarCodigoTrilha(false, 78)) === 'Código aplicado.', 'o código de desligar também é aceito');
ok((await P.ler('config', 'preferencias')).value.trilha_adaptada === false, 'e a missão volta ao tamanho normal');
ok(P.erros.length === 0, 'sem erros no console: ' + P.erros.join(' | '));

await browser.close();
console.log(estado.falhas ? `${estado.falhas} falha(s)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
