// Ponta a ponta dos simulados (Fase 4): mini-simulado da semana e simulado com código, sem correção na hora,
// resultado com revisão das erradas, "uma vez" por semana e por código, exportação 2.0 e restaurar em outro celular.
// Uso: servidor na porta 8080 e  node tests/e2e-simulado.mjs
import { readFileSync } from 'node:fs';
import { chromium, conferidor, novaPessoa, acionarStory } from './auxiliar-e2e.mjs';
import { criarCodigoSimulado, mascaraDe, habilidadesDoBimestre } from '../js/motor/codigo-simulado.js';
import { validarSnapshot } from '../../painel-professor-9ano/js/import/validator.js';

const { ok, estado } = conferidor();
const indice = JSON.parse(readFileSync(new URL('../js/data/2027/indice.json', import.meta.url), 'utf8'));
const doBim1 = habilidadesDoBimestre(indice.habilidades, 1);
const CODIGO = criarCodigoSimulado({ bimestre: 1, mascara: mascaraDe(indice.habilidades, 1, doBim1), quantidade: 5, semente: 42 });

const browser = await chromium.launch();
const A = await novaPessoa(browser, '2027-02-15'); // segunda-feira
const { page } = A;
await A.abrir(); await A.cadastrar('Aluno Simulado');
const texto = () => page.locator('body').innerText();

// Responde uma prova sem correção na hora. acertar(i) diz se a questão i deve estar certa. Devolve quantas acertou.
async function responderProva(P, acertar) {
  let acertos = 0;
  for (let i = 0; i < 45; i++) {
    // Espera o estado, não um tempo fixo: a questão i gravada como a da vez e desenhada, ou a prova acabada.
    for (let k = 0; k < 75; k++) {
      await P.page.waitForTimeout(200);
      if (!(await P.page.locator('[data-formato]').count())) { if (i > 0) break; continue; }
      const s = (await P.ler('config', 'sessao_atual'))?.value;
      if (s?.corrente && s.itens.length === i && (await P.page.locator('.pontos .feito').count()) === i) break;
    }
    if (!(await P.page.locator('[data-formato]').count())) break;
    ok((await P.page.locator('.feedback').count()) === 0, `simulado não corrige na hora (questão ${i + 1})`);
    if (i === 0) ok((await P.page.locator('.modo-prova').count()) === 1, 'simulado em modo prova (sóbrio)');
    const certa = acertar(i);
    if (certa) acertos++;
    await P.marcar(certa);
  }
  await P.page.waitForTimeout(600);
  return acertos;
}

// Bolinha "simulado a fazer" na aba Praticar e no cartão Simulado (espera: ela é posta depois de a tela abrir)
const bolinha = async (quer, quando) => {
  await A.abrir('#/praticar');
  await page.waitForSelector('#t-praticar');
  if (quer) await page.locator('.barra-inferior .bolinha-aviso').waitFor({ timeout: 5000 }).catch(() => {});
  else await page.waitForTimeout(500);
  const n = [await page.locator('.barra-inferior .bolinha-aviso').count(), await page.locator('#bloco-simulado .bolinha-aviso').count()];
  ok(n.join() === (quer ? '1,1' : '0,0'), `bolinha ${quer ? 'acesa' : 'apagada'} ${quando} (${n})`);
};

// ---- Mini-simulado: só depois da missão do dia
await bolinha(false, 'antes da missão do dia');
ok((await page.locator('[data-story=mini]').count()) === 0 && !(await texto()).includes('Mini-simulado da semana'), 'Início: sem cartão do mini antes da missão');
await A.abrir('#/praticar/simulado');
ok((await texto()).includes('Fica disponível depois da missão de hoje'), 'Praticar: o mini aparece, mas só depois da missão');
ok((await page.locator('[data-story=mini]').count()) === 0, 'sem story do mini antes da missão');
await A.abrir('#/home');
await page.click('[data-acao=missao]'); await page.waitForSelector('#comecar'); await page.click('#comecar'); await page.waitForTimeout(300);
await A.responderSessao();
await bolinha(true, 'com o mini liberado');
await A.abrir('#/praticar/simulado');
await bolinha(true, 'depois de o aluno só olhar o Simulado');
await A.abrir('#/home');
const xpAntes = (await A.ler('progresso', 'aluno')).xp_total;
const streakAntes = (await A.ler('progresso', 'aluno')).streak_atual;
await acionarStory(page, 'mini');
await page.waitForFunction(() => document.getElementById('titulo-pagina').textContent === 'Mini-simulado', null, { timeout: 10000 }).catch(() => {}); // espera a tela
ok((await page.locator('#titulo-pagina').innerText()) === 'Mini-simulado', 'título do mini-simulado');
const acertosMini = await responderProva(A, (i) => i % 3 !== 0);
ok((await texto()).toLowerCase().includes('mini-simulado concluído'), 'resultado do mini-simulado');
ok((await texto()).includes('Acertos por habilidade'), 'resultado mostra os acertos por habilidade');
ok((await A.page.locator('.barras-hab .barra-progresso--bim').count()) >= 1, 'acertos por habilidade em barras na cor do bimestre');
const erradasMini = 10 - acertosMini;
ok((await page.locator('.revisao-errada').count()) === erradasMini, `revisão mostra as ${erradasMini} erradas`);
ok((await texto()).includes('Sua resposta') && (await texto()).includes('Resposta certa'), 'revisão mostra a resposta do aluno e a certa');
const sessoes = await A.ler('sessoes');
const mini = sessoes.find((s) => s.tipo === 'mini_simulado');
ok(mini && mini.total === 10 && mini.acertos === acertosMini, 'sessão mini_simulado gravada com 10 questões');
const respMini = (await A.ler('respostas')).filter((r) => r.sessao_id === mini.id);
ok(respMini.length === 10 && respMini.every((r) => r.origem === 'simulado'), 'respostas do mini com origem simulado');
const prog = await A.ler('progresso', 'aluno');
ok(prog.xp_total - xpAntes >= acertosMini * 10 + erradasMini * 2 + 20, 'XP de cada resposta mais +20 ao concluir');
ok(prog.streak_atual === streakAntes, 'simulado não mexe na sequência de dias');
ok((await A.ler('revisao_hab')).some((f) => respMini.some((r) => !r.correta && r.questao_id === f.item)), 'erradas do mini entram na revisão');
await A.abrir('#/home');
ok((await page.locator('[data-story=mini]').count()) === 0 && !(await texto()).includes('Mini-simulado da semana'), 'Início: o mini feito sai dos stories');
await A.abrir('#/praticar/simulado');
ok((await texto()).includes('Mini-simulado desta semana feito'), 'mini não pode ser repetido na mesma semana');
await A.dia('2027-02-21'); await A.abrir('#/praticar/simulado');
ok((await texto()).includes('Mini-simulado desta semana feito'), 'domingo ainda é a mesma semana');
await A.dia('2027-02-22'); await A.abrir('#/praticar/simulado');
ok((await texto()).includes('Fica disponível depois da missão de hoje'), 'na segunda seguinte tem mini de novo');

// ---- Simulado com código (cartão só em Praticar > Simulado desde a P3c)
await page.fill('#codigo-simulado', 'S-2222-2222'); await page.click('#form-simulado button');
await page.waitForTimeout(300);
ok((await page.locator('#erro-simulado').innerText()).includes('não reconhecido'), 'código errado é recusado com mensagem');
await page.fill('#codigo-simulado', CODIGO.toLowerCase().replace(/-/g, ' ')); await page.click('#form-simulado button');
await page.waitForTimeout(400);
ok((await page.locator('#titulo-pagina').innerText()) === 'Simulado', 'código certo (minúsculo, com espaços) abre o simulado');
for (let i = 0; i < 50 && !(await A.ler('config', 'sessao_atual'))?.value?.plano; i += 1) await page.waitForTimeout(200);   // a prova é gravada logo depois de a tela abrir
const plano = (await A.ler('config', 'sessao_atual')).value.plano.map((i) => i.questao_id);
await bolinha(true, 'com o simulado de código em andamento');
await A.abrir('#/home');
await page.getByText(/simulado em andamento/i).first().waitFor({ timeout: 10000 }).catch(() => {}); // espera a tela, não um tempo fixo
ok((await texto()).toLowerCase().includes('simulado em andamento'), 'simulado começado aparece para continuar');
await page.click('[data-acao=continuar]'); await page.waitForTimeout(300);
await responderProva(A, () => true);
ok((await texto()).toLowerCase().includes('simulado concluído') && (await texto()).includes(CODIGO), 'resultado do simulado mostra o código');
ok((await texto()).includes('Você acertou todas'), 'sem erradas, parabeniza');
const sim = (await A.ler('sessoes')).find((s) => s.tipo === 'simulado_codigo');
ok(sim && sim.codigo === CODIGO && sim.total === 5, 'sessão simulado_codigo gravada com o código');

await bolinha(false, 'depois de concluir o mini e o simulado de código');

// Mesma prova em outro celular
const B = await novaPessoa(browser, '2027-02-22');
await B.abrir(); await B.cadastrar('Outro Aluno'); await B.abrir('#/praticar/simulado');
await B.page.fill('#codigo-simulado', CODIGO); await B.page.click('#form-simulado button');
for (let i = 0; i < 50 && !(await B.ler('config', 'sessao_atual'))?.value; i++) await B.page.waitForTimeout(100); // espera a prova ser gravada
const planoB = (await B.ler('config', 'sessao_atual')).value.plano.map((i) => i.questao_id);
ok(JSON.stringify(planoB) === JSON.stringify(plano), 'o mesmo código monta a mesma prova em outro celular');

// Código já feito mostra o resultado
await A.abrir('#/praticar/simulado');
await page.fill('#codigo-simulado', CODIGO); await page.click('#form-simulado button'); await page.waitForTimeout(600);
ok((await texto()).includes('Você fez este simulado em 22/02/2027'), 'código já feito mostra o resultado de novo');

// ---- Exportação 2.0 e troca de celular
await A.abrir('#/perfil');
await page.click('#exportar'); await page.waitForTimeout(300);
await page.click('[data-acao=mostrar]');
const json = await page.inputValue('#json-exportado');
const snap = JSON.parse(json);
ok(snap.sessoes.some((s) => s.tipo === 'mini_simulado') && snap.sessoes.some((s) => s.tipo === 'simulado_codigo' && s.codigo === CODIGO),
  'exportação 2.0 leva os dois simulados, com o código');
ok(snap.respostas.filter((r) => r.origem === 'simulado').length === 15, 'exportação leva as 15 respostas de simulado');
const val = validarSnapshot(json, { turma_codigo: snap.turma_codigo, agora: new Date('2027-02-22T12:00:00') });
ok(val.ok, `o validador do painel aceita o arquivo com simulados (${(val.erros || []).join(' | ')})`);
const C = await novaPessoa(browser, '2027-02-17');
await C.abrir();
await C.page.click('#restaurar'); await C.page.fill('#texto-progresso', json);
await C.page.click('[data-acao=restaurar]'); await C.page.waitForTimeout(900);
await C.abrir('#/praticar/simulado');
ok((await C.page.locator('body').innerText()).includes('Mini-simulado desta semana feito'), 'restaurado: mini da semana continua feito');
await C.page.fill('#codigo-simulado', CODIGO); await C.page.click('#form-simulado button'); await C.page.waitForTimeout(600);
ok((await C.page.locator('body').innerText()).includes('Você fez este simulado'), 'restaurado: código já feito continua feito');

const erros = [...A.erros, ...B.erros, ...C.erros];
ok(erros.length === 0, `sem erros no console (${erros.slice(0, 3).join(' | ')})`);
await browser.close();
console.log(estado.falhas ? `\n${estado.falhas} falha(s)` : '\nTodos os testes passaram');
process.exit(estado.falhas ? 1 : 0);
