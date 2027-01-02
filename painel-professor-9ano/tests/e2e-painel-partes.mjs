// Ponta a ponta da organização de 2027 do painel: 11 telas, endereços antigos, partes de tela (Alunos, Códigos, Arquivos),
// cartões que abrem e fecham, lista curta de alunos no celular e nada saindo da tela.
// Sobe o próprio servidor na porta 8091. Rodar: cd painel-professor-9ano && node tests/e2e-painel-partes.mjs [--fotos]
import { spawn, execFileSync } from 'node:child_process';
import { readdirSync, existsSync, mkdirSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { chromium } from '../../ferramentas/cobertura/navegador.mjs';

const aqui = join(fileURLToPath(import.meta.url), '..', '..');
const raiz = join(aqui, '..');
const pasta = join(raiz, 'ferramentas', 'saida', 'snapshots-2.0');
if (!existsSync(join(pasta, 'problemas'))) execFileSync('node', [join(raiz, 'ferramentas', 'gerar-snapshots.mjs'), '--hoje', '2026-03-20', '--semente', '9', '--schema', '2.0'], { stdio: 'ignore' });
const arquivos = readdirSync(pasta).filter((f) => f.endsWith('.json')).map((f) => join(pasta, f));
const FOTOS = process.argv.includes('--fotos') ? join(raiz, 'ferramentas', 'saida', 'fotos-painel-partes') : null;
if (FOTOS) mkdirSync(FOTOS, { recursive: true });

let falhas = 0;
const confere = (nome, ok, extra = '') => { console.log(`${ok ? 'OK    ' : 'FALHA '} ${nome}${ok ? '' : ` ${extra}`}`); if (!ok) falhas++; };
const servidor = spawn('python3', ['-m', 'http.server', '8091'], { cwd: aqui, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1000));
const browser = await chromium.launch();
try {
  const ctx = await browser.newContext({ viewport: { width: 390, height: 844 }, hasTouch: true, serviceWorkers: 'block', colorScheme: 'light', ...(FOTOS ? { deviceScaleFactor: 2 } : {}) });
  const page = await ctx.newPage();
  page.setDefaultTimeout(12000);
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  page.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
  await page.clock.setFixedTime(new Date('2026-03-21T12:00:00-03:00'));
  // Espera a tela nova entrar no lugar da anterior (trocar só o que vem depois do # não recarrega a página).
  const ir = async (rota) => {
    await page.evaluate(() => document.querySelector('main')?.firstElementChild?.setAttribute('data-velha', ''));
    await page.goto(`http://localhost:8091/#/${rota}`); await page.waitForSelector('main > :not([data-velha]) h1', { state: 'attached' });
  };
  const texto = (s) => page.locator(s).innerText();
  const acesa = () => page.$$eval('.partes [aria-pressed=true]', (l) => l.map((b) => b.textContent).join());
  const foto = async (nome) => { if (FOTOS) for (const c of ['light', 'dark']) { await page.emulateMedia({ colorScheme: c }); await page.waitForTimeout(150); await page.screenshot({ path: join(FOTOS, `${nome}-${c}.png`), fullPage: true }); } };
  const vaza = () => page.evaluate(() => document.documentElement.scrollWidth - innerWidth);

  // ---- Sem alunos: Alunos e Relatórios dizem onde receber
  await ir('painel'); await page.click('main a[href="#/arquivos"]'); await page.waitForSelector('#dropzone');
  confere('sem alunos, o link leva a Arquivos, na parte Receber', await acesa() === 'Receber' && await texto('main h1') === 'Arquivos');
  await page.click('[data-parte=relatorios]'); await page.waitForFunction(() => /Ainda não há alunos/.test(document.querySelector('#parte').textContent));
  confere('a parte vai para o endereço', page.url().endsWith('#/arquivos?parte=relatorios'), page.url());
  await page.click('[data-parte=relatorios]'); confere('tocar na parte já aberta não muda nada', await acesa() === 'Relatórios');
  await page.reload(); await page.waitForSelector('#parte section'); confere('recarregar volta à mesma parte', await acesa() === 'Relatórios');
  // dois toques seguidos: vale o último, mesmo que a primeira parte termine de montar depois
  await page.evaluate(() => { document.querySelector('[data-parte=receber]').click(); document.querySelector('[data-parte=imprimir]').click(); });
  await page.waitForSelector('.lista-documentos'); await page.waitForTimeout(400);
  confere('dois toques seguidos: fica a última parte', await page.locator('#dropzone').count() === 0 && await acesa() === 'Imprimir');
  await ir('arquivos?parte=nada'); await page.waitForSelector('#dropzone'); confere('parte desconhecida abre a primeira', await acesa() === 'Receber');
  await page.setInputFiles('#arquivos', arquivos); await page.waitForSelector('#relatorio .tabela');

  // ---- Endereços antigos
  const destinos = [];
  for (const antigo of ['simulados', 'revisao', 'importar', 'exportar', 'documentos']) { await ir(antigo); await page.waitForFunction((t) => document.querySelector('.partes [aria-pressed=true]')?.dataset.parte === t, { simulados: 'simulado', revisao: 'revisao', importar: 'receber', exportar: 'relatorios', documentos: 'imprimir' }[antigo]); destinos.push(`${await texto('main h1')} ${await acesa()}`); }
  confere('os 5 endereços antigos abrem na parte certa', destinos.join() === 'Códigos Simulado,Códigos Revisão,Arquivos Receber,Arquivos Relatórios,Arquivos Imprimir', destinos.join());

  // ---- Fileira de telas: todas à vista, com altura de toque
  for (const width of [390, 360]) {
    await page.setViewportSize({ width, height: 800 });
    for (const [rota, nomes] of [['painel', 'Alunos,Habilidades,Contas,Chamada'], ['liberacao', 'Liberar,Códigos,Questões,Abertas'], ['arquivos', 'Arquivos,Configurações']]) {
      await ir(rota);
      const f = await page.locator('.abas').evaluate((e) => ({ nomes: [...e.querySelectorAll('a')].filter((a) => a.offsetWidth).map((a) => a.textContent).join(), sobra: e.scrollWidth - e.clientWidth, alto: Math.min(...[...e.querySelectorAll('a')].filter((a) => a.offsetWidth).map((a) => a.offsetHeight)) }));
      confere(`${width} px, ${rota}: todas as telas da área aparecem de uma vez`, f.nomes === nomes && f.sobra <= 0 && f.alto >= 44, JSON.stringify(f));
    }
  }

  // ---- Alunos no celular: linha curta, a linha inteira abre a ficha
  await page.setViewportSize({ width: 390, height: 844 }); await ir('painel'); await page.waitForSelector('#tabela tbody tr');
  const linha = page.locator('#tabela tbody tr').first(), caixa = await linha.boundingBox();
  confere('a linha do aluno é baixa e mostra nome, situação, motivo e acerto', caixa.height < 110 && /^Aluno Teste \d+\s+(Precisa de você|Acompanhar|Em dia)/.test(await linha.innerText()) && /acerta \d+%|sem respostas/.test(await linha.innerText()), `${caixa.height} ${await linha.innerText()}`);
  confere('código, uso e mapa das habilidades ficam para a ficha', !/Código|adesão|Atual:/.test(await texto('#tabela')));
  await page.click('[data-filtro=ok]');
  confere('quem está em dia mostra o último envio', /Último envio em \d\d\/\d\d\/\d{4}/.test(await linha.innerText()), await linha.innerText());
  await page.click('[data-filtro=todos]'); await foto('alunos');
  confere('a lista inteira cabe em poucas telas', await page.evaluate(() => document.documentElement.scrollHeight / innerHeight) < 4);
  const nome = await linha.locator('.link-aluno').innerText(), onde = await linha.boundingBox();
  await page.touchscreen.tap(onde.x + onde.width - 12, onde.y + onde.height - 8); await page.waitForSelector('#modal-aluno[open]');
  confere('tocar no canto da linha abre a ficha desse aluno', (await texto('#modal-titulo')).includes(nome)); await page.click('#modal-aluno [data-fechar]');
  confere('a dobra dos filtros diz o que está valendo', await texto('#resumo-filtros') === 'desde o início, quem precisa primeiro' && !(await page.isVisible('select[name=tipo]')));
  await page.click('.mais-filtros summary'); await page.selectOption('select[name=ordem]', 'nome'); confere('e muda junto', /, nome$/.test(await texto('#resumo-filtros')));
  await page.selectOption('select[name=ordem]', 'risco');
  await page.click('[data-parte=numeros]'); await page.waitForSelector('#cards .resumo');
  confere('Números da turma: cartões, medalhas, gráfico e nota, sem a lista', /Alunos ativos[\s\S]*Medalhas da turma[\s\S]*Acerto por semana[\s\S]*Nota de participação/.test(await texto('main')) && !(await page.isVisible('#tabela'))); await foto('numeros');
  await ir('hoje'); await ir('painel'); await page.waitForSelector('#cards .resumo'); confere('voltar a Alunos mantém a parte', await acesa() === 'Números da turma');
  await ir('hoje'); await page.click('a:text("Ver todos")'); await page.waitForSelector('#tabela tbody tr'); confere('"Ver todos", na tela Hoje, abre a Lista', await acesa() === 'Lista');
  await ir('painel?situacao=nada'); confere('situação desconhecida no endereço não muda o filtro', await page.locator('[data-filtro][aria-pressed=true]').count() === 2);

  // ---- Códigos: um por tipo, sem habilidade avisa e abre a lista; a lista única traz os três, o mais novo em cima
  await ir('codigos'); confere('sem códigos, a lista explica', /Nenhum código criado ainda/.test(await texto('#lista-codigos')));
  for (const [tipo, campo, aviso] of [['simulado', 'hab', '#aviso-simulado'], ['desafio', 'hab-desafio', '#aviso-desafio']]) {
    await page.click(`[data-parte=${tipo}]`); const form = `#form-${tipo}`;
    confere(`${tipo}: habilidades dobradas, com todas do bimestre marcadas`, /todas as \d+ do bimestre/.test(await texto(`${form} [data-resumo-habs]`)) && !(await page.isVisible(`${form} .opcao`)));
    await page.click(`${form} .escolher-habs summary`); const caixas = page.locator(`input[name=${campo}]:checked`);
    await caixas.first().uncheck(); confere(`${tipo}: o resumo conta as marcadas`, /^\d+ de \d+ do bimestre$/.test(await texto(`${form} [data-resumo-habs]`)));
    while (await caixas.count()) await caixas.first().uncheck();
    await page.click(`${form} .escolher-habs summary`); await page.click(`${form} [type=submit]`);
    confere(`${tipo}: sem habilidade, avisa e abre a lista`, /Escolha ao menos uma/.test(await texto(aviso)) && await page.isVisible(`${form} .opcao`));
    await page.selectOption(`${form} [name=bimestre]`, '2'); confere(`${tipo}: trocar o bimestre marca todas de novo`, /todas as/.test(await texto(`${form} [data-resumo-habs]`)));
    await page.selectOption(`${form} [name=quantidade]`, '10'); await page.clock.setFixedTime(new Date(`2026-03-21T12:0${tipo === 'simulado' ? 1 : 2}:00-03:00`));
    await page.click(`${form} [type=submit]`); await page.waitForSelector(`#lista-codigos [data-tipo=${tipo}]`);
  }
  await page.click('[data-parte=revisao]'); await page.check('input[name=hab-revisao][value="9N1.1"]'); await page.clock.setFixedTime(new Date('2026-03-21T12:03:00-03:00'));
  await page.click('#form-revisao [type=submit]'); await page.waitForSelector('#projecao .projecao');
  confere('o código da revisão cabe em uma linha no celular', await page.locator('#codigo-revisao').evaluate((e) => e.getBoundingClientRect().height < 70 && e.scrollWidth <= e.clientWidth + 1));
  confere('a lista única traz os três, o mais novo em cima', (await page.$$eval('.codigo-feito', (l) => l.map((x) => x.dataset.tipo).join())) === 'revisao,desafio,simulado'); await foto('codigos');
  await page.click('[data-tipo=simulado] [data-acao=prova]'); await page.waitForSelector('#prova');
  confere('uma saída por vez: a prova entra no lugar da projeção', await page.locator('#saida > *').count() === 1);
  await page.click('[data-tipo=desafio] [data-acao=resultados]'); await page.waitForSelector('#resultado-desafios');
  await page.waitForTimeout(200); confere('o topo fixo não cobre o começo do resultado', await page.evaluate(() => document.querySelector('#resultado-desafios').getBoundingClientRect().top >= document.querySelector('.topo').getBoundingClientRect().bottom));
  confere('os resultados do desafio trazem os 24 alunos', await page.locator('#resultado-desafio tbody tr').count() === 24);

  // ---- Liberar: o de toda semana à vista, o resto dobrado, com resumo que acompanha
  await ir('liberacao'); const resumo = (id) => texto(`#${id} > summary small`);
  confere('nada aberto: sem a dobra das datas', await page.isVisible('#nada-aberto') && !(await page.isVisible('#dobra-abertas')) && await resumo('dobra-provas') === 'Nenhuma data marcada');
  await page.selectOption('#ate', '1'); await page.waitForFunction((t) => document.querySelector('#quantas-abertas').textContent === t, '1 habilidade aberta'); confere('uma habilidade aberta', await texto('#quantas-abertas') === '1 habilidade aberta');
  await page.selectOption('#ate', '5'); await page.waitForFunction((t) => document.querySelector('#quantas-abertas').textContent === t, '5 habilidades abertas'); confere('cinco abertas, com as datas dobradas', await texto('#quantas-abertas') === '5 habilidades abertas' && !(await page.isVisible('#abertas')));
  await page.click('#dobra-abertas summary'); await page.fill('#abertas [data-codigo]', '2026-03-01'); await page.dispatchEvent('#abertas [data-codigo]', 'change');
  await page.waitForTimeout(200); confere('mudar uma data não fecha a dobra', await page.isVisible('#abertas')); await foto('liberar');
  await page.click('#dobra-provas summary'); await page.fill('[data-prova=b1]', '2026-04-10'); await page.dispatchEvent('[data-prova=b1]', 'change');
  await page.waitForFunction(() => document.querySelector('#dobra-provas small').textContent === '1 data marcada');
  await page.click('#dobra-pausas summary'); await page.fill('#nova-pausa [name=nome]', 'Recesso'); await page.fill('#nova-pausa [name=de]', '2026-07-13'); await page.click('#nova-pausa button');
  await page.waitForFunction(() => document.querySelector('#dobra-pausas small').textContent === '1 pausa cadastrada'); confere('os resumos das dobras acompanham', /\d+ no último envio|Ninguém/.test(await resumo('dobra-atrasados')));

  // ---- Chamada e Configurações: dobras fechadas, abertas pelo teclado, com resumo que acompanha
  await ir('turma'); confere('Chamada: a senha esquecida fica dobrada, logo abaixo do título', await page.evaluate(() => document.querySelector('main h1').nextElementSibling.id === 'cartao-senha-esquecida' && !document.querySelector('#cartao-senha-esquecida').open));
  await page.focus('#cartao-senha-esquecida summary'); await page.keyboard.press('Enter'); confere('abre pelo teclado', await page.isVisible('#cartao-senha-esquecida [name=ra]'));
  await ir('config'); confere('Configurações começa toda dobrada, em uma tela', await page.evaluate(() => [...document.querySelectorAll('.dobra')].every((d) => !d.open)) && await page.evaluate(() => document.documentElement.scrollHeight) <= 900); await foto('config');
  confere('os assuntos, na ordem', (await page.$$eval('.dobra h2', (l) => l.map((h) => h.textContent).join())) === 'Turma e metas,Cópia de segurança,Aparência,PIN do painel,Limpar este computador');
  await page.click('#cartao-aparencia summary'); await page.selectOption('#sel-tema', 'escuro'); confere('o resumo da Aparência acompanha', await resumo('cartao-aparencia') === 'Tema: escuro'); await page.selectOption('#sel-tema', 'auto');
  await page.click('#cartao-turma summary'); await page.fill('[name=turma_nome]', '9º <b>C</b>'); await page.click('#form-config [type=submit]'); await page.waitForFunction(() => /salvas/.test(document.querySelector('#aviso-config').textContent));
  confere('o resumo da Turma acompanha, e código HTML aparece como texto', (await resumo('cartao-turma')).startsWith('9º <b>C</b> · ')); await ir('hoje'); await ir('config'); confere('também depois de sair e voltar', (await resumo('cartao-turma')).startsWith('9º <b>C</b> · '));
  await page.click('#cartao-pin summary'); await page.fill('#novo-pin', '2468'); await page.click('#salvar-pin'); await page.waitForFunction(() => /^Ligado/.test(document.querySelector('#cartao-pin small').textContent)); confere('o resumo do PIN acompanha', true);

  // ---- Nenhuma tabela cortada nem tela que vaza, com tudo aberto
  for (const width of [390, 280]) {
    await page.setViewportSize({ width, height: 844 }); const ruins = [];
    for (const r of ['painel', 'habilidades', 'contas', 'turma', 'liberacao', 'codigos?parte=simulado', 'codigos?parte=desafio', 'codigos?parte=revisao', 'arquivos?parte=receber', 'arquivos?parte=relatorios', 'arquivos?parte=imprimir', 'config']) {
      await ir(r); await page.waitForTimeout(150); await page.evaluate(() => document.querySelectorAll('.dobra, .escolher-habs, .mais-filtros').forEach((d) => { d.open = true; }));
      if (await vaza() > 0) ruins.push(`${r} ${await vaza()}`);
    }
    confere(`${width} px: nenhuma tela vaza de lado com tudo aberto`, !ruins.length, ruins.join(', '));
  }
  await page.setViewportSize({ width: 390, height: 844 }); await ir('habilidades'); await page.selectOption('#filtro-distratores', 'todas'); await page.waitForSelector('#tabela-distratores td');
  confere('a tabela das questões que confundem cabe no celular', await page.locator('#lista-distratores .tabela-rolagem').evaluate((e) => e.scrollWidth <= e.clientWidth + 1)); await foto('habilidades');

  // ---- Computador: tabela completa
  await page.setViewportSize({ width: 1280, height: 900 }); await ir('painel'); await page.click('[data-filtro=todos]');
  confere('no computador a tabela tem as 8 colunas', (await page.$$eval('#tabela th', (l) => l.filter((t) => t.offsetWidth > 1).map((t) => t.textContent).join())).endsWith('Acerto,Dias seguidos,Último envio,Habilidades') && /Código \d+/.test(await texto('#tabela')) && !/acerta/.test(await texto('#tabela'))); await foto('mon-alunos');
  await ir('codigos'); confere('os cartões de Códigos não ficam colados', await page.evaluate(() => { const [a, b] = document.querySelectorAll('main section.cartao'); return b.getBoundingClientRect().top - a.getBoundingClientRect().bottom >= 12; }));
  await foto('mon-codigos'); await ir('liberacao'); await foto('mon-liberar');
  confere('sem erros no console', !erros.length, erros.join(' | '));
} catch (e) { confere('parou', false, e.stack.slice(0, 900)); }
await browser.close();
servidor.kill();
console.log(falhas ? `${falhas} falha(s)` : 'Tudo certo.');
process.exit(falhas ? 1 : 0);
