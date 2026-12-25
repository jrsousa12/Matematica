// Ponta a ponta das telas novas: questões numérica e verdadeiro/falso, lição em telas, mapa e código de liberação,
// diagnóstica e troca de celular (restaurar). Uso: servidor na porta 8080 e  node tests/e2e-telas.mjs
import { chromium, conferidor, novaPessoa, acionarStory } from './auxiliar-e2e.mjs';
import { codigoLiberacao } from '../js/motor/liberacao.js';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const A = await novaPessoa(browser, '2027-02-15');
const { page } = A;
await A.abrir(); await A.cadastrar('Aluno Telas');

// Abre uma sessão de treino com as questões escolhidas (direto no banco, para testar cada formato).
async function sessaoCom(ids, tipo = 'treino') {
  const plano = ids.map((id) => ({ questao_id: id, origem: tipo, habilidade: id.split('_')[0], nivel: 1 }));
  await A.gravar('config', [{ key: 'sessao_atual', value: { id: 's_teste', tipo, data: '2027-02-15', plano, itens: [], corrente: plano[0],
    habilidade_atual: plano[0].habilidade, xp_ganho: 0, moedas_ganhas: 0, dominadas: [], medalhas: [], exibida_em: Date.now() } }]);
  await A.abrir('#/pratica');
}

// ---- Numérica: teclado na tela, texto inválido não conta, fração certa
await sessaoCom(['9N1.5_q001']);
ok((await page.locator('[data-formato]').getAttribute('data-formato')) === 'numerica', 'questão numérica mostra o campo e o teclado');
await page.click('#conferir'); await page.waitForTimeout(300);
ok((await A.ler('respostas')).length === 0, 'resposta vazia não é gravada nem conta erro');
for (const t of ['-', '1', '/', '4']) await page.click(`[data-tecla="${t}"]`);
ok((await page.inputValue('#digitado')) === '-1/4', 'teclado digita -1/4');
await page.click('[data-tecla="apagar"]'); await page.click('[data-tecla="4"]');
await page.click('#conferir'); await page.waitForSelector('#proxima');
ok((await page.locator('.feedback--acerto').count()) === 1, 'fração -1/4 confere como certa');
ok((await A.ler('respostas'))[0].resposta === '-1/4', 'guarda exatamente o que foi digitado');

// ---- Verdadeiro ou falso (e figura na mesma questão, se houver)
await sessaoCom(['9N1.8_q001']);
ok((await page.locator('[data-formato]').getAttribute('data-formato')) === 'verdadeiro_falso', 'verdadeiro ou falso mostra dois botões');
const blocos = await page.$$eval('.alternativas--vf .alternativa', (l) => l.map((e) => e.getBoundingClientRect()).map((r) => [Math.round(r.width), Math.round(r.height)]));
ok(blocos.length === 2 && blocos[0].join() === blocos[1].join() && blocos[0][1] >= 116, `verdadeiro ou falso: blocos iguais e altos (${blocos.join(' e ')})`);
const vf = await A.ler('questoes_hab', '9N1.8_q001');
await page.click(`.alternativa[data-valor="${vf.correta ? 'F' : 'V'}"]`); await page.waitForSelector('#proxima');
ok((await page.locator('.feedback--erro').count()) === 1, 'resposta errada mostra a correção');
ok((await page.locator('.alternativa--correta').count()) === 1, 'a opção certa fica destacada');
const comFigura = (await A.ler('questoes_hab')).find((q) => q.figura);
await sessaoCom([comFigura.id]);
ok((await page.locator('figure.figura svg').count()) === 1, 'figura SVG aparece no enunciado');

// ---- Lição em telas, exercício guiado no meio e ficha-resumo
await A.abrir('#/habilidade/9N1.5');
ok((await page.locator('a[href^="#/licao/"]').count()) >= 1, 'página da habilidade lista as lições');
ok((await page.locator('.banco__barra[role=progressbar]').count()) === 1 && /Banco de questões: \d+ de \d+/.test(await page.locator('.banco__texto').innerText()), 'habilidade mostra a barra do banco de questões (F3.6)');
await A.abrir('#/licao/b01');
ok(/tela 1 de/i.test(await page.locator('.rotulo').first().innerText()), 'lição abre na tela 1');
let guiada = false;
for (let i = 0; i < 12 && !guiada; i++) {
  if (await page.locator('#revelar:visible').count()) {
    await page.click('#revelar');
    ok(await page.locator('#revelar:visible').count() === 0, 'exemplo: "Mostrar todos os passos" pula a animação');
  }
  if (await page.locator('.tela-licao .rotulo', { hasText: 'Agora é com você' }).count()) { guiada = true; break; }
  await page.click('#avancar');
}
ok(guiada, 'exercício guiado aparece depois do primeiro exemplo');
await page.locator('.tela-licao .alternativa').first().click();
ok((await page.locator('#resposta-guiada .feedback').count()) === 1, 'exercício guiado corrige na hora');
ok((await A.ler('respostas')).length === 2, 'o exercício guiado não grava resposta nem XP');
while (await page.locator('#avancar').count()) await page.click('#avancar');
ok((await page.locator('a[href="#/ficha/9N1.5"]').count()) === 1, 'fim da lição leva à ficha-resumo');
await A.abrir('#/ficha/9N1.5');
ok((await page.locator('.card h2').count()) >= 2, 'ficha-resumo reúne as lições da habilidade');

// ---- Mapa do ano
await A.abrir('#/mapa');
ok((await page.locator('a[data-habilidade]').count()) === 11, 'mapa mostra as 11 habilidades abertas do 1º bimestre');
await page.click('.chip-bim[data-bim="2"]'); await page.waitForSelector('.chip-bim[data-bim="2"][aria-pressed="true"]');
ok((await page.locator('.trilha__item[aria-disabled]').count()) > 0, 'habilidades de outros bimestres aparecem fechadas');

// ---- Código de liberação (sem calendário)
const B = await novaPessoa(browser, '2027-02-15');
await B.ctx.route('**/js/data/calendario.json', (r) => r.fulfill({ contentType: 'application/json', body: '{"versao":"vazio","habilidades":[]}' }));
await B.abrir(); await B.cadastrar('Aluno Codigo');
ok((await B.page.locator('.trilha-momento h2').innerText()) === 'Aguardando liberação', 'sem liberação a tela inicial espera o professor');
await B.abrir('#/mapa');
await B.page.click('#bloco-codigo summary');
await B.page.fill('#codigo', 'L-2222'); await B.page.click('#form-codigo button'); await B.page.waitForTimeout(300);
ok((await B.page.locator('#erro-codigo').innerText()).includes('não confere'), 'código errado é recusado');
await B.page.fill('#codigo', codigoLiberacao(3).toLowerCase()); await B.page.click('#form-codigo button');
await B.page.locator('a[data-habilidade]').nth(2).waitFor({ timeout: 10000 }).catch(() => {});
ok((await B.page.locator('a[data-habilidade]').count()) === 3, 'código libera as 3 primeiras habilidades');
await B.abrir('#/home');
await B.page.locator('[data-acao=missao]').first().waitFor({ timeout: 10000 }).catch(() => {}); // espera a tela, não um tempo fixo
ok((await B.page.locator('[data-acao=missao]').count()) === 1, 'com o código, a missão do dia aparece');

// ---- Diagnóstica: só para o bimestre liberado e com questões próprias; sem correção na hora
const C = await novaPessoa(browser, '2027-02-15');
await C.abrir(); await C.cadastrar('Aluno Diagnostica');
const base = { tipo: 'multipla_escolha', dificuldade: 'facil', uso: 'diagnostica', ativa: true, enunciado: 'Quanto é 1 + 1?',
  alternativas: ['2', '3', '4', '5'], correta: 'A', explicacao_acerto: 'ok', explicacao_erro: 'no' };
await C.gravar('questoes_hab', ['d1', 'd2'].map((id, i) => ({ ...base, id: `diag_${id}`, habilidade: '9N1.5' }))
  .concat(['d3', 'd4'].map((id) => ({ ...base, id: `diag_${id}`, habilidade: '9N2.1' }))));
await C.abrir('#/home');
await C.page.locator('.trilha-topo').waitFor(); // espera a tela, não um tempo fixo
await C.page.locator('[data-story^=diagnostica]').first().waitFor({ timeout: 3000 }).catch(() => {});
ok((await C.page.locator('[data-story^=diagnostica]').count()) === 1, 'story da diagnóstica aparece');
await acionarStory(C.page, await C.page.locator('[data-story^=diagnostica]').getAttribute('data-story')); await C.page.waitForTimeout(300);
for (let i = 0; i < 4; i++) {
  await C.questaoDaVez(i);
  ok((await C.page.locator('.feedback').count()) === 0, `diagnóstica não corrige na hora (questão ${i + 1})`);
  await C.page.click(`.alternativa[data-valor="${i < 2 ? 'B' : 'A'}"]`);
}
await C.page.getByText('Por onde começar').waitFor({ timeout: 10000 }).catch(() => {}); // espera a tela, não um tempo fixo
ok((await C.page.locator('body').innerText()).includes('Por onde começar'), 'resultado da diagnóstica mostra o ponto de partida');
const dom = await C.ler('dominio_habilidade');
ok(dom.find((d) => d.habilidade === '9N1.5').inicio === 'reforco' && dom.find((d) => d.habilidade === '9N2.1').inicio === 'adiantado',
  '0 de 2 começa em reforço e 2 de 2 começa adiantada');
ok((await C.ler('progresso', 'aluno')).xp_total === 30, 'diagnóstica dá só o bônus de concluir (30 XP)');
await C.abrir('#/home');
await C.page.locator('.trilha-topo').waitFor(); // espera a tela, não um tempo fixo
await C.page.locator('[data-story^=diagnostica]').first().waitFor({ timeout: 3000 }).catch(() => {});
ok((await C.page.locator('[data-story^=diagnostica]').count()) === 0, 'a diagnóstica não reaparece depois de feita');

// ---- Troca de celular: o JSON exportado restaura tudo num celular novo
await C.page.click('[data-acao=missao]'); await C.page.waitForSelector('#comecar'); await C.page.click('#comecar'); await C.page.waitForTimeout(300);
await C.responderSessao();
await C.abrir('#/perfil');
await C.page.click('#exportar'); await C.page.waitForTimeout(300);
await C.page.click('[data-acao=mostrar]');
const json = await C.page.inputValue('#json-exportado');
const antes = JSON.parse(json);
const D = await novaPessoa(browser, '2027-02-20');
await D.abrir();
await D.page.click('#restaurar'); await D.page.fill('#texto-progresso', '{"schema_version":"1.0"}');
await D.page.click('[data-acao=restaurar]');
ok((await D.page.locator('#erro-restaurar').innerText()).includes('versão antiga'), 'arquivo antigo é recusado com mensagem clara');
await D.page.fill('#texto-progresso', json); await D.page.click('[data-acao=restaurar]'); await D.page.waitForTimeout(800);
const prog = await D.ler('progresso', 'aluno');
ok(prog.xp_total === antes.progresso.xp_total && (await D.ler('respostas')).length === antes.respostas.length, 'restaurar devolve XP e respostas');
ok((await D.ler('perfil', 'aluno')).nome === 'Aluno Diagnostica', 'restaurar devolve o perfil');
await D.page.locator('.trilha-topo').first().waitFor({ timeout: 10000 }).catch(() => {}); // espera a tela, não um tempo fixo
ok(await D.page.locator('.trilha-topo').count() === 1, 'abre direto na tela inicial (a trilha)');
ok((await D.page.locator('[data-story^=diagnostica]').count()) === 0, 'diagnóstica feita continua feita');

const todosErros = [...A.erros, ...B.erros, ...C.erros, ...D.erros];
ok(todosErros.length === 0, `sem erros no console (${todosErros.slice(0, 3).join(' | ')})`);
await browser.close();
console.log(estado.falhas ? `\n${estado.falhas} falha(s)` : '\nTodos os testes passaram');
process.exit(estado.falhas ? 1 : 0);
