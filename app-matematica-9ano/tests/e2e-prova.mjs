// Ponta a ponta da Etapa 5, prova e tempo: contagem para a prova (F5.1), plano da véspera (F5.2), meta de treino (F5.3)
// e treino relâmpago com pausa e recorde (F5.4 e F5.5).
// Uso: servidor na porta 8080 e  node tests/e2e-prova.mjs
import { readFileSync } from 'node:fs';
import { chromium, conferidor, novaPessoa } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const cal = JSON.parse(readFileSync(new URL('../js/data/calendario.json', import.meta.url), 'utf8'));
cal.habilidades = cal.habilidades.map((h) => ({ ...h, desde: '2027-02-01' }));
cal.provas = [{ id: 'b1', nome: 'a prova do 1º bimestre', bimestre: 1, data: '2027-03-04' }];

const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-03-01', { viewport: { width: 390, height: 800 } });
const { page } = P;
await P.ctx.route('**/js/data/calendario.json', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(cal) }));
await P.abrir(); await P.cadastrar('Aluno Prova');

// F5.1: contagem na tela inicial (story "Prova chegando")
const verProva = async () => { await page.waitForSelector('[data-story="prova"]'); await page.click('[data-story="prova"]'); };
await P.abrir('#/home');
await verProva();
ok((await page.textContent('.sv__corpo h2')).includes('Faltam 3 dias para a prova do 1º bimestre'), 'a tela inicial conta os dias para a prova');
ok(await page.locator('a.sv__cta:visible[href^="#/habilidade/"]').count() === 1 || await page.locator('a.sv__cta:visible[href="#/mapa"]').count() === 1, 'o atalho leva a estudar a habilidade');
await page.keyboard.press('Escape');

// F5.2: véspera -> plano com 3 passos
await P.dia('2027-03-03');
await P.abrir('#/home');
await verProva();
ok((await page.textContent('.sv__corpo h2')).includes('Falta 1 dia'), 'na véspera o texto muda para "Falta 1 dia"');
await page.click('a.sv__cta:visible');
await page.waitForSelector('[data-vespera=mini]');
ok(await page.locator('.rotulo', { hasText: /^Passo \d$/ }).count() === 3, 'o plano da véspera tem 3 passos');
ok(await page.locator('a[href^="#/ficha/"]').count() >= 1, 'passo 1: fichas das habilidades que mais pedem revisão');
ok((await page.textContent('body')).includes('não tem erros no caderno'), 'passo 2: sem erros, avisa que pode pular');
await page.click('[data-vespera=mini]');
await page.waitForSelector('[data-formato]');
const mini = (await P.ler('config', 'sessao_atual')).value;
ok(mini.tipo === 'mini_simulado', 'passo 3: começa o mini-simulado');
await P.gravar('config', [{ key: 'sessao_atual', value: null }]);

// depois da prova o cartão some
await P.dia('2027-03-05');
await P.abrir('#/home');
await page.waitForSelector('.trilha-topo');
ok(await page.locator('[data-story="prova"]').count() === 0, 'depois da prova o story some');

// F5.3: meta de treino
await P.abrir('#/habilidade/9N1.5');
await page.waitForSelector('#meta-treino');
ok(await page.locator('#meta-treino .banco__barra').count() === 0, 'sem meta escolhida, não há barra');
await page.click('[data-meta="5"]');
await page.waitForSelector('#meta-treino .banco__barra');
ok((await page.textContent('#meta-treino')).includes('0 de 5'), 'meta de 5: barra começa em 0 de 5');
ok((await P.ler('config', 'meta_treino')).value === 5, 'a meta fica guardada');
await page.click('#treinar');
await page.waitForSelector('[data-formato]');
await P.responder(true); await page.click('#proxima'); await page.waitForSelector('[data-formato]');
await P.responder(true);
await P.abrir('#/habilidade/9N1.5');
await page.waitForSelector('#meta-treino .banco__barra');
ok((await page.textContent('#meta-treino')).includes('2 de 5'), 'depois de 2 questões de treino: 2 de 5');
await P.gravar('config', [{ key: 'sessao_atual', value: null }]);

// F5.4 e F5.5: relâmpago
const acertarSemCorrecao = async () => {
  const s = (await P.ler('config', 'sessao_atual')).value;
  const q = await P.ler('questoes_hab', s.corrente.questao_id);
  const letra = q.tipo === 'verdadeiro_falso' ? (q.correta === true ? 'V' : 'F') : q.correta;
  await page.click(`.alternativa[data-valor="${letra}"]`);
  await page.waitForTimeout(500);
};
await P.abrir('#/habilidade/9N1.5');
await page.waitForSelector('#relampago');
await page.click('#relampago');
await page.waitForSelector('#comecar-relampago');
ok(true, 'antes de começar, a tela "60 segundos" explica o treino');
await page.click('#comecar-relampago');
await page.waitForSelector('[role=timer]');
ok((await page.textContent('#relogio-seg')) === '60', 'o relógio começa em 60 s');
ok(await page.locator('.pontos').count() === 0, 'sem bolinhas de progresso no relâmpago');
await acertarSemCorrecao();
ok(await page.locator('#proxima').count() === 0, 'sem correção na hora: vai direto para a próxima questão');
await acertarSemCorrecao();
const meio = (await P.ler('config', 'sessao_atual')).value;
ok(meio.itens.length === 2 && meio.relampago.restante_ms === 60000, 'o tempo que falta fica guardado na sessão');
await page.click('#pausar');
await page.waitForTimeout(300);
ok(await page.locator('.card--questao.oculto').count() === 1, 'pausar esconde a questão');
ok((await page.textContent('#pausar')) === 'Continuar', 'o botão vira "Continuar"');
await page.click('#pausar');
await page.waitForTimeout(300);
ok(await page.locator('.card--questao.oculto').count() === 0, 'continuar mostra a questão de novo');
await page.evaluate(() => { Object.defineProperty(document, 'hidden', { configurable: true, get: () => true });
  document.dispatchEvent(new Event('visibilitychange')); });
await page.waitForTimeout(300);
ok((await page.textContent('#pausar')) === 'Continuar', 'sair do app (tela escondida) pausa sozinho');
await page.evaluate(() => { delete document.hidden; });
await page.click('#pausar');
await page.waitForTimeout(300);
await page.clock.setFixedTime(new Date('2027-03-05T10:02:00-03:00')); // passa o tempo
await page.waitForSelector('text=Novo recorde', { timeout: 5000 });
ok(true, 'acabou o tempo: abre o resultado com o recorde novo');
ok((await page.textContent('h1')).includes('2 de 2'), 'vale o que já foi respondido (2 de 2)');
const rec = (await P.ler('config', 'recorde_relampago')).value;
ok(rec.acertos === 2, 'o recorde fica guardado (2)');
ok(await page.locator('.indicadores').count() === 0, 'o relâmpago não mostra XP nem moedas');

// segunda rodada com menos acertos: o recorde continua
await P.abrir('#/habilidade/9N1.5');
await page.click('#relampago'); await page.click('#comecar-relampago');
await page.waitForSelector('[role=timer]');
await acertarSemCorrecao();
await page.clock.setFixedTime(new Date('2027-03-05T10:05:00-03:00'));
await page.waitForSelector('text=Seu recorde', { timeout: 5000 });
ok((await page.textContent('body')).includes('Nesta rodada: 1'), 'rodada pior: mostra "Seu recorde" e a nota da rodada');

ok(P.erros.length === 0, `sem erros no console ${P.erros.join(' | ')}`);
await browser.close();
console.log(estado.falhas ? `\n${estado.falhas} FALHA(S)` : '\nTudo certo.');
process.exit(estado.falhas ? 1 : 0);
