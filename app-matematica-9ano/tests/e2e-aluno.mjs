// Teste de ponta a ponta do PWA do aluno: missão, desafio, exportação 2.0, streak, revisão e domínio.
// Uso: cd app-matematica-9ano && python3 -m http.server 8080 &  node tests/e2e-aluno.mjs
// Simula datas com page.clock.setFixedTime (sem esperar dias reais). 15/02/2027 é uma segunda-feira.
import { chromium, conferidor, novaPessoa, acionarStory } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const A = await novaPessoa(browser, '2027-02-15');
const { page } = A;

// ---- Dia 1: cadastro e missão de 8 questões
await A.abrir();
await A.cadastrar('Aluno Teste');
ok(await page.locator('[data-acao=missao]').count() === 1, 'tela inicial oferece a missão do dia');
await page.click('[data-acao=missao]'); await page.waitForSelector('#comecar'); await page.click('#comecar'); await page.waitForSelector('[data-formato]');
ok((await A.ler('config', 'sessao_atual')).value.plano.length === 8, 'a missão tem 8 questões');
await A.responderSessao((i) => i !== 0); // erra a primeira
let prog = await A.ler('progresso', 'aluno');
ok(prog.streak_atual === 1, `streak 1 após a primeira missão (veio ${prog.streak_atual})`);
ok(prog.xp_total >= 7 * 10 + 2 + 20, `XP de 7 acertos, 1 erro e a missão (veio ${prog.xp_total})`);
ok((await page.locator('h1').innerText()).includes('7 de 8'), 'resultado mostra 7 de 8 acertos');
const respostas = await A.ler('respostas');
ok(respostas.length === 8 && respostas.every((r) => r.habilidade && r.origem && r.resposta), 'respostas guardam habilidade, origem e a resposta dada');
const fila = await A.ler('revisao_hab');
ok(fila.length === 1 && fila[0].etapa === 1 && fila[0].proxima === '2027-02-16', 'o erro entrou na revisão para o dia seguinte');

// ---- Desafio diário
await A.abrir('#/home');
const xpAntes = (await A.ler('progresso', 'aluno')).xp_total;
await acionarStory(page, 'desafio'); await page.waitForSelector('[data-formato]');
const qd = await A.ler('questoes_hab', (await A.ler('config', 'sessao_atual')).value.corrente.questao_id);
ok(qd.dificuldade === 'dificil', `desafio é questão difícil (${qd.dificuldade})`);
await A.responder(true); await page.click('#proxima');
await page.waitForFunction(() => location.hash === '#/resultado'); // só aqui o app fechou o desafio; antes, a Início oferece "Continuar"
ok((await A.ler('progresso', 'aluno')).xp_total - xpAntes >= 25, 'desafio certo rende 10 + 15 de XP');
await A.abrir('#/home');
ok(await page.locator('[data-story=desafio]').count() === 0, 'o desafio não reaparece no mesmo dia');

// ---- Exportação 2.0
await A.abrir('#/perfil');
await page.click('#exportar'); await page.waitForSelector('[data-acao=baixar]');
const [download] = await Promise.all([page.waitForEvent('download'), page.click('[data-acao=baixar]')]);
ok(/^9A-2027_[A-Z2-9]{6}_2027-02-15\.json$/.test(download.suggestedFilename()), `nome do arquivo (${download.suggestedFilename()})`);
await page.waitForTimeout(300);
await page.click('[data-acao=mostrar]');
const texto = await page.inputValue('#json-exportado');
const snap = JSON.parse(texto);
ok(snap.schema_version === '2.1' && snap.turma_codigo === '9A-2027', 'exportação no schema 2.1');
ok(snap.respostas.length === 9 && snap.dominio_habilidade.length >= 1 && snap.revisao.length === 1, 'exportação leva respostas, domínio e revisão');
ok(snap.liberacao.habilidades.length >= 8 && snap.progresso.habilidade_atual, 'exportação leva a liberação e a habilidade atual');
await page.click('[data-acao=copiar]'); await page.waitForTimeout(300);
ok(await page.evaluate(() => navigator.clipboard.readText()) === texto, 'botão Copiar JSON copia o texto completo');
ok((await A.ler('export_log', 'aluno')).total_exportacoes === 1, 'export_log registrou 1 exportação');

// ---- Freeze e streak: perdeu o dia 16, abre no 17 -> freeze; perdeu o 18, abre no 19 -> zera
await A.dia('2027-02-17'); await A.abrir('#/home');
prog = await A.ler('progresso', 'aluno');
ok(prog.streak_atual === 1 && prog.freezes_usados_semana === 1, `freeze consumido, streak preservada (streak ${prog.streak_atual})`);
await A.dia('2027-02-19'); await A.abrir('#/home');
ok((await A.ler('progresso', 'aluno')).streak_atual === 0, 'segundo dia perdido na semana zera a streak');

// ---- Revisão: o erro de ontem volta na missão (posição 2) e avança para 3 dias
const B = await novaPessoa(browser, '2027-02-15');
await B.abrir(); await B.cadastrar('Aluno Revisao');
await B.page.click('[data-acao=missao]'); await B.page.waitForSelector('#comecar'); await B.page.click('#comecar'); await B.page.waitForSelector('[data-formato]');
await B.responderSessao((i) => i !== 2);
await B.dia('2027-02-16'); await B.abrir('#/home');
await B.page.click('[data-acao=missao]'); await B.page.waitForSelector('#comecar'); await B.page.click('#comecar'); await B.page.waitForSelector('[data-formato]');
const plano = (await B.ler('config', 'sessao_atual')).value.plano;
ok(plano.filter((i) => i.origem === 'revisao').length === 1 && plano[1].origem === 'revisao', 'revisão do dia entra na posição 2');
await B.responderSessao();
const fila2 = await B.ler('revisao_hab');
ok(fila2.length === 1 && fila2[0].etapa === 3 && fila2[0].proxima === '2027-02-19', 'acerto na revisão avança para 3 dias');

// ---- Domínio: 19 acertos antes; uma missão certa fecha 20 e domina a habilidade
const C = await novaPessoa(browser, '2027-02-15');
await C.abrir(); await C.cadastrar('Aluno Dominio');
const qs = (await C.ler('questoes_hab')).filter((q) => q.habilidade === '9N1.5').slice(0, 12);
await C.gravar('dominio_habilidade', [{ habilidade: '9N1.5', total: 14, acertos_total: 14, situacao: 'pratica', medalha: 'bronze', medalha_em: 'x',
  inicio: null, ultima_atualizacao: 'x', ultimas: qs.slice(0, 10).map((q) => ({ questao_id: q.id, correta: true, peso: 1 })) }]);
await C.abrir('#/home');
await C.page.click('[data-acao=missao]'); await C.page.waitForSelector('#comecar'); await C.page.click('#comecar'); await C.page.waitForSelector('[data-formato]');
await C.responderSessao();
ok((await C.page.locator('body').innerText()).includes('Habilidade dominada!'), 'resultado anuncia a habilidade dominada');
const dom = (await C.ler('dominio_habilidade')).find((d) => d.habilidade === '9N1.5');
ok(dom.situacao === 'dominada' && dom.medalha === 'prata', 'domínio guardado: dominada com medalha de prata');
ok((await C.ler('revisao_hab')).some((f) => f.tipo_item === 'habilidade' && f.item === '9N1.5'), 'habilidade dominada entra na revisão espaçada');

const todosErros = [...A.erros, ...B.erros, ...C.erros];
ok(todosErros.length === 0, `sem erros no console (${todosErros.slice(0, 3).join(' | ')})`);
await browser.close();
console.log(estado.falhas ? `\n${estado.falhas} falha(s)` : '\nTodos os testes passaram');
process.exit(estado.falhas ? 1 : 0);
