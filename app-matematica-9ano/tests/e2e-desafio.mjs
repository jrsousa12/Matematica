// Ponta a ponta do desafio do bimestre no app (P6d): código D- no campo do simulado, abertura, tentativa sem correção
// que continua depois de sair, faltou pouco com a revisão das erradas, cartão em Praticar, story na Início, vitória
// com o par, fim das tentativas, prazo encerrado e exportação aceita pelo painel.
// Uso: servidor na porta 8080 e  node tests/e2e-desafio.mjs [--fotos]  (fotos em ferramentas/saida/fotos-desafio/)
import { readFileSync, mkdirSync } from 'node:fs';
import { chromium, conferidor, novaPessoa, acionarStory } from './auxiliar-e2e.mjs';
import { mascaraDe, habilidadesDoBimestre } from '../js/motor/codigo-simulado.js';
import { criarCodigoDesafio } from '../js/motor/desafio.js';
import { validarSnapshot } from '../../painel-professor-9ano/js/import/validator.js';

const { ok, estado } = conferidor();
const FOTOS = process.argv.includes('--fotos');
const pastaFotos = new URL('../../ferramentas/saida/fotos-desafio/', import.meta.url);
if (FOTOS) mkdirSync(pastaFotos, { recursive: true });
const indice = JSON.parse(readFileSync(new URL('../js/data/2027/indice.json', import.meta.url), 'utf8'));
const mascara = mascaraDe(indice.habilidades, 1, habilidadesDoBimestre(indice.habilidades, 1));
const COD = criarCodigoDesafio({ bimestre: 1, mascara, quantidade: 5, semente: 7 });
const COD2 = criarCodigoDesafio({ bimestre: 1, mascara, quantidade: 5, semente: 8 });
const COD3 = criarCodigoDesafio({ bimestre: 1, mascara, quantidade: 5, semente: 9 });

const browser = await chromium.launch();
const A = await novaPessoa(browser, '2027-02-15');
const { page } = A;
await A.abrir(); await A.cadastrar('Aluna Desafio');
const texto = () => page.locator('body').innerText();
const foto = async (nome) => { if (FOTOS) await page.screenshot({ path: new URL(`${nome}.png`, pastaFotos).pathname, fullPage: true }); };
const irPara = async (hash) => { await page.evaluate((h) => { location.hash = h; }, hash); await page.waitForTimeout(700); };
const digitar = async (cod) => {
  await page.fill('#codigo-simulado', cod); await page.click('#form-simulado button'); await page.waitForTimeout(700);
};
// Responde as questões que faltam da tentativa; acertar(i) diz se a i-ésima (desta chamada) fica certa.
async function responderTentativa(acertar, ate = 10) {
  await page.waitForSelector('[data-formato]', { timeout: 8000 }).catch(() => {});
  let feitas = -1;
  for (let i = 0; i < ate; i++) {
    // Celular lento: espera a próxima questão estar gravada e desenhada, ou a tentativa ter terminado (sem sessão).
    let s = null;
    for (let k = 0; k < 100; k++) {
      s = (await A.ler('config', 'sessao_atual'))?.value;
      if (!s || (s.corrente && s.itens.length > feitas)) break;
      await page.waitForTimeout(100);
    }
    await page.waitForTimeout(400);
    if (!s?.corrente || !(await page.locator('[data-formato]').count())) break;
    feitas = s.itens.length;
    await A.marcar(acertar(i));
  }
  await page.waitForTimeout(900);
}
const xpAntes = (await A.ler('progresso', 'aluno')).xp_total;

// ---- Campo do código aceita D-
await A.abrir('#/praticar/simulado');
ok((await texto()).toLowerCase().includes('simulado ou desafio com código'), 'Praticar > Simulado: o campo fala de simulado e desafio');
ok((await page.locator('.desafio-cartao').count()) === 0, 'sem desafio aberto, sem cartão dourado');
await digitar('D-2222-2222');
ok((await page.locator('#erro-simulado').innerText()).includes('não reconhecido'), 'código D- errado é recusado no campo');
await digitar(COD.toLowerCase());
ok(page.url().endsWith(`#/desafio/${COD}`), 'código D- certo (minúsculo) abre a tela do desafio');

// ---- Abertura
ok((await texto()).includes('Desafio do 1º bimestre') && (await texto()).includes('Tentativa 1 de 3'), 'abertura: nome e tentativa');
ok((await texto()).includes('5 questões') && (await texto()).includes('4 ou mais') && (await texto()).includes('3 tentativas'), 'abertura: as regras');
ok(!(await texto()).includes('Vale até'), 'sem data de prova no calendário, sem prazo na tela');
ok((await page.locator('.desafio-par svg').count()) === 1, 'abertura mostra o desenho do par');
await foto('1-abertura');
await A.abrir('#/praticar'); // código digitado e não começado: a bolinha lembra
await page.locator('.barra-inferior .bolinha-aviso').waitFor({ timeout: 5000 }).catch(() => {});
ok((await page.locator('#bloco-simulado .bolinha-aviso').count()) === 1, 'desafio digitado e não começado: bolinha acesa');
await irPara(`#/desafio/${COD}`);
await page.click('#comecar-desafio'); await page.waitForTimeout(700);

// ---- Questão: modo prova, selo, sem correção; sair no meio e continuar
ok((await page.locator('.desafio-selo').innerText()).includes('Desafio · tentativa 1 de 3'), 'questão: selo da tentativa');
ok((await page.locator('.modo-prova').count()) === 1, 'questão em modo prova');
ok((await page.locator('#titulo-pagina').innerText()) === 'Desafio do bimestre', 'título da sessão');
await foto('2-questao');
await responderTentativa(() => true, 2);
ok((await page.locator('.feedback').count()) === 0, 'sem correção na hora');
await A.abrir('#/praticar/simulado');
ok((await page.locator('.desafio-cartao').count()) === 0 && (await texto()).includes('Continuar a sessão'), 'com a tentativa aberta, Praticar manda continuar');
await irPara(`#/desafio/${COD}`);
ok((await page.locator('#comecar-desafio').innerText()).includes('Continuar a tentativa 1'), 'abertura oferece continuar a tentativa');
await page.click('#comecar-desafio'); await page.waitForTimeout(700);
ok((await A.ler('config', 'sessao_atual')).value.itens.length === 2, 'continua de onde parou (2 respondidas)');
await responderTentativa(() => false);

// ---- Faltou pouco: 2 de 5
ok((await page.locator('[data-resultado=faltou]').count()) === 1 && (await texto()).includes('Ainda não foi desta vez!'), 'resultado: faltou pouco');
ok((await page.locator('.desafio-regua').count()) === 1 && (await texto()).includes('restam 2 tentativas'), 'régua até os 80% e tentativas que restam');
ok((await texto()).includes('Faltaram 2 acertos'), 'balão diz quantos acertos faltaram');
ok(!(await page.locator('#erros-desafio').isVisible()), 'revisão das erradas começa fechada');
await page.click('#ver-erros'); await page.waitForTimeout(400);
ok((await page.locator('#erros-desafio .revisao-errada').count()) === 3, '"Ver o que errei" mostra as 3 erradas, com a resposta certa');
await foto('3-faltou');
ok((await A.ler('progresso', 'aluno')).xp_total === xpAntes, 'o desafio não dá XP');
const guardado = (await A.ler('config', 'desafios')).value[COD];
ok(guardado.tentativas.length === 1 && guardado.tentativas[0].acertos === 2, 'tentativa gravada com a nota');

// ---- Cartão em Praticar e story na Início
await A.abrir('#/praticar/simulado');
const cartao = page.locator('.desafio-cartao');
ok((await cartao.count()) === 1 && (await cartao.innerText()).includes('40%') && (await cartao.innerText()).includes('Fazer a tentativa 2'), 'cartão dourado com melhor nota e próxima tentativa');
await foto('4-praticar');
await A.abrir('#/home');
ok((await page.locator(`[data-story="desafio-bim-${COD}"]`).count()) === 1, 'story do desafio na Início');
await acionarStory(page, `desafio-bim-${COD}`); await page.waitForTimeout(700);
ok((await texto()).includes('Tentativa 2 de 3'), 'story leva à abertura da tentativa 2');
const primeira = (await A.ler('sessoes')).find((s) => s.tipo === 'desafio_bimestre').questoes_ids;
await page.click('#comecar-desafio'); await page.waitForTimeout(700);
const plano2 = (await A.ler('config', 'sessao_atual')).value.plano.map((i) => i.questao_id);
ok(plano2.every((q) => !primeira.includes(q)), 'a tentativa 2 tem questões novas');
await responderTentativa(() => true);

// ---- Venceu
ok((await page.locator('[data-resultado=venceu]').count()) === 1 && (await texto()).includes('Desafio vencido!'), 'resultado: desafio vencido');
ok((await page.locator('.desafio-par svg').count()) === 1 && (await texto()).includes('Agora somos dois'), 'par comemorando com o balão');
ok((await page.locator('#ver-erros').count()) === 0, 'sem erradas, sem "Ver o que errei"');
await foto('5-venceu');
await irPara(`#/desafio/${COD}`);
ok((await page.locator('[data-estado=venceu]').count()) === 1 && (await texto()).includes('5 de 5'), 'código de novo: mostra a vitória');
await A.abrir('#/praticar/simulado');
ok((await page.locator('.desafio-cartao').count()) === 0, 'desafio vencido sai de Praticar');
await A.abrir('#/praticar'); await page.waitForSelector('#t-praticar'); await page.waitForTimeout(500);
ok((await page.locator('.bolinha-aviso').count()) === 0, 'desafio vencido: bolinha apagada');

// ---- P6e: o par na Início e no Perfil enquanto está ativo
await A.abrir('#/home'); await page.waitForTimeout(500);
ok((await page.locator('.trilha-mascote--par svg').count()) === 1, 'Início: o par (astronauta e tatu-bola) no lugar do astronauta');
ok((await page.locator('.trilha-mascote--par .fala__par').innerText()).includes('Par ativo'), 'Início: o balão avisa "Par ativo"');
await A.abrir('#/perfil');
ok((await page.locator('[data-par=ativo]').count()) === 1 && (await page.locator('[data-par=ativo]').innerText()).includes('vencido com 100%'), 'Perfil: cartão "Seu par" com a nota');
await foto('5b-perfil-par');
await A.abrir('#/praticar/simulado');

// ---- Fim das tentativas (outro desafio)
await digitar(COD2);
for (let t = 1; t <= 3; t++) {
  await page.click('#comecar-desafio'); await page.waitForTimeout(700);
  await responderTentativa((i) => i === 0);
  if (t < 3) { await page.click('[href^="#/desafio/"]'); await page.waitForTimeout(700); }
}
ok((await page.locator('[data-resultado=fim]').count()) === 1 && (await texto()).includes('Fim das tentativas'), 'resultado: fim das tentativas');
ok((await texto()).includes('Sua melhor nota') && (await texto()).includes('treinou 15 questões'), 'melhor nota e questões treinadas');
await foto('6-fim');
await irPara(`#/desafio/${COD2}`);
ok((await page.locator('[data-estado=acabou]').count()) === 1, 'código de novo: tentativas acabaram');

// ---- Prazo encerrado (prova do bimestre já passou)
await A.gravar('config', [{ key: 'calendario', value: { ...(await A.ler('config', 'calendario')).value, provas: [{ bimestre: 1, data: '2027-02-14' }] } }]);
await irPara(`#/desafio/${COD3}`);
ok((await texto()).includes('Este desafio terminou') && (await texto()).includes('14/02'), 'depois da prova: desafio encerrado');

// P6e: passado o prazo o par some e fica o selo
await irPara('#/perfil');
await page.locator('[data-desafio-concluido="1"]').waitFor({ timeout: 15000 }).catch(() => {}); // espera o Perfil desenhar, e não um tempo fixo
ok((await page.locator('[data-par=ativo]').count()) === 0 && (await page.locator('[data-desafio-concluido="1"]').count()) === 1, 'Perfil depois do prazo: sem o par e com o selo "Desafio concluído"');
await irPara('#/home'); await page.waitForTimeout(500);
ok((await page.locator('.trilha-mascote--par').count()) === 0, 'Início depois do prazo: volta o astronauta sozinho');

await irPara('#/desafio/XYZ');
ok((await texto()).includes('Código não reconhecido') && (await texto()).includes('Voltar ao Simulado'), 'endereço com código estragado avisa e oferece voltar');

// ---- Exportação aceita pelo painel
await A.abrir('#/perfil');
await page.click('#exportar'); await page.waitForTimeout(300);
await page.click('[data-acao=mostrar]');
const json = await page.inputValue('#json-exportado');
const snap = JSON.parse(json);
ok(snap.sessoes.filter((s) => s.tipo === 'desafio_bimestre').length === 5, 'exportação leva as 5 tentativas como sessões');
ok(snap.desafios?.length === 2, 'exportação leva os 2 desafios');
const val = validarSnapshot(json, { turma_codigo: snap.turma_codigo, agora: new Date('2027-02-15T12:00:00') });
ok(val.ok, `o painel aceita o arquivo com desafios (${(val.erros || []).join(' | ')})`);

ok(A.erros.length === 0, `sem erros no console (${A.erros.slice(0, 3).join(' | ')})`);
await browser.close();
console.log(estado.falhas ? `\n${estado.falhas} falha(s)` : '\nTodos os testes passaram');
process.exit(estado.falhas ? 1 : 0);
