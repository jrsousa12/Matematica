// Ponta a ponta do celular compartilhado (parte C1, ainda sem tela): cada aluno do aparelho abre o seu próprio banco e os
// seus ajustes; o aluno 1 continua no banco de sempre. Aqui a troca é feita direto no aparelho; a tela vem na parte C2.
// Uso: servidor na porta 8080 e  node tests/e2e-celular-compartilhado.mjs
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-02-15');
const { page } = P;

const perfilDe = (banco) => page.evaluate((b) => new Promise((res) => {
  const q = indexedDB.open(b);
  q.onsuccess = () => { const g = q.result.transaction('perfil').objectStore('perfil').get('aluno'); g.onsuccess = () => { q.result.close(); res(g.result); }; };
}), banco);
const trocarPara = async (n) => {
  await page.evaluate((v) => localStorage.setItem('mat9_aluno_ativo', String(v)), n);
  await P.abrir();
};
const escuroLigado = () => page.evaluate(() => document.querySelector('link[data-escuro]').media);

await P.abrir();
await P.cadastrar('Ana Primeira');
await page.evaluate(() => localStorage.setItem('mat9_tema', 'escuro'));
const ana = await perfilDe('app_matematica_9ano');
ok(ana?.nome === 'Ana Primeira', 'aluno 1 no banco de sempre');

await trocarPara(2);
await page.waitForSelector('#continuar:visible, #nome:visible');
ok(true, 'aluno 2 começa pelo cadastro (não vê o aluno 1)');
ok(await escuroLigado() !== 'all', 'aluno 2 não herda o tema escuro do aluno 1');
await P.cadastrar('Bia Segunda');
const bia = await perfilDe('app_matematica_9ano_a2');
ok(bia?.nome === 'Bia Segunda' && bia.ra !== ana.ra, 'aluno 2 em banco próprio, com outro código');
ok((await perfilDe('app_matematica_9ano')).nome === 'Ana Primeira', 'cadastro do aluno 2 não mexe no aluno 1');
await page.evaluate(() => localStorage.setItem('mat9_tema_a2', 'claro'));
await P.abrir();
ok(await escuroLigado() === 'not all', 'tema do aluno 2 vale ao abrir');

await trocarPara(1);
await page.waitForSelector('.trilha-topo');
ok(await page.locator('#nome').count() === 0 && await escuroLigado() === 'all', 'voltar ao aluno 1: cadastrado e com o tema dele');
ok(P.erros.length === 0, 'sem erros no console: ' + P.erros.join(' | '));

await P.ctx.close(); await browser.close();
console.log(estado.falhas ? `${estado.falhas} FALHA(S)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
