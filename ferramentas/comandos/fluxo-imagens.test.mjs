// Fase 6, passo 6.1g (fechamento): a volta inteira de uma questão com imagem, do zip do Gemini ao celular, numa cópia do
// repositório: zip -> receber-lote -> conferência do Claude -> aprovar-lote (que publica) -> app aberto num navegador
// com a imagem na questão, baixada em silêncio e abrindo em modo avião. Os passos soltos já têm os seus testes
// (imagens.test.mjs, imagens/imagens.test.mjs, tests/e2e-imagem*.mjs); este confere que eles se encaixam.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { spawn } from 'node:child_process';
import { novaCaixa } from './caixa.mjs';
import { zipSemCompressao } from '../kahoot/kahoot.mjs';
import { svgTeste } from '../imagens/apoio-teste.mjs';
import { chromium } from '../cobertura/navegador.mjs';

const HAB = '9G1.1', PORTA = 8094, APP = `http://localhost:${PORTA}/app-matematica-9ano/`;
let cx, servidor;
before(() => { cx = novaCaixa(); });
after(() => { servidor?.kill(); cx.fechar(); });

const questao = (spec, i) => ({
  codigo: spec.codigo, tipo: 'verdadeiro_falso', dificuldade: 'facil', contextualizada: false, correta: true,
  enunciado: spec.imagem ? `Na figura, o triângulo T${i} é retângulo.` : `O triângulo T${i} tem três lados.`,
  ...(spec.imagem ? { imagem: { descricao: `Triângulo T${i} com os lados 3, 4 e 5 cm.` } } : {}),
  explicacao_acerto: 'Correto! É isso mesmo.', explicacao_erro: 'É verdadeiro, confira os lados.',
});

test('do zip do Gemini ao conteúdo publicado: receber, conferir, aprovar e publicar', () => {
  assert.equal(cx.rodar(['ferramentas/gerar-pedido-ia.mjs', '--habilidade', HAB, '--quantidade', '6', '--numero', '5']).status, 0);
  const specs = cx.lerJson(`materiais/pedidos-gemini/${HAB}.codigos.json`);
  const comImagem = specs.filter((s) => s.imagem);
  assert.equal(comImagem.length, 3);
  cx.escreverBytes('lote.zip', zipSemCompressao([
    ['lote/questoes.json', JSON.stringify(specs.map((s, i) => questao(s, i + 1)))],
    ...comImagem.map((s) => [`lote/${s.codigo}.svg`, svgTeste()]),
  ]));
  const r = cx.rodar(['ferramentas/receber-lote.mjs', 'lote.zip', '--habilidade', HAB, '--lote', 'fluxo']);
  assert.equal(r.status, 0, r.saida);
  assert.match(r.saida, /Lote fluxo: 6 aceitas, 0 recusadas/);

  const ids = cx.lerJson('conteudo-2027/rascunho/fluxo.json').filter((q) => q.imagem).map((q) => q.id);
  assert.equal(cx.rodar(['ferramentas/aprovar-lote.mjs', 'fluxo']).status, 1, 'sem a conferência do Claude o lote não passa');
  for (const id of ids) assert.equal(cx.rodar(['ferramentas/imagens/conferencia.mjs', 'fluxo', id, 'ok']).status, 0);
  // Só as imagens da própria habilidade: o bimestre também guarda as de outras habilidades, e a HAB pode ganhar imagens reais.
  const bimestre = cx.lerJson('app-matematica-9ano/js/data/2027/indice.json').habilidades.find((h) => h.codigo === HAB).bimestre;
  const comImagemDaHab = () => cx.lerJson(`app-matematica-9ano/js/data/2027/bimestre-${bimestre}.json`).questoes.filter((q) => q.habilidade === HAB && q.imagem);
  const jaExistiam = comImagemDaHab().length;
  const ap = cx.rodar(['ferramentas/aprovar-lote.mjs', 'fluxo']);
  assert.equal(ap.status, 0, ap.saida);

  const publicadas = comImagemDaHab();
  assert.equal(publicadas.length, jaExistiam + 3, 'as 3 questões com imagem chegaram ao conteúdo do app');
  for (const q of publicadas) assert.ok(cx.existe(`app-matematica-9ano/imagens/2027/${HAB}/${q.imagem.arquivo}`), q.id);
  assert.equal(cx.rodar(['ferramentas/conferir-versoes.mjs']).status, 0, 'versões e imagens publicadas em dia');
  // O app guarda as imagens do bimestre inteiro (de todas as habilidades dele), não só as da HAB.
  const totalDoBimestre = cx.lerJson('app-matematica-9ano/js/data/2027/indice.json').bimestres.find((b) => b.numero === bimestre).imagens.length;
  cx.escrever('combinado.json', { bimestre, ids: publicadas.map((q) => q.id), totalDoBimestre });
});

test('no app: a questão publicada mostra a imagem, o app guarda as imagens em silêncio e elas abrem em modo avião', async () => {
  const { bimestre, ids, totalDoBimestre } = cx.lerJson('combinado.json');
  const calendario = cx.lerJson('app-matematica-9ano/js/data/calendario.json');
  calendario.habilidades = [{ codigo: HAB, desde: '2026-12-01' }];
  cx.escrever('app-matematica-9ano/js/data/calendario.json', calendario);
  servidor = spawn('python3', ['-m', 'http.server', String(PORTA)], { cwd: cx.pasta, stdio: 'ignore' });
  await new Promise((r) => setTimeout(r, 1000));
  const browser = await chromium.launch();
  try {
    const ctx = await browser.newContext({ serviceWorkers: 'allow', viewport: { width: 390, height: 800 } });
    const page = await ctx.newPage();
    const erros = [];
    page.on('pageerror', (e) => erros.push(e.message));
    await page.clock.setFixedTime(new Date('2027-02-15T10:00:00-03:00'));
    await page.goto(APP + 'index.html');
    await page.evaluate(() => navigator.serviceWorker.ready);
    const guardadas = () => page.evaluate(async () => (await (await caches.open('mat9-imagens')).keys()).length);
    // Para assim que chega ao esperado (na 1ª abertura, até 40); teto de 30 s para o computador cheio.
    const esperar = async (quantas) => { for (let i = 0; i < 120 && (await guardadas()) < quantas; i++) await page.waitForTimeout(250); };
    await esperar(Math.min(40, totalDoBimestre));
    // Uma abertura guarda no máximo 40 imagens (MAXIMO_POR_ABERTURA, para não pesar no celular): o resto vem na abertura seguinte.
    if ((await guardadas()) < totalDoBimestre) { await page.reload(); await page.evaluate(() => navigator.serviceWorker.ready); await esperar(totalDoBimestre); }
    assert.equal(await guardadas(), totalDoBimestre, 'o app baixou, em silêncio, as imagens do bimestre da habilidade liberada');

    const mostrar = () => page.evaluate(async ([b, id]) => {
      const q = (await (await fetch(`js/data/2027/bimestre-${b}.json`)).json()).questoes.find((x) => x.id === id);
      const ui = await import('./js/ui/questao-ui.js');
      document.body.innerHTML = '<main id="t" class="card"></main>';
      document.getElementById('t').innerHTML = ui.corpoQuestao(q);
      const img = document.querySelector('.imagem-questao');
      if (img) await new Promise((r) => { if (img.complete) r(); else { img.onload = r; img.onerror = r; } });
      return { alt: img?.alt, largura: img?.naturalWidth, falta: !!document.querySelector('.imagem-falta'), descricao: q.imagem.descricao };
    }, [bimestre, ids[0]]);
    const online = await mostrar();
    assert.ok(online.largura > 0 && !online.falta, 'a questão publicada mostra a imagem de verdade');
    assert.equal(online.alt, online.descricao);

    await ctx.setOffline(true);
    const avião = await mostrar();
    assert.ok(avião.largura > 0 && !avião.falta, 'em modo avião a imagem baixada continua na questão');
    await ctx.setOffline(false);
    assert.deepEqual(erros, []);
  } finally {
    await browser.close();
  }
});
