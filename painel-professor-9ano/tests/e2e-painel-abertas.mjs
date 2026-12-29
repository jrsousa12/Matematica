// Ponta a ponta da aba Abertas (F10.4): ler, marcar, comentar, devolver pela nuvem (regras de verdade no emulador), aluno
// só por arquivo, internet que cai, correção feita em outro computador, resposta nova e aluno apagado.
// As atividades são do próprio teste (a lista publicada fica vazia até o professor aprovar).
// Uso: node tests/e2e-painel-abertas.mjs [--fotos] (porta 8127; precisa de Java; fotos em ferramentas/saida/fotos-painel-abertas/)
import { readFileSync } from 'node:fs';
import { subirPainel } from './auxiliar-painel-nuvem.mjs';

const { N, ok, ctx, page, comProjeto, lerColecao, texto, espera, linha, rota, abrir, foto, receber, enviar, gravar, DONO, irGoogle, doBanco, semErros, parou, fim }
  = await subirPainel({ porta: 8127, emulador: 8189, fotos: 'fotos-painel-abertas' });
const ID = '9N2.3_a01', T = 'turmas/9A-2027/alunos';
const LISTA = JSON.parse(readFileSync(new URL('../../conteudo-2027/rascunho/abertas-piloto.json', import.meta.url)));
const hora = (h, d = 0) => { const x = new Date(Date.now() - d * 86400000 - 3 * 3600000).toISOString().slice(0, 10); return `${x}T${h}:00-03:00`; };
const escreveu = (...envios) => (s) => { s.abertas = envios.map(([t, h]) => ({ atividade: ID, texto: t, enviada_em: h })); };
const card = (nome) => page.locator('.ab-lista article', { hasText: nome });
const situacao = (nome) => card(nome).locator('.pilula').innerText();
const correcao = async (n) => (await fetchDoc(`${T}/${n}/correcoes/${ID}`))?.fields;
const fetchDoc = async (c) => { const r = await fetch(`http://127.0.0.1:${process.env.EMULADOR_PORTA}/v1/projects/demo-mat9/databases/(default)/documents/${c}`, { headers: { Authorization: `Bearer ${DONO}` } }); return r.ok ? r.json() : null; };
const irAba = async () => { await rota('abertas'); await page.waitForSelector('.ab-resumo'); };

try {
  // ---------- Nada publicado
  await ctx.route('**/js/data/2027/abertas.json', (r) => r.fulfill({ contentType: 'application/json', body: '[]' }));
  await abrir('abertas'); ok(/Nenhuma atividade publicada ainda/.test(await texto('main')), 'sem atividade publicada, a aba explica');
  await ctx.route('**/js/data/2027/abertas.json', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(LISTA) }));
  await abrir('abertas'); ok(/Nenhuma resposta ainda/.test(await texto('main')) && await page.locator('#sel-aberta option').count() === LISTA.length, 'sem respostas, a lista fica vazia');

  // ---------- Sem nuvem: aluno que manda arquivo
  await abrir(); await page.fill('#chamada', '1 Ana Lima\n2 Bia Souza\n3 Caio Reis'); await page.click('#salvar-lista'); await page.waitForSelector('#mudar-lista');
  await rota('importar'); await page.waitForSelector('#dropzone');
  const arq = JSON.parse(readFileSync(new URL('exemplo-2.0.json', import.meta.url), 'utf8')); arq.perfil.ra = '700003'; arq.perfil.nome = 'Caio Reis';
  escreveu(['Não voltou <img src=x onerror=alert(1)>', hora('08:05', 1)])(arq);
  await page.setInputFiles('#arquivos', { name: 'caio.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(arq)) }); await page.waitForSelector('#relatorio .tabela');
  await irAba(); ok(await page.inputValue('#sel-aberta') === ID, 'abre na atividade que tem o que corrigir');
  ok(await card('Caio').locator('.ab-txt img').count() === 0 && /ontem, às 08h05/.test(await card('Caio').innerText()), 'o texto do aluno aparece como texto');
  ok(await card('Caio').locator('[data-devolver]').isDisabled() && /Guardar a correção/.test(await card('Caio').innerText()), 'sem marca não guarda; sem nuvem o botão é "Guardar a correção"');
  await card('Caio').locator('[data-marca=parte]').click(); await card('Caio').locator('[data-devolver]').click();
  await page.waitForSelector('[data-mudar]'); ok(/comente na aula/.test(await card('Caio').innerText()) && await situacao('Caio') === 'Em parte', 'guardada, com o lembrete de comentar na aula');
  ok(/Seu comentário: nenhum/.test(await card('Caio').innerText()), 'sem comentário: diz "nenhum"');

  // ---------- Com a nuvem
  await ctx.route('**/js/nuvem/config.js', comProjeto); N.conta = 'prof1'; await abrir(); await irGoogle(); await espera(/Recebido hoje/);
  await enviar(1, '700001', escreveu(['Está certa porque subiu 10% e desceu 10%.', hora('00:01')]));
  await enviar(2, '700002', escreveu(['10% de 220 = 22', hora('00:02')])); await receber(); await espera(/2 alunos com novidade/);
  await irAba(); ok(/3 de 3 enviaram · 2 para corrigir/.test(await texto('main')), 'resumo de quem enviou'); await foto('1-lista');
  ok(/^Ana/.test(await page.locator('.ab-lista article').first().innerText()), 'primeiro o que falta corrigir, do mais antigo');
  await page.click('.ab-gab summary'); ok(/R\$ 198/.test(await texto('.ab-gab')), 'a resposta esperada abre');
  const ana = card('Ana');
  await ana.locator('.ab-cab').click(); // toque fora dos botões não faz nada
  await ana.locator('textarea').fill('Quase!'); await ana.locator('[data-marca=ainda]').click(); await ana.locator('[data-marca=parte]').click();
  await ana.locator('[data-pronto]').first().click(); await ana.locator('[data-pronto]').first().click();
  ok(await ana.locator('textarea').inputValue() === 'Quase! Confira: 10% de quanto?', 'o comentário pronto entra uma vez só, depois do que foi escrito');
  await ana.locator('textarea').fill('x'.repeat(290)); await ana.locator('[data-pronto]').first().click(); ok((await ana.locator('textarea').inputValue()).length === 290, 'não passa de 300 letras');
  await ana.locator('textarea').fill('Confira: 10% de quanto?'); await foto('2-corrigindo');
  await ana.locator('[data-devolver]').click(); await espera(/Devolvida ao aluno/);
  ok((await correcao(1)).marca.stringValue === 'parte' && (await correcao(1)).resposta_em.stringValue === hora('00:01'), 'a correção chegou à nuvem, ligada ao envio certo');
  ok(/Correção de Ana Lima devolvida/.test(await page.locator('#ab-recado').textContent()) && await page.evaluate(() => 'mudar' in document.activeElement.dataset), 'o leitor de tela é avisado e o foco continua no cartão');
  await card('Ana').locator('[data-mudar]').click(); ok(await ana.locator('textarea').inputValue() === 'Confira: 10% de quanto?', 'mudar a correção traz o que estava');
  await ana.locator('[data-marca=certo]').click(); await ana.locator('[data-devolver]').click(); await page.waitForSelector('article .pilula--verde'); ok((await correcao(1)).marca.stringValue === 'certo', 'a correção mudada foi por cima');

  // Internet que cai: fica guardada e vai no próximo recebimento
  N.falha = () => 'cai'; await card('Bia').locator('[data-marca=ainda]').click(); await card('Bia').locator('[data-devolver]').click(); await espera(/Guardada\. Vai ao aluno/); ok(await correcao(2) === undefined, 'sem internet: guardada aqui'); await foto('3-guardada');
  N.falha = null; await rota('turma'); await page.waitForSelector('[data-nuvem=receber]'); await receber(); ok((await correcao(2)).marca.stringValue === 'ainda', 'voltou a internet: foi sozinha no recebimento');
  // Outro computador corrigiu; Ana mandou a segunda resposta com a aba aberta
  await page.evaluate(async () => { const { db } = await import('./js/db/schema.js'); await db.correcoes.clear(); });
  await irAba(); ok(await situacao('Bia') === 'Para corrigir', 'computador sem as correções: aparece para corrigir');
  await gravar(DONO, [`${T}/2/correcoes/9N1.5_a01`, { marca: 'xx', comentario: 'x', resposta_em: 'x', corrigida_em: new Date() }]);
  await page.waitForTimeout(3100); await enviar(1, '700001', escreveu(['Está certa porque subiu 10% e desceu 10%.', hora('00:01')], ['Não: 220 − 22 = 198', hora('00:09')]));
  const receberDaqui = () => page.evaluate(async () => (await import('./js/nuvem/receber.js')).receber());
  await card('Bia').locator('textarea').focus(); await receberDaqui(); await page.waitForTimeout(300); ok(await situacao('Bia') === 'Para corrigir', 'digitando, a lista não muda debaixo da mão');
  await page.evaluate(() => document.activeElement.blur()); await receberDaqui(); await page.waitForFunction(() => /2ª resposta/.test(document.querySelector('main').innerText));
  ok(await situacao('Bia') === 'Ainda não' && await situacao('Ana') === 'Para corrigir', 'chegaram a correção do outro computador e a segunda resposta');
  ok(!(await doBanco('correcoes')).some((c) => c.marca === 'xx'), 'correção com defeito na nuvem é ignorada');
  await page.selectOption('#sel-aberta', '9N1.5_a01'); ok(/Nenhuma resposta ainda/.test(await texto('#ab-lista')), 'trocar de atividade troca a lista');
  await rota('questoes'); await page.waitForSelector('.questao-professor'); await receberDaqui(); ok(true, 'fora da aba, o recebimento não mexe nela');

  // Um aluno que a nuvem recusa não segura os outros; defeito inesperado aparece no console, sem travar a tela
  N.falha = (u, corpo) => (/commit/.test(u) && /alunos\/1\/correcoes/.test(corpo) ? { status: 403 } : null);
  await irAba(); await page.selectOption('#sel-aberta', ID); await card('Ana').locator('[data-marca=certo]').click(); await card('Ana').locator('[data-devolver]').click(); await espera(/Guardada\. Vai ao aluno/); N.falha = null;
  ok(await page.evaluate(async () => { const { db } = await import('./js/db/schema.js'); const d = db.nuvem_alunos.toArray; let n = 0; db.nuvem_alunos.toArray = () => { if (!n++) throw new Error('defeito de propósito'); return d.call(db.nuvem_alunos); }; const erro = console.error; let viu = ''; console.error = (e) => { viu = e.message; }; const r = await (await import('./js/nuvem/correcoes.js')).devolver(); console.error = erro; delete db.nuvem_alunos.toArray; return viu === 'defeito de propósito' && r === false; }), 'defeito no banco não trava');

  // Ficha do aluno, e apagar leva as correções
  await rota('painel'); await page.waitForSelector('#tabela .link-aluno'); await page.locator('.link-aluno', { hasText: 'Bia' }).click(); await page.waitForSelector('#modal-aluno[open]');
  ok(/Atividades abertas[\s\S]*9N2\.3_a01[\s\S]*Ainda não[\s\S]*10% de 220 = 22/.test(await texto('#modal-aluno')), 'a ficha mostra a atividade e a situação'); await page.keyboard.press('Escape');
  // Correção mudada em outro computador, sem nada da Bia por corrigir aqui
  await irAba(); await page.selectOption('#sel-aberta', ID); await page.waitForTimeout(3100); await receberDaqui();
  await gravar(DONO, [`${T}/2/correcoes/${ID}`, { marca: 'parte', comentario: 'mudei', resposta_em: hora('00:02'), corrigida_em: new Date() }]);
  await receberDaqui(); await page.waitForFunction(() => /mudei/.test(document.querySelector('main').innerText)); ok(await situacao('Bia') === 'Em parte', 'correção mudada em outro computador chega aqui');
  // Resposta nova no meio de "Mudar a correção", com a internet caindo só na hora das correções
  await card('Bia').locator('[data-mudar]').click(); await card('Bia').locator('textarea').focus(); await enviar(2, '700002', escreveu(['10% de 220 = 22', hora('00:02')], ['Agora: 198', hora('00:10')]));
  N.falha = (u, corpo) => (/correcoes/.test(corpo) ? 'cai' : null); await receberDaqui(); N.falha = null;
  ok((await doBanco('config')).find((c) => c.key === 'nuvem_turma').value.novidades.includes('Bia Souza'), 'a internet caiu nas correções: a novidade ficou registrada');
  await card('Bia').locator('[data-devolver]').click(); await page.waitForFunction(() => /resposta nova de Bia/.test(document.querySelector('#ab-recado').textContent));
  ok(await situacao('Bia') === 'Para corrigir' && await page.evaluate(() => document.activeElement.tagName === 'TEXTAREA'), 'chegou resposta nova no meio: avisa e o cartão volta para corrigir');
  await rota('turma'); await linha('Bia').locator('[data-aluno]').click(); await page.click('#janela-turma [data-faz=apagar]'); await page.click('#janela-turma [data-faz=sim]'); await espera(/Dados de Bia Souza apagados/);
  ok((await lerColecao(`${T}/2/correcoes`)).length === 0 && !(await doBanco('correcoes')).some((c) => c.ra === '700002'), 'apagar o aluno apaga as correções, aqui e na nuvem');
  semErros();
} catch (e) { await parou(e, 'e2e-painel-abertas'); }
await fim();
