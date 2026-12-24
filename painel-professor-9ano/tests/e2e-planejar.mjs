// Teste de ponta a ponta das abas da Fase 5 (Playwright): Liberação, Simulados, Habilidades e relatório por habilidade.
// Sobe o próprio servidor na porta 8082. Rodar: cd painel-professor-9ano && node tests/e2e-planejar.mjs
// Confere contra os motores do APP (não os do painel): o código e a prova têm de sair iguais nos dois.
import { lerCodigoSenha } from '../js/compartilhado/motor/senha-esquecida.js';
import { spawn, execFileSync } from 'node:child_process';
import { readdirSync, existsSync, readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { codigoLiberacao, habilidadesLiberadas } from '../../app-matematica-9ano/js/motor/liberacao.js';
import { montarSimuladoCodigo } from '../../app-matematica-9ano/js/motor/codigo-simulado.js';
import { lerCodigoDesafio } from '../../app-matematica-9ano/js/motor/desafio.js';

import { chromium } from '../../ferramentas/cobertura/navegador.mjs';
const aqui = join(fileURLToPath(import.meta.url), '..', '..');
const raiz = join(aqui, '..');
const pasta2 = join(raiz, 'ferramentas', 'saida', 'snapshots-2.0');
if (!existsSync(join(pasta2, 'problemas'))) {
  execFileSync('node', [join(raiz, 'ferramentas', 'gerar-snapshots.mjs'), '--hoje', '2026-03-20', '--semente', '9', '--schema', '2.0'], { stdio: 'ignore' });
}
const validos2 = readdirSync(pasta2).filter((f) => f.endsWith('.json')).map((f) => join(pasta2, f));
const dados = join(raiz, 'app-matematica-9ano', 'js', 'data', '2027');
const indice = JSON.parse(readFileSync(join(dados, 'indice.json'), 'utf8'));
const conteudo = { habilidades: indice.habilidades, questoes: indice.bimestres.flatMap((b) => JSON.parse(readFileSync(join(dados, b.arquivo), 'utf8')).questoes) };

let falhas = 0;
const confere = (nome, ok, extra = '') => {
  console.log(`${ok ? 'OK    ' : 'FALHA '} ${nome}${ok ? '' : ` ${extra}`}`);
  if (!ok) falhas++;
};

// Arquivo 2.0 de um aluno que fez o simulado: acerta as questões pares da prova.
function comSimulado(arquivo, codigo, prova) {
  const s = JSON.parse(readFileSync(arquivo, 'utf8'));
  const porId = new Map(conteudo.questoes.map((q) => [q.id, q]));
  const respostas = prova.itens.map((it, i) => {
    const q = porId.get(it.questao_id);
    const certa = i % 2 === 0;
    // Gabarito no formato que o app grava: letra (múltipla escolha, lacuna, predição), número da linha (análise do erro),
    // 'V'/'F' (V ou F) e texto curto "a | b" (numérica, ordenar, ligar pares, cálculo guiado).
    const letras = ['A', 'B', 'C', 'D'];
    const texto = (v) => (Array.isArray(v) ? v.flat().join(' | ') : String(v));
    const [boa, ruim] = ['multipla_escolha', 'lacuna', 'predicao'].includes(q.tipo) ? [q.correta, letras.find((l) => l !== q.correta)]
      : q.tipo === 'analise_erro' ? [String(q.correta), String(q.correta) === '1' ? '2' : '1']
      : q.tipo === 'verdadeiro_falso' ? (q.correta ? ['V', 'F'] : ['F', 'V'])
      : q.tipo === 'numerica' ? [q.resposta, '999'] : [texto(q.correta), 'errado'];
    return { id: `rsim${i}`, sessao_id: 'sim1', questao_id: q.id, habilidade: q.habilidade, tipo: q.tipo, origem: 'simulado', tempo_seg: 30,
      resposta: certa ? boa : ruim, correta: certa, respondida_em: '2026-03-21T10:00:00-03:00' };
  });
  const acertos = respostas.filter((r) => r.correta).length;
  s.sessoes.push({ id: 'sim1', data: '2026-03-21T10:05:00-03:00', tipo: 'simulado_codigo', codigo, content_version: indice.content_version,
    habilidades: prova.habilidades, questoes_ids: prova.itens.map((i) => i.questao_id), xp_ganho: 0, acertos, total: respostas.length });
  s.respostas.push(...respostas);
  s.exported_at = '2026-03-21T10:10:00-03:00';
  const destino = join(mkdtempSync(join(tmpdir(), 'painel-sim-')), 'com-simulado.json');
  writeFileSync(destino, JSON.stringify(s));
  return { destino, acertos, total: respostas.length };
}

// Arquivo 2.0 de um aluno que fez 2 tentativas do desafio (5/10 e 9/10).
function comDesafio(arquivo, codigo) {
  const s = JSON.parse(readFileSync(arquivo, 'utf8'));
  s.desafios = [{ codigo, bimestre: 1, tentativas: [{ acertos: 5, total: 10, dia: '2026-03-18' }, { acertos: 9, total: 10, dia: '2026-03-20' }] }];
  s.exported_at = '2026-03-21T10:20:00-03:00';
  const destino = join(mkdtempSync(join(tmpdir(), 'painel-des-')), 'com-desafio.json');
  writeFileSync(destino, JSON.stringify(s));
  return { destino, nome: s.perfil.nome };
}

const servidor = spawn('python3', ['-m', 'http.server', '8082'], { cwd: aqui, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1000));
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 }, acceptDownloads: true });
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  page.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
  page.on('dialog', (d) => d.accept());
  await page.clock.setFixedTime(new Date('2026-03-21T12:00:00-03:00'));
  const importar = async (arquivos) => {
    await page.goto('http://localhost:8082/#/importar');
    await page.waitForSelector('#dropzone');
    await page.setInputFiles('#arquivos', arquivos);
    await page.waitForSelector('#relatorio .tabela');
    return page.textContent('#relatorio p');
  };
  const resumo = await importar(validos2);
  confere('importa os alunos fictícios 2.0', /24 novo\(s\), 0 atualizado\(s\), 1 ignorado\(s\), 0 com erro/.test(resumo), resumo);

  // ---- Liberação: as 5 primeiras do ano, todas em 16/02/2026.
  await page.goto('http://localhost:8082/#/liberacao');
  await page.waitForSelector('#ate');
  await page.selectOption('#ate', '5');
  await page.waitForSelector('#tabela-abertas');
  confere('liberação lista as 5 abertas', (await page.$$('#tabela-abertas tbody tr')).length === 5);
  await page.fill('#data-todas', '2026-02-16');
  await page.click('#aplicar-data');
  await page.waitForFunction(() => [...document.querySelectorAll('#tabela-abertas input')].every((i) => i.value === '2026-02-16'));
  confere('código L- igual ao do app', (await page.textContent('#codigo-liberacao')) === codigoLiberacao(5), await page.textContent('#codigo-liberacao'));
  const [dl] = await Promise.all([page.waitForEvent('download'), page.click('#baixar-calendario')]);
  const calendario = JSON.parse(readFileSync(await dl.path(), 'utf8'));
  confere('calendario.json com o nome certo e 5 habilidades de 16/02', dl.suggestedFilename() === 'calendario.json' && calendario.habilidades.length === 5 && calendario.habilidades.every((h) => h.desde === '2026-02-16'));
  const noApp = habilidadesLiberadas({ habilidades: conteudo.habilidades, calendario, dia: '2026-03-21' });
  confere('o app lê o calendário do painel e abre as 5', noApp.length === 5);
  await page.reload();
  await page.waitForSelector('#tabela-abertas');
  confere('a liberação fica salva no painel', (await page.inputValue('#ate')) === '5');
  confere('seção de liberação atrasada aparece', (await page.textContent('#lista-atrasados')).length > 0);

  // Férias e feriados: cadastra duas, tira uma, e o calendario.json leva a que ficou.
  for (const [nome, de, ate] of [['Recesso', '2026-07-13', '2026-07-31'], ['Carnaval', '2026-02-16', '2026-02-18']]) {
    await page.fill('#nova-pausa [name=nome]', nome);
    await page.fill('#nova-pausa [name=de]', de);
    await page.fill('#nova-pausa [name=ate]', ate);
    await page.click('#nova-pausa button');
    await page.waitForFunction((n) => document.querySelector('#lista-pausas').textContent.includes(n), nome);
  }
  await page.click('[data-tirar="0"]');
  await page.waitForFunction(() => !document.querySelector('#lista-pausas').textContent.includes('Carnaval'));
  const [dlp] = await Promise.all([page.waitForEvent('download'), page.click('#baixar-calendario')]);
  const comPausas = JSON.parse(readFileSync(await dlp.path(), 'utf8'));
  confere('calendario.json leva a pausa que ficou', JSON.stringify(comPausas.pausas) === JSON.stringify([{ nome: 'Recesso', de: '2026-07-13', ate: '2026-07-31' }]), JSON.stringify(comPausas.pausas));

  // ---- Simulados: gerar o código e conferir a prova contra o motor do app.
  await page.goto('http://localhost:8082/#/simulados');
  await page.waitForSelector('#form-simulado');
  await page.fill('#form-simulado [name=nome]', 'Simulado bimestral 1');
  await page.selectOption('#form-simulado [name=quantidade]', '10');
  await page.click('#form-simulado button[type=submit]');
  await page.waitForSelector('#codigo-simulado');
  const codigo = (await page.textContent('#codigo-simulado')).trim();
  confere('código no formato S-XXXX-XXXX', /^S-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/.test(codigo), codigo);
  const prova = montarSimuladoCodigo(conteudo, codigo);
  confere('prova impressa: cabeçalho com nome e data e gabarito em folha à parte (F12.2)',
    (await page.$$('#prova .cabecalho-prova')).length === 1 && /Nome: ____/.test(await page.$eval('#prova .cabecalho-prova', (e) => e.textContent))
    && /1\) /.test(await page.$eval('#prova .gabarito-impresso', (e) => e.textContent)));
  const idsPainel = await page.$$eval('#lista-prova .questao-prova', (e) => e.map((x) => x.dataset.questao));
  confere('a prova do painel é a mesma do app, na mesma ordem', JSON.stringify(idsPainel) === JSON.stringify(prova.itens.map((i) => i.questao_id)), idsPainel.join(','));
  confere('simulado guardado na lista, ainda sem alunos', /Simulado bimestral 1/.test(await page.textContent('#tabela-simulados')) && (await page.$$('#tabela-simulados tbody tr')).length === 1);

  // Um aluno faz o simulado e exporta: o resultado aparece no painel.
  const aluno = validos2.find((f) => f.includes('900002'));
  const sim = comSimulado(aluno, codigo, prova);
  const r2 = await importar([sim.destino]);
  confere('arquivo com o simulado é importado (atualiza o aluno)', /1 atualizado/.test(r2), r2);
  await page.goto('http://localhost:8082/#/simulados');
  await page.waitForSelector('#tabela-simulados');
  confere('lista mostra 1 aluno que fez', (await page.textContent('#tabela-simulados tbody tr:first-child td:nth-child(5)')).trim() === '1');
  await page.click('#tabela-simulados [data-resultado]');
  await page.waitForSelector('#resultado-alunos');
  confere('resultado por aluno com os acertos', (await page.textContent('#resultado-alunos tbody')).includes(`${sim.acertos}/${sim.total}`));
  confere('resultado por habilidade aparece', (await page.$$('#resultado-habilidades tbody tr')).length === prova.habilidades.length);

  // ---- Desafio do bimestre (P6c): gerar o código D-, ver a folga das tentativas, importar notas e ver a ficha.
  await page.goto('http://localhost:8082/#/simulados');
  await page.waitForSelector('#form-desafio');
  confere('o simulado gerado antes não aparece na lista de desafios', (await page.$$('#tabela-desafios')).length === 0);
  await page.selectOption('#form-desafio [name=quantidade]', '10');
  confere('folga das 3 tentativas aparece', /tentativas/.test(await page.textContent('#folga-desafio')));
  await page.selectOption('#form-desafio [name=quantidade]', '40');
  confere('com todas as habilidades do bimestre dá para as 3 tentativas', /sem repetir/.test(await page.textContent('#folga-desafio')));
  const marcadas = await page.$$('#form-desafio input[name=hab-desafio]:checked');
  for (const c of marcadas.slice(1)) await c.uncheck();
  confere('com uma habilidade só e 40 questões o painel avisa que vai repetir', /Atenção/.test(await page.textContent('#folga-desafio')));
  for (const c of marcadas.slice(1)) await c.check();
  await page.selectOption('#form-desafio [name=quantidade]', '10');
  await page.fill('#form-desafio [name=nome]', 'Desafio do 1º bimestre');
  await page.click('#form-desafio button[type=submit]');
  await page.waitForFunction(() => /^D-/.test(document.querySelector('#codigo-desafio')?.textContent ?? ''));
  const codigoD = (await page.textContent('#codigo-desafio')).trim();
  confere('código no formato D-XXXX-XXXX que o app lê', /^D-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/.test(codigoD) && lerCodigoDesafio(codigoD).valido, codigoD);
  confere('desafio na lista, sem alunos e sem data de prova', /Desafio do 1º bimestre/.test(await page.textContent('#tabela-desafios')) && /sem data de prova/.test(await page.textContent('#tabela-desafios')));
  confere('a lista de simulados não ganhou o desafio', (await page.$$('#tabela-simulados tbody tr')).length === 1);
  const des = comDesafio(aluno, codigoD);
  confere('arquivo com desafio é importado', /1 atualizado/.test(await importar([des.destino])));
  await page.goto('http://localhost:8082/#/simulados');
  await page.waitForSelector('#tabela-desafios');
  await page.click('#tabela-desafios [data-desafio]');
  await page.waitForSelector('#resultado-desafio');
  const linhaAluno = await page.$eval('#resultado-desafio tbody', (t, nome) => [...t.rows].find((r) => r.textContent.includes(nome))?.textContent ?? '', des.nome);
  confere('resultado: 2 de 3, melhor nota 9/10 e liberou o par', /2 de 3/.test(linhaAluno) && /9\/10 \(90%\)/.test(linhaAluno) && /Liberou o par/.test(linhaAluno), linhaAluno);
  confere('resultado: os outros 23 alunos aparecem como "Não fez"', (await page.$$eval('#resultado-desafio tbody tr', (l) => l.filter((r) => /Não fez/.test(r.textContent)).length)) === 23);
  confere('resumo da turma com 1 que liberou e nota da turma', /1 fizeram/.test(await page.textContent('#resultado-desafios')) && /1 liberaram o par/.test(await page.textContent('#resultado-desafios')) && /90%/.test(await page.textContent('#resultado-desafios')));
  await page.goto('http://localhost:8082/#/');
  await page.waitForSelector('.link-aluno');
  await page.click(`.link-aluno:has-text("${des.nome}")`);
  await page.waitForSelector('#modal-aluno[open]');
  const ficha = await page.textContent('#modal-aluno');
  confere('ficha do aluno: nota de cada tentativa e situação', /Tentativa 1: 5\/10/.test(ficha) && /Tentativa 2: 9\/10/.test(ficha) && /Liberou o par/.test(ficha));
  await page.click('#trilha-adaptada [data-trilha="ligar"]');
  confere('ficha: gera o código da trilha adaptada', /T-[2-9A-Z]{4}/.test(await page.textContent('#trilha-adaptada output')));
  if (process.argv.includes('--fotos')) await page.locator('#trilha-adaptada').screenshot({ path: '../ferramentas/saida/trilha-painel.png' });
  // Senha esquecida (celular compartilhado): o código gerado na ficha serve para este aluno e só para ele.
  await page.click('#senha-aluno [data-senha-ra]');
  const raFicha = await page.getAttribute('[data-senha-ra]', 'data-senha-ra');
  const codigoFicha = await page.textContent('#senha-aluno output strong');
  confere('ficha: código da senha esquecida vale para este aluno', lerCodigoSenha(codigoFicha, raFicha).valido, codigoFicha);
  await page.emulateMedia({ media: 'print' });
  confere('ficha: a trilha adaptada não sai impressa', !(await page.isVisible('#trilha-adaptada')));
  await page.emulateMedia({ media: 'screen' });
  await page.keyboard.press('Escape');

  // Aba Configurações: aluno que nunca exportou, código digitado à mão.
  await page.goto('http://localhost:8082/#/config');
  await page.fill('#cartao-senha-esquecida [name=ra]', 'k7');
  await page.click('#cartao-senha-esquecida button');
  confere('senha esquecida: código do aluno incompleto é recusado', /6 letras e números/.test(await page.textContent('#cartao-senha-esquecida output')));
  await page.fill('#cartao-senha-esquecida [name=ra]', ' k7p2qx ');
  await page.keyboard.press('Enter');
  confere('senha esquecida: código para quem nunca exportou', lerCodigoSenha(await page.textContent('#cartao-senha-esquecida output strong'), 'K7P2QX').valido);
  if (process.argv.includes('--fotos')) await page.locator('#cartao-senha-esquecida').screenshot({ path: '../ferramentas/saida/senha-painel.png' });

  // ---- Habilidades: turma x habilidade, alunos da habilidade e distratores.
  await page.goto('http://localhost:8082/#/habilidades');
  await page.waitForSelector('#tabela-habilidades');
  const linhas = await page.$$('#tabela-habilidades tbody tr');
  confere('tabela tem ao menos as 5 habilidades abertas', linhas.length >= 5, String(linhas.length));
  const soma = await page.$$eval('#tabela-habilidades tbody tr:first-child td', (tds) => [2, 3, 4, 5].reduce((t, i) => t + Number(tds[i].textContent.trim()), 0));
  confere('reforço + prática + dominada + sem dados = 24 alunos', soma === 24, String(soma));
  await page.click('#tabela-habilidades [data-habilidade]');
  await page.waitForSelector('#alunos-habilidade');
  confere('detalhe da habilidade lista os 24 alunos', (await page.$$('#alunos-habilidade tbody tr')).length === 24);
  await page.selectOption('#filtro-distratores', 'todas');
  confere('distratores: questões com aviso listadas', (await page.$$('#tabela-distratores tbody tr')).length > 0);

  // ---- Exportar: relatório por habilidade.
  await page.goto('http://localhost:8082/#/exportar');
  await page.waitForSelector('#csv-hab');
  const [csv] = await Promise.all([page.waitForEvent('download'), page.click('#csv-hab')]);
  const texto = readFileSync(await csv.path(), 'utf8');
  confere('CSV por habilidade com cabeçalho e nome certo', texto.includes('Código;Habilidade;Bimestre;Reforço') && /^habilidades_9A-2027_.*\.csv$/.test(csv.suggestedFilename()));
  const [pdf] = await Promise.all([page.waitForEvent('download'), page.click('#pdf-hab')]);
  confere('PDF por habilidade gerado', readFileSync(await pdf.path()).subarray(0, 4).toString() === '%PDF');

  // Nota de participação: todos com nota entre 0 e o valor; a meta e o valor ficam salvos.
  await page.goto('http://localhost:8082/#/painel');
  await page.waitForSelector('#tabela-participacao tbody tr');
  await page.fill('#form-participacao [name=meta]', '1');
  await page.fill('#form-participacao [name=valor]', '2');
  await page.locator('#form-participacao [name=valor]').blur();
  const notas = await page.$$eval('#tabela-participacao tbody tr', (l) => l.map((tr) => [...tr.cells].slice(1).map((c) => c.textContent)));
  confere('nota de participação: com meta 1, quem fez missão tem 2,0', notas.length > 0 && notas.every(([m, n]) => n === (Number(m) ? '2,0' : '0,0')), JSON.stringify(notas.slice(0, 5)));
  await page.reload();
  await page.waitForSelector('#tabela-participacao');
  confere('meta e valor ficam salvos', (await page.inputValue('#form-participacao [name=meta]')) === '1' && (await page.inputValue('#form-participacao [name=valor]')) === '2');

  if (process.env.CAPTURA) {
    for (const aba of ['liberacao', 'simulados', 'habilidades']) {
      await page.goto(`http://localhost:8082/#/${aba}`);
      await page.waitForSelector('h1');
      await page.waitForTimeout(300);
      await page.screenshot({ path: `${process.env.CAPTURA}-${aba}.png`, fullPage: true });
    }
  }
  confere('nenhum erro no console', erros.length === 0, erros.join(' | '));
} finally {
  await browser.close();
  servidor.kill();
}
console.log(falhas ? `\n${falhas} verificação(ões) falharam.` : '\nTudo certo.');
process.exit(falhas ? 1 : 0);
