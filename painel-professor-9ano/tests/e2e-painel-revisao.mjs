// Ponta a ponta da aba Revisão (Aula): gerar o código, projetar na sala e ver os resultados dos alunos.
// Sobe o próprio servidor na porta 8090. Rodar: cd painel-professor-9ano && node tests/e2e-painel-revisao.mjs
// Confere contra o motor do APP: as questões projetadas são as que o aluno recebe.
import { spawn, execFileSync } from 'node:child_process';
import { readdirSync, existsSync, readFileSync, writeFileSync, mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { montarRevisao, criarCodigoRevisao } from '../../app-matematica-9ano/js/motor/codigo-revisao.js';
import { comDobrasAbertas } from './auxiliar-dobras.mjs';
import { chromium } from '../../ferramentas/cobertura/navegador.mjs';
import { respostasDe } from './auxiliar-planejar.mjs';

const aqui = join(fileURLToPath(import.meta.url), '..', '..');
const raiz = join(aqui, '..');
const pasta = join(raiz, 'ferramentas', 'saida', 'snapshots-2.0');
if (!existsSync(join(pasta, 'problemas'))) {
  execFileSync('node', [join(raiz, 'ferramentas', 'gerar-snapshots.mjs'), '--hoje', '2026-03-20', '--semente', '9', '--schema', '2.0'], { stdio: 'ignore' });
}
const alunos = readdirSync(pasta).filter((f) => f.endsWith('.json')).map((f) => join(pasta, f));
const dados = join(raiz, 'app-matematica-9ano', 'js', 'data', '2027');
const indice = JSON.parse(readFileSync(join(dados, 'indice.json'), 'utf8'));
const conteudo = { habilidades: indice.habilidades, questoes: indice.bimestres.flatMap((b) => JSON.parse(readFileSync(join(dados, b.arquivo), 'utf8')).questoes) };
const porId = new Map(conteudo.questoes.map((q) => [q.id, q]));

// Arquivo de um aluno que fez a revisão duas vezes: vale a primeira (acerta só a primeira questão).
function comRevisao(arquivo, codigo) {
  const s = JSON.parse(readFileSync(arquivo, 'utf8'));
  const itens = montarRevisao(conteudo, codigo).itens;
  [['rev2', '2026-03-22', () => true], ['rev1', '2026-03-21', (i) => i === 0]].forEach(([id, dia, certa]) => {
    const respostas = itens.map((it, i) => {
      const q = porId.get(it.questao_id);
      return { id: `${id}_${i}`, sessao_id: id, questao_id: q.id, habilidade: q.habilidade, tipo: q.tipo, origem: 'treino', tempo_seg: 20,
        resposta: respostasDe(q)[certa(i) ? 0 : 1], correta: certa(i), respondida_em: `${dia}T09:00:00-03:00` };
    });
    s.sessoes.push({ id, data: `${dia}T09:10:00-03:00`, tipo: 'revisao', codigo, content_version: indice.content_version,
      habilidades: [...new Set(itens.map((i) => i.habilidade))], questoes_ids: itens.map((i) => i.questao_id), xp_ganho: 0,
      acertos: respostas.filter((r) => r.correta).length, total: itens.length });
    s.respostas.push(...respostas);
  });
  s.exported_at = '2026-03-22T10:00:00-03:00';
  const destino = join(mkdtempSync(join(tmpdir(), 'painel-rev-')), 'com-revisao.json');
  writeFileSync(destino, JSON.stringify(s));
  return destino;
}

const REV = '#lista-codigos [data-tipo=revisao]';
let falhas = 0;
const confere = (nome, ok, extra = '') => {
  console.log(`${ok ? 'OK    ' : 'FALHA '} ${nome}${ok ? '' : ` ${extra}`}`);
  if (!ok) falhas++;
};

const servidor = spawn('python3', ['-m', 'http.server', '8090'], { cwd: aqui, stdio: 'ignore' });
await new Promise((r) => setTimeout(r, 1000));
const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1280, height: 900 } });
  await comDobrasAbertas(page);
  const erros = [];
  page.on('pageerror', (e) => erros.push(e.message));
  page.on('console', (m) => m.type() === 'error' && erros.push(m.text()));
  await page.clock.setFixedTime(new Date('2026-03-22T12:00:00-03:00'));
  const base = 'http://localhost:8090/';
  const importar = async (arquivos) => {
    await page.goto(`${base}#/importar`);
    await page.waitForSelector('#dropzone');
    await page.setInputFiles('#arquivos', arquivos);
    await page.waitForSelector('#relatorio .tabela');
  };
  const abrir = async () => { await page.goto(`${base}#/revisao`); await page.waitForSelector('#form-revisao'); };
  const marcar = (c) => page.evaluate((v) => document.querySelector(`input[name=hab-revisao][value="${v}"]`).click(), c);
  const texto = (s) => page.textContent(s);

  await abrir();
  confere('o endereço antigo abre Códigos, na parte Revisão', (await page.getAttribute('[data-parte=revisao]', 'aria-pressed')) === 'true' && (await page.getAttribute('.abas a[data-aba=codigos]', 'aria-current')) === 'page');
  confere('começa sem revisões', (await texto('#lista-codigos')).includes('Nenhum código'));
  await page.click('#form-revisao button[type=submit]');
  confere('sem habilidade não gera', (await texto('#aviso-revisao')).includes('ao menos uma'));

  for (const c of ['9N1.1', '9N1.2', '9N1.4', '9N1.5', '9N2.1', '9A1.5']) await marcar(c);
  confere('com 6 marcadas as outras travam', await page.$eval('#form-revisao input[value="9N1.7"]', (e) => e.disabled));
  confere('avisa a contagem', (await texto('#aviso-revisao')).includes('6 de 6'));
  await page.selectOption('#form-revisao select[name=quantidade]', '5');
  confere('avisa quando sobra habilidade', (await texto('#aviso-revisao')).includes('fica de fora'));
  for (const c of ['9N1.2', '9N1.4', '9N2.1', '9A1.5']) await marcar(c);
  confere('desmarcar libera de novo', !(await page.$eval('#form-revisao input[value="9N1.7"]', (e) => e.disabled)));
  await page.fill('#form-revisao input[name=nome]', 'Revisão de quinta');
  await page.click('#form-revisao button[type=submit]');
  await page.waitForSelector('#codigo-revisao');
  const codigo = (await texto('#codigo-revisao')).trim();
  const esperada = montarRevisao(conteudo, codigo);
  confere('o código gerado abre no app', esperada?.itens.length === 5 && [...esperada.habilidades].sort().join() === '9N1.1,9N1.5', codigo);
  confere('a lista mostra a revisão', (await texto(REV)).includes('Revisão de quinta'));

  // Projeção: mesma ordem do celular, resposta só quando o professor pede.
  const enunciados = [];
  for (let i = 0; i < 5; i++) {
    enunciados.push((await page.$eval('.proj-enunciado', (e) => e.textContent)).trim());
    confere(`questão ${i + 1}: resposta escondida`, (await page.$$('.proj-resposta, .proj-opcoes li.certa')).length === 0);
    await page.click('[data-proj=ver]');
    confere(`questão ${i + 1}: mostrar resposta`, (await page.$$('.proj-resposta')).length === 1);
    await page.click('[data-proj=ver]');
    confere(`questão ${i + 1}: esconder resposta`, (await page.$$('.proj-resposta')).length === 0);
    if (i < 4) await page.click('[data-proj="1"]');
  }
  const limpo = (h) => page.evaluate((x) => { const d = document.createElement('div'); d.innerHTML = x; return d.textContent.trim(); }, h);
  confere('a projeção segue a ordem do app', JSON.stringify(enunciados) === JSON.stringify(await Promise.all(esperada.itens.map((i) => limpo(porId.get(i.questao_id).enunciado)))));
  confere('na última não há Próxima', await page.$eval('[data-proj="1"]', (e) => e.disabled));
  await page.click('[data-proj="-1"]');
  confere('Anterior volta', (await texto('#projecao')).includes('questão 4 de 5'));
  await page.click('[data-proj=cheia]');
  await page.waitForTimeout(400);
  confere('tela cheia', await page.evaluate(() => document.fullscreenElement?.id === 'projecao'));
  await page.click('[data-proj=cheia]');
  await page.waitForTimeout(400);
  confere('e sai da tela cheia', await page.evaluate(() => !document.fullscreenElement));

  // Todos os tipos de questão têm o que mostrar na projeção.
  const tipos = [...new Set(conteudo.questoes.map((q) => q.tipo))];
  const vistos = await page.evaluate(async ([ts]) => {
    const { projetar } = await import('./js/ui/projetar-revisao.js');
    const { carregarConteudo } = await import('./js/conteudo/carregar.js');
    const c = await carregarConteudo();
    return ts.map((t) => {
      const el = document.createElement('div');
      const q = c.questoes.find((x) => x.tipo === t);
      projetar(el, [{ questao: q, habilidade: 'sem-titulo' }], new Map());
      el.querySelector('[data-proj=ver]').click();
      el.querySelector('.projecao p').click();
      return [t, el.querySelectorAll('.proj-opcoes li').length, el.querySelectorAll('li.certa').length, el.querySelectorAll('.proj-resposta').length];
    });
  }, [tipos]);
  const comCerta = ['multipla_escolha', 'lacuna', 'predicao', 'verdadeiro_falso', 'analise_erro'];
  for (const [t, opcoes, certas, resposta] of vistos) {
    confere(`projeção de ${t}`, resposta === 1 && (t === 'numerica' ? opcoes === 0 : opcoes > 0) && certas === (comCerta.includes(t) ? 1 : 0), JSON.stringify([opcoes, certas, resposta]));
  }

  // Figuras desenhadas pelo app (tabelas, gráficos) aparecem na projeção; sem desenho, fica a descrição.
  const figuras = await page.evaluate(async () => {
    const { htmlFigura } = await import('./js/ui/imagem-questao.js');
    const { carregarConteudo } = await import('./js/conteudo/carregar.js');
    const c = await carregarConteudo();
    const com = c.questoes.filter((q) => q.figura);
    const porMolde = [...new Map(com.map((q) => [q.figura.molde, q])).values()];
    return { moldes: porMolde.length, sem: porMolde.filter((q) => !htmlFigura(q).includes('<svg')).map((q) => q.id),
      desconhecido: htmlFigura({ figura: { molde: 'nao_existe', descricao: 'um desenho' } }), vazio: htmlFigura({}) + htmlFigura({ figura: { molde: 'nao_existe' } }) };
  });
  confere(`os ${figuras.moldes} moldes de figura são desenhados no painel`, figuras.moldes > 10 && figuras.sem.length === 0, figuras.sem.join());
  confere('molde desconhecido vira descrição', figuras.desconhecido.includes('Figura: um desenho') && figuras.vazio === '');

  // Na sala: questão com figura desenhada (tabela, gráfico) aparece com a figura na própria projeção.
  let comFigura = null;
  for (let pos = 0; pos < 20 && !comFigura; pos++) {
    for (let semente = 0; semente < 40 && !comFigura; semente++) {
      const c = criarCodigoRevisao({ posicoes: [pos], quantidade: 5, semente });
      const primeira = porId.get(montarRevisao(conteudo, c)?.itens[0].questao_id);
      if (primeira?.figura && !primeira.imagem) comFigura = c;
    }
  }
  await page.evaluate(async (c) => {
    const { db } = await import('./js/db/schema.js');
    await db.simulados.put({ codigo: c, tipo: 'revisao', nome: 'Com figura', criado_em: '2026-03-19T08:00:00-03:00' });
  }, comFigura);
  await page.reload();
  await page.waitForSelector('#form-revisao');
  await page.click(`[data-acao=projetar][data-codigo="${comFigura}"]`);
  confere('a projeção desenha a figura da questão', (await page.$$('#projecao .figura svg')).length === 1, comFigura);
  await page.evaluate(async (c) => { const { db } = await import('./js/db/schema.js'); await db.simulados.delete(c); }, comFigura);
  await page.reload();
  await page.waitForSelector('#form-revisao');

  // Resultados: vale a primeira vez de cada aluno.
  await importar(alunos);
  await importar([comRevisao(alunos.find((f) => f.includes('900002')), codigo)]);
  await abrir();
  confere('lista mostra quem fez e a média da primeira vez', (await texto(REV)).includes('1 aluno fez, média 20%'));
  await page.click(`${REV} [data-acao=resultados]`);
  confere('resultado por aluno', (await texto('#revisao-alunos tbody')).includes('1/5'));
  confere('resultado por habilidade', (await page.$$('#revisao-habilidades tbody tr')).length === 2);
  await page.click(`${REV} [data-acao=projetar]`);
  confere('projetar pela lista', (await texto('#projecao')).includes('questão 1 de 5'));

  // Revisão que veio de outro computador, e código sem questão.
  const fora = criarCodigoRevisao({ posicoes: [62], quantidade: 5, semente: 3 });
  await importar([comRevisao(alunos.find((f) => f.includes('900003')), criarCodigoRevisao({ posicoes: [0], quantidade: 5, semente: 2 }))]);
  await page.evaluate(async (c) => {
    const { db } = await import('./js/db/schema.js');
    await db.simulados.put({ codigo: c, tipo: 'revisao', nome: 'Sem questões', criado_em: '2026-03-20T08:00:00-03:00' });
  }, fora);
  await abrir();
  confere('revisão não criada aqui aparece marcada', (await page.$$eval(REV, (l) => l.at(-1).textContent)).includes('não criado aqui'));
  await page.click(`[data-acao=projetar][data-codigo="${fora}"]`);
  confere('código sem questão avisa', (await texto('#projecao')).includes('Não há questões'));
  await page.click(`[data-acao=resultados][data-codigo="${fora}"]`);
  confere('sem aluno, diz que ninguém fez', (await texto('#resultado')).includes('Nenhum aluno'));

  await page.goto(`${base}#/simulados`);
  await page.waitForSelector('#form-simulado');
  confere('as revisões não viram simulados na lista', (await page.$$('#lista-codigos [data-tipo=simulado]')).length === 0);
  await page.setViewportSize({ width: 390, height: 800 });
  await abrir();
  await page.click(`${REV} [data-acao=projetar]:not([data-codigo="${fora}"])`);
  confere('no celular nada vaza para o lado', await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth + 1));
  confere('sem erros no console', erros.length === 0, erros.join(' | '));
} finally {
  await browser.close();
  servidor.kill();
}
console.log(falhas ? `${falhas} falha(s)` : 'Aba Revisão: tudo certo');
process.exit(falhas ? 1 : 0);
