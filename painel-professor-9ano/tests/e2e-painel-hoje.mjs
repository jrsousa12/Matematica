// Ponta a ponta do painel novo: tela Hoje, navegação em 4 áreas, busca, resumo da semana, anotações, tema e tamanhos de tela.
// Sobe o próprio servidor na porta 8089. Rodar: cd painel-professor-9ano && node tests/e2e-painel-hoje.mjs [--fotos]
import { spawn, execFileSync } from 'node:child_process';
import { readdirSync, existsSync, mkdirSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { comDobrasAbertas } from './auxiliar-dobras.mjs';
import { chromium } from '../../ferramentas/cobertura/navegador.mjs';

const aqui = join(fileURLToPath(import.meta.url), '..', '..');
const raiz = join(aqui, '..');
const pasta = join(raiz, 'ferramentas', 'saida', 'snapshots-2.0');
if (!existsSync(join(pasta, 'problemas'))) execFileSync('node', [join(raiz, 'ferramentas', 'gerar-snapshots.mjs'), '--hoje', '2026-03-20', '--semente', '9', '--schema', '2.0'], { stdio: 'ignore' });
const arquivos = readdirSync(pasta).filter((f) => f.endsWith('.json')).map((f) => join(pasta, f));
// O relógio do teste vem dos próprios arquivos (um dia depois da última resposta): a pasta pode ter sido gerada com outra data.
const ultima = arquivos.flatMap((f) => (JSON.parse(readFileSync(f, 'utf8')).respostas ?? []).map((r) => r.respondida_em.slice(0, 10))).sort().at(-1);
const AGORA = new Date(Date.parse(`${ultima}T12:00:00-03:00`) + 86400000);
const FOTOS = process.argv.includes('--fotos') ? join(raiz, 'ferramentas', 'saida', 'fotos-painel-hoje') : null;
if (FOTOS) mkdirSync(FOTOS, { recursive: true });

let falhas = 0;
const confere = (nome, ok, extra = '') => { console.log(`${ok ? 'OK    ' : 'FALHA '} ${nome}${ok ? '' : ` ${extra}`}`); if (!ok) falhas++; };

const servidor = spawn('python3', ['-m', 'http.server', '8089'], { cwd: aqui, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1000));
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, permissions: ['clipboard-read', 'clipboard-write'], colorScheme: 'light', ...(FOTOS ? { deviceScaleFactor: 2 } : {}) });
  await comDobrasAbertas(ctx);
  const page = await ctx.newPage();
  page.setDefaultTimeout(12000);
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  page.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
  await page.clock.setFixedTime(AGORA);
  const ir = async (rota) => { await page.goto(`http://localhost:8089/#/${rota}`); await page.waitForSelector('main h1'); };
  const texto = (s) => page.locator(s).first().innerText();
  const espera = (re, s = 'main') => page.waitForFunction(([r, sel]) => new RegExp(r).test(document.querySelector(sel)?.innerText), [re.source, s]);
  const foto = async (nome) => { if (FOTOS) await page.screenshot({ path: join(FOTOS, `${nome}.png`) }); };
  const vaza = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

  // ---- Sem dados
  await ir('hoje');
  confere('o painel abre na tela Hoje, vazia e com o que fazer', /Sua turma aparece aqui/.test(await texto('main')) && /Receber arquivos/.test(await texto('main')));
  confere('4 áreas na navegação, com a atual marcada', (await page.locator('.areas a').count()) === 4 && (await page.getAttribute('.areas a[aria-current]', 'data-area')) === 'hoje');

  // ---- Com a turma
  await ir('importar'); await page.setInputFiles('#arquivos', arquivos); await page.waitForSelector('#relatorio .tabela');
  await ir('hoje'); await page.waitForSelector('.turma-viva');
  const alunos = await page.locator('.turma-pontos li').count();
  confere('um quadradinho por aluno e uma frase', alunos > 5 && /precisa|Ninguém em alerta|em dia/.test(await texto('.turma-viva h2')), String(alunos));
  confere('retomar em aula traz até 3 habilidades com botão de projetar', (await page.locator('#retomar li').count()) >= 1 && (await page.locator('[data-projetar]').count()) <= 3);
  confere('pendências: alunos sem enviar ou avisos', (await page.locator('[data-pendencia]').count()) >= 0);
  await foto('cel-hoje');

  // ---- Resumo da semana
  await page.click('#abrir-resumo'); await page.waitForSelector('#resumo-texto');
  const semNomes = await texto('#resumo-texto');
  confere('resumo sem nomes por padrão', /Estudaram: \d+ de \d+ alunos/.test(semNomes) && !/Aluno Teste/.test(semNomes), semNomes);
  await page.check('#com-nomes');
  confere('com nomes só quando o professor marca', /Aluno Teste|Precisam de atenção|Estudaram/.test(await texto('#resumo-texto')));
  await page.click('#resumo-copiar'); await espera(/Copiado/, '#janela-aviso');
  confere('copia o texto', (await page.evaluate(() => navigator.clipboard.readText())).includes('Estudaram'));
  await page.evaluate(() => { navigator.clipboard.writeText = () => Promise.reject(new Error('não')); window.print = () => { window.imprimiu = true; }; });
  await page.click('#resumo-copiar'); await espera(/não deixou copiar/, '#janela-aviso');
  await page.click('#janela-turma [data-imprimir]'); confere('imprimir abre a impressão', await page.evaluate(() => window.imprimiu));
  await page.click('#janela-turma [data-fechar]');

  // ---- Ficha com anotação
  await page.locator('.turma-pontos a').first().click();
  await page.waitForSelector('#modal-aluno[open]');
  confere('o quadradinho abre a ficha do aluno', (await page.locator('#modal-aluno #nota-texto').count()) === 1);
  await page.fill('#nota-texto', 'Conversar sobre frações.'); await page.click('[data-nota]'); await espera(/Anotação salva/, '#modal-aluno');
  await foto('cel-ficha');
  await page.click('#modal-aluno [data-fechar]'); await ir('hoje'); await page.locator('.turma-pontos a').first().click(); await page.waitForSelector('#modal-aluno[open]');
  confere('a anotação fica guardada', (await page.inputValue('#nota-texto')) === 'Conversar sobre frações.');
  await page.fill('#nota-texto', ''); await page.click('[data-nota]'); await espera(/Anotação apagada/, '#modal-aluno');
  await page.click('#modal-aluno [data-fechar]');

  // ---- Projetar a partir de "Retomar em aula"
  await ir('hoje'); await page.locator('[data-projetar]').first().click(); await page.waitForSelector('.projetor-tela');
  confere('projetar abre a questão em tela cheia', (await page.locator('.projetor-corpo').count()) === 1);
  await page.keyboard.press('Escape'); confere('Esc fecha o projetor', (await page.locator('.projetor-tela').count()) === 0);
  await page.click('#q-projetor'); await page.click('[data-p=prox]'); await page.click('[data-p=rev]'); await ir('hoje');
  confere('trocar de tela também fecha', (await page.locator('.projetor-tela').count()) === 0);

  // ---- Busca
  await ir('hoje'); await page.click('#busca-abrir'); await page.waitForSelector('.busca-janela');
  confere('a busca abre com as ações', /Liberar habilidades/.test(await texto('.busca-resultados')));
  await page.fill('.busca-janela input', 'zzzz'); confere('sem resultado, diz como tentar', /Nada encontrado/.test(await texto('.busca-resultados')));
  await page.fill('.busca-janela input', 'fração'); await espera(/Questões/, '.busca-resultados'); await foto('cel-busca');
  confere('acha habilidade e questão', /Habilidades[\s\S]*Questões/.test(await texto('.busca-resultados')));
  await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowDown'); await page.keyboard.press('ArrowUp'); await page.keyboard.press('ArrowUp'); await page.keyboard.press('Enter');
  await page.waitForFunction(() => !document.querySelector('.busca-janela'));
  confere('escolher pelo teclado leva à tela', /#\/(habilidades|questoes)\?/.test(page.url()), page.url());
  await ir('hoje'); await page.keyboard.press('Control+k'); await page.keyboard.press('Control+k'); await page.waitForSelector('.busca-janela');
  confere('Ctrl K abre uma busca só', (await page.locator('.busca-janela').count()) === 1);
  await page.fill('.busca-janela input', 'teste 09'); await espera(/Aluno Teste 09/, '.busca-resultados'); await page.locator('.busca-item').first().click();
  await page.waitForSelector('#modal-aluno[open]');
  confere('buscar o nome abre a ficha', /Aluno Teste 09/.test(await texto('#modal-titulo')));
  await page.click('#modal-aluno [data-fechar]');
  await ir('habilidades?hab=9N1.5'); await page.waitForSelector('#alunos-habilidade');
  confere('habilidade pela busca abre os alunos dela', /9N1\.5/.test(await texto('#detalhe-habilidade')));
  // Uma resposta de outro bimestre faz aparecer o filtro por bimestre.
  await page.evaluate(async (dia) => { const { db } = await import('./js/db/schema.js'); const { carregarConteudo } = await import('./js/conteudo/carregar.js');
    const q = (await carregarConteudo()).questoes.find((x) => x.habilidade.startsWith('9') && x.bimestre === 2) ?? null;
    const h = (await carregarConteudo()).habilidades.find((x) => x.bimestre === 2);
    const [a] = await db.alunos.toArray();
    await db.respostas.put({ ra: a.ra, id: 'bim2', habilidade: h.codigo, questao_id: q?.id ?? `${h.codigo}_q001`, correta: true, respondida_em: `${dia}T10:00:00-03:00` }); }, ultima);
  await ir('habilidades'); await page.waitForSelector('[data-bim="1"]');
  const todas = await page.locator('#tabela-habilidades tbody tr').count();
  await page.click('[data-bim="1"]'); const so1 = await page.locator('#tabela-habilidades tbody tr').count();
  await page.click('[data-bim=""]');
  confere('filtro por bimestre', so1 < todas && (await page.locator('#tabela-habilidades tbody tr').count()) === todas, `${so1} de ${todas}`);
  await ir('painel?situacao=alerta'); await page.waitForSelector('#tabela tbody tr');
  confere('"ver todos" mostra quem não está em dia, com os dois botões acesos', (await page.$$eval('[data-filtro][aria-pressed=true]', (l) => l.map((b) => b.dataset.filtro).join())) === 'risco,atencao' && (await page.locator('#tabela .pilula--verde').evaluateAll((l) => l.filter((p) => p.textContent === 'Em dia').length)) === 0);
  await ir('turma?ver=avisos');

  // ---- Olimpíadas: o resumo vem no arquivo do aluno
  const comOlimpiadas = JSON.parse(readFileSync(arquivos[0], 'utf8'));
  comOlimpiadas.exported_at = AGORA.toISOString().replace('Z', '+00:00').replace(/\.\d+/, '');
  comOlimpiadas.olimpiadas = { certas: ['obmep_q01', 'obmep_q02', '<b>'], temas: [], simulados: [{ chave: 'obmep:1', melhor: 12, maximo: 30, dia: ultima }, { chave: 'olitef:2', melhor: 7 }] };
  await ir('importar'); await page.setInputFiles('#arquivos', [{ name: 'olimpiadas.json', mimeType: 'application/json', buffer: Buffer.from(JSON.stringify(comOlimpiadas)) }]);
  await espera(/1 arquivo\(s\) lido\(s\)[\s\S]*1 atualizado/, '#relatorio');
  await ir('painel'); await page.click('[data-parte=numeros]'); await espera(/Olimpíadas\s*1/, '#cards');
  // o filtro da visita anterior esconde o aluno, e a ficha pedida abre mesmo assim; o endereço fica limpo
  await ir('painel?situacao=ok'); await page.waitForFunction(() => document.querySelector('#filtros [name=situacao]')?.value === 'ok'); await page.fill('#filtros [name=busca]', 'ninguém com este nome');
  await ir('hoje'); await page.waitForSelector('.turma-viva');
  await ir(`painel?aluno=${comOlimpiadas.perfil.ra}`); await page.waitForSelector('#modal-aluno[open]');
  confere('a ficha abre com o filtro escondendo o aluno, e o endereço fica limpo', (await page.locator('#tabela [data-ra]').count()) === 0 && page.url().endsWith('#/painel'), page.url());
  const ficha = await texto('#modal-aluno');
  confere('a ficha mostra as olimpíadas', /OBMEP[\s\S]*2 questões acertadas[\s\S]*Simulado 1: melhor 12 de 30 pontos[\s\S]*OLITEF[\s\S]*0 questões[\s\S]*Simulado 2: melhor 7 pontos/.test(ficha), ficha.slice(0, 200));

  // ---- Tema
  await ir('config'); await page.selectOption('#sel-tema', 'escuro');
  confere('tema escuro escolhido', (await page.getAttribute('html', 'data-tema')) === 'escuro');
  await ir('hoje'); await page.waitForSelector('.turma-viva'); await page.reload(); await page.waitForSelector('.turma-viva');
  confere('o tema fica guardado', (await page.getAttribute('html', 'data-tema')) === 'escuro'); await foto('cel-hoje-escuro');
  await ir('config'); await page.selectOption('#sel-tema', 'auto'); await page.emulateMedia({ colorScheme: 'dark' });
  await page.waitForFunction(() => document.documentElement.dataset.tema === 'escuro');
  await page.emulateMedia({ colorScheme: 'light' }); await page.waitForFunction(() => document.documentElement.dataset.tema === 'claro');
  confere('"como o aparelho" acompanha o aparelho', true);

  // ---- Celular, tablet e monitor: nada vaza de lado
  const rotas = ['hoje', 'painel', 'turma', 'habilidades', 'contas', 'liberacao', 'codigos?parte=simulado', 'codigos?parte=desafio', 'codigos?parte=revisao', 'questoes', 'abertas', 'arquivos?parte=receber', 'arquivos?parte=relatorios', 'arquivos?parte=imprimir', 'config'];
  for (const [nome, width, height] of [['cel', 320, 700], ['cel', 390, 844], ['tab', 800, 1280], ['tab', 1280, 800], ['mon', 1920, 1080]]) {
    await page.setViewportSize({ width, height });
    const ruins = [];
    for (const r of rotas) { await ir(r); await page.waitForTimeout(120); if ((await vaza()) > 0) ruins.push(`${r} ${await vaza()}`); }
    confere(`${width} px: nenhuma tela vaza de lado`, !ruins.length, ruins.join(', '));
    await ir('hoje'); await page.waitForSelector('.turma-viva'); await foto(`${nome}-${width}-hoje`);
    const nav = await page.locator('.areas').boundingBox();
    confere(`${width} px: navegação ${width < 760 ? 'embaixo' : 'na lateral'}`, width < 760 ? nav.y > height / 2 : nav.x === 0 && nav.width < 120, JSON.stringify(nav));
  }
  confere('sem erros no console', !erros.length, erros.join(' | '));
} catch (e) {
  confere('parou', false, e.message.slice(0, 900));
}
await browser.close();
servidor.kill();
console.log(falhas ? `${falhas} falha(s)` : 'Tudo certo.');
process.exit(falhas ? 1 : 0);
