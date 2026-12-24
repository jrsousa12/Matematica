// Teste de ponta a ponta do painel (Playwright). Sobe o próprio servidor na porta 8081.
// Rodar: cd painel-professor-9ano && node tests/e2e-painel.mjs
import { spawn, execFileSync } from 'node:child_process';
import { readdirSync, existsSync, readFileSync } from 'node:fs';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';

import { chromium } from '../../ferramentas/cobertura/navegador.mjs';
const aqui = join(fileURLToPath(import.meta.url), '..', '..');
const raiz = join(aqui, '..');
const pasta = join(raiz, 'ferramentas', 'saida', 'snapshots');
if (!existsSync(join(pasta, 'problemas'))) {
  execFileSync('node', [join(raiz, 'ferramentas', 'gerar-snapshots.mjs'), '--hoje', '2026-03-20', '--semente', '9'], { stdio: 'ignore' });
}
const validos = readdirSync(pasta).filter((f) => f.endsWith('.json')).map((f) => join(pasta, f));
const problemas = readdirSync(join(pasta, 'problemas')).map((f) => join(pasta, 'problemas', f));
const pasta2 = join(raiz, 'ferramentas', 'saida', 'snapshots-2.0');
if (!existsSync(join(pasta2, 'problemas'))) {
  execFileSync('node', [join(raiz, 'ferramentas', 'gerar-snapshots.mjs'), '--hoje', '2026-03-20', '--semente', '9', '--schema', '2.0'], { stdio: 'ignore' });
}
const validos2 = readdirSync(pasta2).filter((f) => f.endsWith('.json')).map((f) => join(pasta2, f));

let falhas = 0;
const confere = (nome, ok, extra = '') => {
  console.log(`${ok ? 'OK    ' : 'FALHA '} ${nome}${ok ? '' : ` ${extra}`}`);
  if (!ok) falhas++;
};

const servidor = spawn('python3', ['-m', 'http.server', '8081'], { cwd: aqui, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1000));
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  page.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
  page.on('dialog', (d) => d.accept());
  await page.clock.setFixedTime(new Date('2026-03-21T12:00:00-03:00'));
  await page.goto('http://localhost:8081/#/importar');
  await page.waitForSelector('#dropzone');

  const importar = async (arquivos) => {
    await page.setInputFiles('#arquivos', arquivos);
    await page.waitForSelector('#relatorio .tabela');
    return page.textContent('#relatorio p');
  };
  const alunosNoBanco = () => page.evaluate(() => new Promise((res) => {
    const q = indexedDB.open('painel_matematica_9ano');
    q.onsuccess = () => {
      const t = q.result.transaction('alunos').objectStore('alunos').getAll();
      t.onsuccess = () => res(t.result.map((a) => [a.ra, a.exported_at]));
    };
  }));

  // Lote A: 25 arquivos válidos (o RA 900001 aparece 2 vezes: vale o mais recente).
  let resumo = await importar(validos);
  confere('lote A: 24 novos e 1 ignorado', /25 arquivo\(s\) lido\(s\): 24 novo\(s\), 0 atualizado\(s\), 1 ignorado\(s\), 0 com erro/.test(resumo), resumo);
  const antes = await alunosNoBanco();
  confere('banco tem 24 alunos', antes.length === 24, String(antes.length));
  confere('900001 ficou com a exportação mais recente', antes.some(([ra, d]) => ra === '900001' && d.startsWith('2026-03-20')));

  // Reimportar uma exportação antiga não troca a mais nova.
  resumo = await importar([validos.find((f) => f.includes('900001_2026-03-13'))]);
  confere('exportação antiga é ignorada', /1 ignorado\(s\)/.test(resumo), resumo);

  // Lote B: 9 arquivos com defeito. 6 erros; 1 atualizado (data futura); 2 ignorados (mesma data).
  resumo = await importar(problemas);
  confere('lote B: 6 erros, 1 atualizado, 2 ignorados', /9 arquivo\(s\) lido\(s\): 0 novo\(s\), 1 atualizado\(s\), 2 ignorado\(s\), 6 com erro/.test(resumo), resumo);
  const avisos = await page.$$eval('#relatorio .pilula--amarelo', (e) => e.length);
  confere('avisos leves aparecem no relatório', avisos >= 3, String(avisos));
  const depois = await alunosNoBanco();
  confere('o lote com defeito não tirou nenhum aluno', depois.length === 24);

  // Desfazer o lote B restaura a data anterior do aluno atualizado.
  await page.click('#desfazer');
  await page.waitForSelector('#relatorio [role=status]');
  const restaurado = await alunosNoBanco();
  confere('desfazer devolve o estado anterior', JSON.stringify(restaurado.sort()) === JSON.stringify(antes.sort()));
  confere('botão desfazer some depois de usado', (await page.$('#desfazer')) === null);
  confere('histórico lista os 3 lotes', (await page.$$('#historico tbody tr')).length === 3);

  // Schema 2.0 (Fase 5): o painel importa o 2.0. Os arquivos de teste têm a mesma data dos 1.0 já importados,
  // então vale a regra "fica a exportação mais recente": nada muda no banco.
  resumo = await importar(validos2.slice(0, 3));
  confere('lote 2.0 lido sem erro (mesma data: ignorados)', /3 arquivo\(s\) lido\(s\): 0 novo\(s\), 0 atualizado\(s\), 3 ignorado\(s\), 0 com erro/.test(resumo), resumo);
  confere('o lote 2.0 de mesma data não mexeu no banco', JSON.stringify((await alunosNoBanco()).sort()) === JSON.stringify(antes.sort()));
  confere('histórico lista os 4 lotes', (await page.$$('#historico tbody tr')).length === 4);

  // Aba Painel: números esperados calculados à parte, direto dos arquivos (exportação mais recente de cada RA).
  const maisRecentes = new Map();
  for (const f of validos) {
    const s = JSON.parse(readFileSync(f, 'utf8'));
    const atual = maisRecentes.get(s.perfil.ra);
    if (!atual || s.exported_at > atual.exported_at) maisRecentes.set(s.perfil.ra, s);
  }
  const turma = [...maisRecentes.values()];
  const ativos = turma.filter((s) => s.sessoes.some((x) => x.tipo === 'missao' && x.data.slice(0, 10) >= '2026-03-15')).length;
  const emRisco = turma.filter((s) => {
    const acerto = (s.respostas.filter((r) => r.correta).length / s.respostas.length) * 100;
    const dias = Math.round((Date.parse('2026-03-21') - Date.parse(s.export_log.ultima_exportacao.slice(0, 10))) / 86400000);
    return s.progresso.streak_atual < 3 || acerto < 50 || dias > 10;
  }).length;

  await page.click('a[data-aba="painel"]');
  await page.waitForSelector('#tabela .tabela');
  const cards = await page.$$eval('.resumo__valor', (e) => e.map((x) => x.textContent));
  confere('card Alunos ativos bate', cards[0] === `${ativos} de ${turma.length}`, `${cards[0]} esperado ${ativos} de ${turma.length}`);
  confere('card Alunos em risco bate', cards[3] === String(emRisco), `${cards[3]} esperado ${emRisco}`);
  const exportaram = turma.filter((s) => s.export_log.ultima_exportacao.slice(0, 10) >= '2026-03-15').length;
  const taxa = `${Math.round((exportaram / turma.length) * 100)}%`;
  confere('card Exportação da semana bate', cards[4] === taxa, `${cards[4]} esperado ${taxa}`);
  const com7 = turma.filter((s) => s.badges.some((b) => ['streak_7', 'streak_14', 'streak_30', 'streak_60'].includes(b.id))).length;
  confere('quadro Medalhas da turma: 4 colunas e contagem de Constância 7+ bate', (await page.$$('[data-medalha]')).length === 4 && (await page.textContent('[data-medalha="constancia7"]')) === String(com7), String(com7));
  confere('card Visual da turma: arquivos antigos ficam como não informado', cards[5] === '-' && /não informado \d+/.test(await page.textContent('#cards')), cards[5]);
  confere('card Pista de chute aparece com número e explicação', /Pista de chute\s*\d+/.test(await page.textContent('#cards')));
  confere('tabela tem 1 linha por aluno', (await page.$$('#tabela tbody tr')).length === turma.length);
  const faixas = await page.$$eval('#tabela tbody tr td:nth-child(4)', (tds) => tds.map((t) => t.textContent.trim()));
  confere('coluna Uso mostra a faixa de adesão de cada aluno', faixas.length === turma.length && faixas.every((f) => /^(Alta|Média|Baixa) adesão$/.test(f)));
  confere('as 3 faixas de uso aparecem nos dados de teste', new Set(faixas).size === 3);
  confere('arquivo 1.0 convertido: mini-mapa mostra as habilidades do aluno', (await page.$$('#tabela tbody tr:first-child .mapa__bloco')).length >= 1);
  confere('coluna Habilidades mostra a habilidade atual', /Atual: 9[NAGME]\d+\.\d+/.test(await page.textContent('#tabela tbody tr:first-child td:last-child')));

  await page.fill('input[name=busca]', '900005');
  confere('busca por RA', (await page.$$('#tabela tbody tr')).length === 1);
  await page.fill('input[name=busca]', '');
  await page.selectOption('select[name=situacao]', 'risco');
  const nRisco = (await page.$$('#tabela tbody tr')).length;
  confere('filtro "com sinal de alerta" bate com o card', nRisco === emRisco, String(nRisco));
  await page.selectOption('select[name=situacao]', 'todos');
  await page.selectOption('select[name=tipo]', '30d');
  confere('período 30 dias mostra as datas', /20\/02\/2026 a 21\/03\/2026/.test(await page.textContent('#periodo')), await page.textContent('#periodo'));
  await page.selectOption('select[name=tipo]', 'personalizado');
  await page.fill('input[name=de]', '2026-03-16');
  await page.fill('input[name=ate]', '2026-03-20');
  confere('período personalizado', /16\/03\/2026 a 20\/03\/2026/.test(await page.textContent('#periodo')));
  await page.selectOption('select[name=tipo]', 'inicio');
  await page.click('#tabela tbody tr:first-child .link-aluno');
  await page.waitForSelector('#modal-aluno[open]');
  confere('modal abre com nome e RA do aluno', /Código 9000/.test(await page.textContent('#modal-aluno')));
  confere('modal mostra domínio por habilidade e 15 badges', (await page.$$('#modal-aluno .lista-blocos li')).length >= 1 && (await page.$$('#modal-aluno .badges .pilula')).length === 15);
  confere('modal avisa que o arquivo veio do app antigo', /convertido/.test(await page.textContent('#modal-aluno')));
  confere('modal mostra o visual do app (não informado no arquivo antigo)', /Visual do app\s*Não informado/.test(await page.textContent('#modal-aluno')));
  confere('modal mostra as respostas muito rápidas', /Respostas muito rápidas \(até 4 s\)\s*\d+, das quais \d+ erradas/.test(await page.textContent('#modal-aluno')));
  await page.keyboard.press('Escape');
  confere('Esc fecha o modal', (await page.$('#modal-aluno[open]')) === null);
  await page.click('#tabela tbody tr:first-child .link-aluno');
  await page.click('#modal-aluno [data-fechar]');
  confere('botão Fechar fecha o modal', (await page.$('#modal-aluno[open]')) === null);

  // Aba Exportar: CSV e PDF.
  await page.goto('http://localhost:8081/#/exportar');
  await page.waitForSelector('#csv');
  confere('exportar mostra prévia com número de alunos', /terá \d+ aluno/.test(await page.textContent('#previa')));
  const [dlCsv] = await Promise.all([page.waitForEvent('download'), page.click('#csv')]);
  const caminhoCsv = await dlCsv.path();
  const bytes = readFileSync(caminhoCsv);
  confere('CSV tem BOM UTF-8 e nome do relatório', bytes[0] === 0xEF && bytes[1] === 0xBB && bytes[2] === 0xBF && /^relatorio_9A-2027_.*\.csv$/.test(dlCsv.suggestedFilename()), dlCsv.suggestedFilename());
  const linhasCsv = bytes.toString('utf8').trim().split('\r\n');
  confere('CSV tem cabeçalho e 24 alunos', linhasCsv.length === 25 && linhasCsv[0].includes('Código;Nome;Situação'), String(linhasCsv.length));
  const [dlPdf] = await Promise.all([page.waitForEvent('download'), page.click('#pdf')]);
  const pdf = readFileSync(await dlPdf.path());
  confere('PDF gerado (cabeçalho %PDF)', pdf.subarray(0, 4).toString() === '%PDF' && /\.pdf$/.test(dlPdf.suggestedFilename()));

  // Aba Configurações: salvar, backup, reset e restauração.
  await page.goto('http://localhost:8081/#/config');
  await page.waitForSelector('#form-config');
  await page.fill('[name=meta_streak]', '0');
  await page.click('#form-config button[type=submit]');
  confere('configurações recusam valor inválido', /Meta de streak/.test(await page.textContent('#aviso-config')));
  await page.fill('[name=meta_streak]', '5');
  await page.fill('[name=turma_nome]', '9º Ano B');
  await page.click('#form-config button[type=submit]');
  await page.waitForFunction(() => /salvas/.test(document.getElementById('aviso-config').textContent));
  confere('configurações salvas aparecem no topo', (await page.textContent('#topo-turma')).includes('9º Ano B'));
  const [dlBk] = await Promise.all([page.waitForEvent('download'), page.click('#baixar-backup')]);
  const caminhoBk = await dlBk.path();
  const bk = JSON.parse(readFileSync(caminhoBk, 'utf8'));
  confere('backup traz 24 alunos e a config nova', bk.tabelas.alunos.length === 24 && bk.tabelas.config.some((c) => c.key === 'meta_streak' && c.value === 5) && /^backup-painel_9A-2027_.*\.json$/.test(dlBk.suggestedFilename()), dlBk.suggestedFilename());
  await page.click('#resetar');
  await page.waitForFunction(() => /apagados/.test(document.getElementById('aviso-reset').textContent));
  await page.goto('http://localhost:8081/#/painel');
  await page.reload();
  await page.waitForSelector('h1');
  confere('reset limpa os alunos e mantém a config', (await page.$$('#tabela tbody tr')).length === 0 && (await page.textContent('#topo-turma')).includes('9º Ano B'));
  await page.goto('http://localhost:8081/#/config');
  await page.waitForSelector('#arquivo-backup', { state: 'attached' });
  await Promise.all([page.waitForEvent('load'), page.setInputFiles('#arquivo-backup', caminhoBk)]);
  await page.goto('http://localhost:8081/#/painel');
  await page.waitForSelector('#tabela tbody tr');
  confere('restaurar backup devolve os 24 alunos', (await page.$$('#tabela tbody tr')).length === 24);
  await page.goto('http://localhost:8081/#/config');
  await page.waitForSelector('#arquivo-backup', { state: 'attached' });
  await page.setInputFiles('#arquivo-backup', problemas[0]);
  await page.waitForFunction(() => document.getElementById('aviso-backup').textContent.length > 0);
  confere('arquivo que não é backup é recusado', /backup|arquivo/i.test(await page.textContent('#aviso-backup')));

  // ---- Aba Documentos
  await page.goto('http://localhost:8081/#/documentos');
  await page.waitForSelector('.lista-documentos');
  confere('aba Documentos aparece na barra (9 abas)', (await page.$$('.abas a')).length === 9 && (await page.textContent('.abas a[data-aba=documentos]')) === 'Documentos');
  const links = await page.$$eval('.lista-documentos a[target=_blank]', (as) => as.map((a) => a.getAttribute('href')));
  confere('aba Documentos lista 4 PDFs (termo, prova A, prova B e gabarito)', links.length === 4 && links.every((l) => l.endsWith('.pdf')), links.join(','));
  for (const l of links) {
    const r = await page.request.get('http://localhost:8081/' + l);
    const corpo = r.ok() ? (await r.body()).subarray(0, 4).toString() : '';
    confere(`PDF ${l} abre e é um PDF de verdade`, corpo === '%PDF');
  }

  // ---- Aba Questões (F2.6, modo professor)
  await page.goto('http://localhost:8081/#/questoes');
  await page.waitForSelector('.questao-professor');
  confere('aba Questões mostra a resposta certa e a explicação', (await page.$$('.alternativas--grande li.certa, .resposta-grande')).length >= 1 && /Se acertar/.test(await page.textContent('.explicacao')));
  confere('Anterior começa desligado', await page.isDisabled('#q-anterior'));
  const textoAntes = await page.textContent('.questao-professor .suave');
  await page.click('#q-proxima');
  confere('Próxima muda a questão', (await page.textContent('.questao-professor .suave')) !== textoAntes && /Questão 2 de/.test(await page.textContent('.questao-professor .suave')));
  await page.selectOption('#sel-habilidade', { index: 1 });
  confere('trocar a habilidade volta à questão 1', /Questão 1 de/.test(await page.textContent('.questao-professor .suave')));
  // Todas as questões, de todos os tipos (escolha, V ou F, análise do erro, numérica, ordenar...), mostram a resposta certa.
  let vistas = 0; let semResposta = 0;
  for (const h of await page.$$eval('#sel-habilidade option', (os) => os.map((o) => o.value))) {
    await page.selectOption('#sel-habilidade', h);
    for (;;) {
      vistas++;
      if (!(await page.$('.questao-professor li.certa, .questao-professor .resposta-grande'))) semResposta++;
      if (await page.isDisabled('#q-proxima')) break;
      await page.click('#q-proxima');
    }
  }
  confere(`as ${vistas} questões de todas as habilidades mostram a resposta certa`, vistas > 100 && semResposta === 0, `${semResposta} sem resposta`);
  // Modo projetor: abre na questão da tela, resposta escondida até pedir, Anterior/Próxima e Fechar.
  await page.selectOption('#sel-habilidade', { index: 0 });
  await page.click('#q-projetor');
  await page.waitForSelector('.projetor-tela');
  const topo = () => page.textContent('.projetor-topo span');
  confere('projetor abre na questão 1 sem a resposta', /Questão 1 de/.test(await topo()) && !(await page.$('.projetor-resp')));
  await page.click('[data-p="ant"]');
  confere('projetor: Anterior na primeira fica na primeira', /Questão 1 de/.test(await topo()));
  await page.click('[data-p="rev"]');
  confere('projetor: Mostrar resposta revela a resposta', /Resposta: /.test(await page.textContent('.projetor-resp')));
  await page.click('[data-p="prox"]');
  confere('projetor: Próxima avança e esconde a resposta de novo', /Questão 2 de/.test(await topo()) && !(await page.$('.projetor-resp')));
  await page.click('[data-p="ant"]');
  confere('projetor: Anterior volta', /Questão 1 de/.test(await topo()));
  await page.click('[data-p="fechar"]');
  confere('projetor: Fechar volta à aba', (await page.$$('.projetor-tela')).length === 0);

  // ---- Imagem da questão (Fase 6, 6.1e): uma cópia do conteúdo em que toda questão tem imagem, sem service worker (para o roteamento enxergar).
  const SVG = '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 20 12"><rect width="20" height="12" fill="#fff"/><circle cx="10" cy="6" r="4" fill="#2552e0"/></svg>';
  const ctxImg = await browser.newContext({ viewport: { width: 1280, height: 900 }, serviceWorkers: 'block' });
  const pg = await ctxImg.newPage();
  const errosImg = [];
  pg.on('pageerror', (e) => errosImg.push(e.message));
  await pg.route('**/imagens/2027/**', (r) => r.fulfill({ status: 200, contentType: 'image/svg+xml', body: SVG }));
  await pg.route('**/js/data/2027/bimestre-*.json', async (r) => {
    const j = await (await r.fetch()).json();
    j.questoes.forEach((q) => { q.imagem = { arquivo: `${q.id}.svg`, descricao: `Desenho da questão ${q.id}.`, fonte: 'gemini' }; });
    await r.fulfill({ json: j });
  });
  await pg.goto('http://localhost:8081/#/questoes');
  await pg.waitForSelector('.questao-professor .questao-imagem img');
  const srcImg = await pg.getAttribute('.questao-professor .questao-imagem img', 'src');
  confere('aba Questões mostra a imagem da questão, pelo endereço publicado', /^imagens\/2027\/9[A-Z]\d\.\d+\/[\w.]+\.svg$/.test(srcImg), srcImg);
  confere('a descrição da imagem aparece embaixo', /^Imagem: Desenho da questão /.test(await pg.textContent('.questao-professor .questao-imagem figcaption')));
  confere('a imagem carregou', await pg.$eval('.questao-professor .questao-imagem img', (i) => i.complete && i.naturalWidth > 0));
  await pg.click('#q-projetor');
  await pg.waitForSelector('.projetor-tela .questao-imagem img');
  confere('modo projetor também mostra a imagem', (await pg.$$('.projetor-tela .questao-imagem img')).length === 1);
  await pg.click('[data-p="fechar"]');
  await pg.goto('http://localhost:8081/#/simulados');
  await pg.waitForSelector('#form-simulado');
  await pg.fill('#form-simulado [name=nome]', 'Prova com imagem');
  await pg.selectOption('#form-simulado [name=quantidade]', '10');
  await pg.click('#form-simulado button[type=submit]');
  await pg.waitForSelector('#lista-prova .questao-prova');
  const nProva = (await pg.$$('#lista-prova .questao-prova')).length;
  const nImg = (await pg.$$('#lista-prova .questao-prova .questao-imagem img')).length;
  confere('a prova impressa leva a imagem de cada questão', nProva > 0 && nImg === nProva, `${nImg} imagens em ${nProva} questões`);
  confere('sem erros nesta parte', errosImg.length === 0, errosImg.join(' | '));
  await ctxImg.close();

  if (process.env.CAPTURA) await page.screenshot({ path: process.env.CAPTURA });

  confere('nenhum erro no console', erros.length === 0, erros.join(' | '));
} finally {
  await browser.close();
  servidor.kill();
}
console.log(falhas ? `\n${falhas} verificação(ões) falharam.` : '\nTudo certo.');
process.exit(falhas ? 1 : 0);
