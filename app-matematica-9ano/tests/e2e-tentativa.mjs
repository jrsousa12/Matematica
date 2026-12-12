// Ponta a ponta da nova tentativa depois do erro (F3.4): no treino, pista sem revelar a certa, 2ª chance que não grava,
// "Ver a resposta"; na missão não aparece. Uso: servidor na porta 8080 e  node tests/e2e-tentativa.mjs
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-02-15', { viewport: { width: 360, height: 740 } });
const { page } = P;
await P.abrir(); await P.cadastrar('Aluno Tentativa');

await P.abrir('#/home');
await page.click('[data-acao=missao]');
await page.waitForSelector('#comecar'); await page.click('#comecar');
await page.waitForSelector('[data-formato]');
// na missão errar mostra a resposta direto (sem nova tentativa); erra só 3 questões de múltipla escolha ou numéricas
const errados = [];
for (let i = 0; i < 30 && await page.locator('[data-formato]').count(); i++) {
  const sess = (await P.ler('config', 'sessao_atual')).value;
  const q = await P.ler('questoes_hab', sess.corrente.questao_id);
  const errar = errados.length < 3 && q.tipo !== 'verdadeiro_falso';
  if (errar) errados.push(q.id);
  await P.responder(!errar);
  if (errar) ok(await page.locator('#tentar-de-novo').count() === 0, 'missão: sem nova tentativa');
  await page.click('#proxima');
  await page.waitForTimeout(150);
}
await page.waitForTimeout(500);

await P.abrir('#/caderno');
await page.waitForSelector('#treinar-erros'); await page.click('#treinar-erros');
await page.waitForSelector('[data-formato]');
const sess = (await P.ler('config', 'sessao_atual')).value;
const q = await P.ler('questoes_hab', sess.corrente.questao_id);
const antes = (await P.ler('respostas')).length;
const errar = async () => {
  if (q.tipo === 'numerica') { await page.fill('#digitado', '99999'); await page.click('#conferir'); }
  else await page.click(`.alternativa[data-valor="${'ABCD'.replace(q.correta, '')[0]}"]`);
};
await errar();
await page.waitForSelector('#tentar-de-novo');
ok(await page.locator('.alternativa--correta').count() === 0, 'a pista não revela a alternativa certa');
ok(await page.locator('#proxima').count() === 0, 'ainda não mostra "Entendi"');
ok((await P.ler('respostas')).length === antes + 1, 'a 1ª resposta foi gravada');

await page.click('#tentar-de-novo');
await page.waitForSelector('[data-formato]:not([disabled])');
if (q.tipo === 'numerica') { await page.fill('#digitado', q.resposta); await page.click('#conferir'); }
else await page.click(`.alternativa[data-valor="${q.correta}"]`);
await page.waitForSelector('#proxima');
ok((await page.textContent('.feedback__texto')).includes('2ª tentativa'), 'acertou na 2ª tentativa');
ok((await P.ler('respostas')).length === antes + 1, 'a 2ª tentativa não grava resposta');
const gravada = (await P.ler('respostas')).find((r) => r.sessao_id === sess.id); // por sessão (a ordem do banco é por ID aleatório)
ok(gravada.correta === false, 'a resposta registrada continua sendo o erro da 1ª');

await page.click('#proxima');
await page.waitForSelector('[data-formato]');
const q2 = await P.ler('questoes_hab', (await P.ler('config', 'sessao_atual')).value.corrente.questao_id);
if (q2.tipo !== 'verdadeiro_falso') {
  if (q2.tipo === 'numerica') { await page.fill('#digitado', '99999'); await page.click('#conferir'); }
  else await page.click(`.alternativa[data-valor="${'ABCD'.replace(q2.correta, '')[0]}"]`);
  await page.waitForSelector('#ver-resposta'); await page.click('#ver-resposta');
  await page.waitForSelector('#proxima');
  ok((await page.textContent('.feedback__texto')).includes('resposta certa'), '"Ver a resposta" mostra a certa');
}
ok(P.erros.length === 0, 'sem erros no console: ' + P.erros.join(' | '));

await P.ctx.close(); await browser.close();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
