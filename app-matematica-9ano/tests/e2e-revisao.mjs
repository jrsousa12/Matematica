// Ponta a ponta da revisão com código: entrada em Praticar, correção em cada questão, resultado por habilidade,
// refazer (sem XP de novo), exportação aceita pelo painel e a mesma revisão em outro celular.
// Uso: servidor na porta 8080 e  node tests/e2e-revisao.mjs
import { readFileSync } from 'node:fs';
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';
import { criarCodigoRevisao, posicoesDe, montarRevisao } from '../js/motor/codigo-revisao.js';
import { validarSnapshot } from '../../painel-professor-9ano/js/import/validator.js';

const { ok, estado } = conferidor();
const ler = (f) => JSON.parse(readFileSync(new URL(`../js/data/2027/${f}`, import.meta.url), 'utf8'));
const indice = ler('indice.json');
const conteudo = { habilidades: indice.habilidades, questoes: indice.bimestres.flatMap((b) => ler(b.arquivo).questoes) };
const posicoes = posicoesDe(conteudo.habilidades, ['9N1.1', '9N1.5']);
const CODIGO = criarCodigoRevisao({ posicoes, quantidade: 5, semente: 7 });
const esperada = montarRevisao(conteudo, CODIGO).itens.map((i) => i.questao_id);
const VAZIO = criarCodigoRevisao({ posicoes: [62], quantidade: 5, semente: 1 }); // habilidade que não existe no conteúdo

const browser = await chromium.launch();
const A = await novaPessoa(browser, '2027-02-15');
const { page } = A;
await A.abrir(); await A.cadastrar('Aluno Revisao');
const texto = () => page.locator('body').innerText();
const digitar = async (P, codigo) => {
  await P.abrir('#/praticar/revisao');
  await P.page.fill('#codigo-revisao', codigo);
  await P.page.click('#form-revisao button');
  await P.page.waitForTimeout(400);
};
// Faz a revisão inteira. acertar(i) diz se a questão i deve estar certa. Devolve os ids na ordem em que apareceram.
async function fazer(P, acertar) {
  const ids = [];
  for (let i = 0; i < 5; i++) {
    await P.page.waitForSelector('[data-formato]');
    const q = await P.marcar(acertar(i));
    ids.push(q.id);
    await P.page.waitForSelector('#proxima');
    ok((await P.page.locator('.feedback').count()) === 1, `revisão corrige na hora (questão ${i + 1})`);
    if (i === 0) ok((await P.page.locator('body').innerText()).includes('Revisão ·'), 'a questão diz que é revisão');
    await P.page.click('#proxima');
    await P.page.waitForTimeout(300);
  }
  await P.page.waitForTimeout(800);
  await P.page.keyboard.press('Escape');
  return ids;
}

await A.abrir('#/praticar');
await page.click('#bloco-revisao');
await page.waitForSelector('#t-revisao');
ok((await page.locator('#titulo-pagina').innerText()) === 'Revisão com código', 'Praticar tem a entrada da revisão');
await page.fill('#codigo-revisao', 'R-2222-2222-222'); await page.click('#form-revisao button');
await page.waitForTimeout(300);
ok((await page.locator('#erro-revisao').innerText()).includes('não reconhecido'), 'código errado é recusado com mensagem');
await digitar(A, VAZIO);
ok((await page.locator('#erro-revisao').innerText()).includes('ainda não tem questões'), 'código sem questão no app avisa para atualizar');

const xpAntes = (await A.ler('progresso', 'aluno')).xp_total;
await digitar(A, CODIGO.toLowerCase());
ok((await page.locator('#titulo-pagina').innerText()) === 'Revisão com código', 'código certo abre a revisão');
await page.waitForSelector('[data-formato]');
await digitar(A, CODIGO); // voltar a digitar o mesmo código continua de onde estava
ok((await page.locator('[data-formato]').count()) === 1, 'o mesmo código retoma a revisão em andamento');
await digitar(A, criarCodigoRevisao({ posicoes, quantidade: 10, semente: 8 }));
ok((await page.locator('#erro-revisao').innerText()).includes('sessão em andamento'), 'outra revisão só depois de terminar a atual');
await A.abrir('#/pratica');
const ids = await fazer(A, (i) => i !== 1);
ok(ids.join() === esperada.join(), 'as questões são as do código, na ordem');
const t = await texto();
ok(t.toLowerCase().includes('revisão feita') && t.includes('4 de 5 acertos'), 'resultado com o placar');
ok(t.includes('O que vale estudar mais') && (await page.locator('.barras-hab li').count()) === 2, 'resultado por habilidade');
ok(t.includes('Refazer só os erros (1)'), 'oferece refazer as erradas');
ok((await A.ler('progresso', 'aluno')).xp_total > xpAntes, 'a primeira vez dá XP');
const sessao = (await A.ler('sessoes')).find((s) => s.tipo === 'revisao');
ok(sessao?.codigo === CODIGO && sessao.total === 5 && sessao.acertos === 4, 'sessão revisao gravada com o código');

const xp = (await A.ler('progresso', 'aluno')).xp_total;
await digitar(A, CODIGO);
await fazer(A, () => true);
ok((await A.ler('progresso', 'aluno')).xp_total === xp, 'refazer a revisão não dá XP de novo');
ok((await page.locator('.indicador--xp').count()) === 0 && (await texto()).includes('5 de 5 acertos'), 'e não mostra XP zerado');

const snap = await page.evaluate(async () => (await import('./js/export/snapshot.js')).gerarSnapshot());
const val = validarSnapshot(JSON.stringify(snap), { turma_codigo: snap.turma_codigo, agora: new Date('2027-02-15T12:00:00') });
ok(val.ok === true && snap.sessoes.some((s) => s.tipo === 'revisao' && s.codigo === CODIGO), `o painel aceita a exportação com revisão ${JSON.stringify(val.erros ?? [])}`);

const B = await novaPessoa(browser, '2027-02-16');
await B.abrir(); await B.cadastrar('Outra Aluna'); await digitar(B, CODIGO);
ok((await fazer(B, () => true)).join() === esperada.join(), 'outro celular recebe as mesmas questões');

ok(A.erros.length + B.erros.length === 0, `sem erros no navegador ${[...A.erros, ...B.erros].join(' | ')}`);
await browser.close();
console.log(estado.falhas ? `${estado.falhas} falha(s)` : 'Revisão: tudo certo');
process.exit(estado.falhas ? 1 : 0);
