// Ponta a ponta do "Avisar erro nesta questão": só depois de responder, janela com os motivos, uma vez por questão,
// no treino das olimpíadas também, e o aviso no arquivo exportado. Uso: servidor na porta 8080 e  node tests/e2e-aviso-erro.mjs
import { chromium, conferidor, novaPessoa, marcarNaTela } from './auxiliar-e2e.mjs';
import { PROVAS } from '../js/motor/olimpiadas.js';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-02-15', { viewport: { width: 360, height: 740 } });
const { page } = P;
await P.abrir(); await P.cadastrar('Aluno Aviso');

await P.abrir('#/home');
await page.click('[data-acao=missao]');
await page.waitForSelector('#comecar'); await page.click('#comecar');
await page.waitForSelector('[data-formato]');
ok(await page.locator('[data-avisar]').count() === 0, 'antes de responder não há botão de aviso');
await P.responder(true);
const botao = page.locator('[data-avisar]');
await botao.waitFor();
const id = await botao.getAttribute('data-avisar');

await botao.click();
const janela = page.locator('.aviso-janela');
const fechou = () => janela.waitFor({ state: 'detached', timeout: 5000 }).then(() => true, () => false); // fechar é em dois passos
await janela.waitFor();
ok(await janela.locator('[data-motivo]').count() === 4, 'a janela mostra os 4 motivos');
ok(await janela.locator('[data-enviar]').isDisabled(), 'sem motivo não envia');
await janela.locator('h2').click(); // toque fora dos botões não faz nada
await janela.locator('[data-cancelar]').click();
ok(await fechou() && !(await botao.isDisabled()), 'cancelar fecha sem avisar');

await botao.click();
await janela.waitFor();
await page.keyboard.press('Escape');
ok(await fechou(), 'Esc fecha a janela');
await botao.click();
await janela.locator('[data-motivo=escrita]').click();
await janela.locator('[data-motivo=figura]').click();
ok(await janela.locator('[aria-pressed=true]').count() === 1, 'um motivo por vez');
await janela.locator('[data-enviar]').click();
await page.waitForSelector('.aviso-erro--enviado');
ok(await fechou() && await botao.isDisabled() && (await botao.textContent()).includes('Aviso enviado'), 'enviado: o botão avisa e não repete');
const guardado = (await P.ler('config', 'avisos')).value;
ok(guardado.length === 1 && guardado[0].questao_id === id && guardado[0].motivo === 'figura', 'o aviso ficou no celular');
const arquivo = await page.evaluate(async () => (await import('/js/export/snapshot.js')).gerarSnapshot());
ok(arquivo.avisos?.[0]?.questao_id === id, 'o aviso vai no arquivo exportado');

// já avisada (a mesma questão aparecendo de novo): o toque só mostra que o aviso foi enviado
await page.evaluate((q) => { const b = document.createElement('button'); b.id = 'de-novo'; b.dataset.avisar = q; b.innerHTML = '<span>Avisar</span>'; document.getElementById('conteudo').appendChild(b); }, id);
await page.click('#de-novo');
await page.waitForSelector('#de-novo.aviso-erro--enviado');
ok(await janela.count() === 0, 'questão já avisada não abre a janela de novo');

// treino das olimpíadas, e a janela fecha quando a tela muda
await P.abrir(`#/fazer-olimpiada/olitef/${PROVAS.olitef.temas[0].id}`);
await page.waitForSelector('[data-formato]');
const alternativa = page.locator('.alternativa').first();
await alternativa.click();
const confirmar = page.locator('#conferir');
if (await confirmar.count()) await confirmar.click();
await page.waitForSelector('.feedback [data-avisar]');
ok((await page.getAttribute('.feedback [data-avisar]', 'data-avisar')).startsWith('olitef_'), 'o treino das olimpíadas também tem o botão');
await page.click('.feedback [data-avisar]');
await janela.waitFor();
await P.abrir('#/home');
await page.waitForTimeout(300);
ok(await janela.count() === 0, 'mudar de tela fecha a janela');

ok(P.erros.length === 0, 'sem erros no console: ' + P.erros.join(' | '));
await browser.close();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
