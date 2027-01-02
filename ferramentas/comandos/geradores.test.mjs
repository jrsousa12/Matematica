// Geradores e comandos de consulta (Testes T8): cada um roda numa cópia do repositório e o teste confere o que saiu.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { novaCaixa } from './caixa.mjs';
import { lerConteudo } from '../conteudo/leitor.mjs';
import { questoesComAviso } from '../../painel-professor-9ano/js/analytics/distratores.js';

let cx;
before(() => { cx = novaCaixa(); });
after(() => cx.fechar());

test('buscar: padrão, intervalo, id e resumo', () => {
  assert.match(cx.rodar(['ferramentas/buscar.mjs', 'HANDOFF.md', 'Estado atual', '--contexto', '1']).saida, /Estado atual/);
  assert.match(cx.rodar(['ferramentas/buscar.mjs', 'HANDOFF.md', '--linhas', '1-3']).saida, /HANDOFF/);
  assert.match(cx.rodar(['ferramentas/buscar.mjs', 'dados', '--id', 'b01_q01']).saida, /b01_q01/);
  assert.match(cx.rodar(['ferramentas/buscar.mjs', 'HANDOFF.md', '--resumo']).saida, /linhas/);
});

test('gerar-snapshots: alunos fictícios no 1.0 e no 2.0', () => {
  let r = cx.rodar(['ferramentas/gerar-snapshots.mjs', '--hoje', '2026-03-20', '--semente', '9']);
  assert.equal(r.status, 0, r.saida);
  r = cx.rodar(['ferramentas/gerar-snapshots.mjs', '--schema', '2.0', '--hoje', '2026-03-20']);
  assert.equal(r.status, 0, r.saida);
  assert.ok(cx.existe('ferramentas/saida/snapshots-2.0'));
});

// Sem isto, os testes do painel dependiam da sorte: com o banco maior, a tabela de questões que confundem ficava vazia.
test('gerar-snapshots: qualquer que seja o sorteio, uma questão confunde a turma e os totais continuam certos', () => {
  const { questoes } = lerConteudo();
  for (const semente of ['1', '9', '30']) {
    cx.rodar(['ferramentas/gerar-snapshots.mjs', '--schema', '2.0', '--hoje', '2026-03-20', '--semente', semente, '--saida', `ferramentas/saida/s${semente}`]);
    const alunos = cx.listar(`ferramentas/saida/s${semente}`).filter((f) => f.endsWith('2026-03-20.json')).map((f) => cx.lerJson(`ferramentas/saida/s${semente}/${f}`));
    assert.ok(questoesComAviso(alunos, questoes).some((q) => q.forte), `semente ${semente}`);
    for (const a of alunos) for (const r of a.respostas) assert.ok(a.sessoes.find((s) => s.id === r.sessao_id)?.questoes_ids.includes(r.questao_id) ?? true);
  }
});

test('gerar-codigo-simulado: gera e lê o código', () => {
  const r = cx.rodar(['ferramentas/gerar-codigo-simulado.mjs', '--bimestre', '1', '--quantidade', '5', '--semente', '77']);
  assert.equal(r.status, 0, r.saida);
  const codigo = r.saida.match(/S-[A-Z0-9]{4}-[A-Z0-9]{4}/)[0];
  const l = cx.rodar(['ferramentas/gerar-codigo-simulado.mjs', '--ler', codigo]);
  assert.equal(l.status, 0, l.saida);
  assert.match(l.saida, /bimestre|Bimestre/);
});

test('exportar-revisao e exportar-revisao-2027 gravam as fichas', () => {
  assert.equal(cx.rodar(['ferramentas/exportar-revisao.mjs']).status, 0);
  assert.equal(cx.rodar(['ferramentas/exportar-revisao-2027.mjs']).status, 0);
  assert.match(cx.ler('materiais/revisao-conteudo.md'), /\S/);
});

test('gerar-pedido-ia: pedido por habilidade e por bimestre', () => {
  let r = cx.rodar(['ferramentas/gerar-pedido-ia.mjs', '--habilidade', '9N1.11', '--quantidade', '5']);
  assert.equal(r.status, 0, r.saida);
  r = cx.rodar(['ferramentas/gerar-pedido-ia.mjs', '--bimestre', '1', '--tipos-novos']);
  assert.equal(r.status, 0, r.saida);
  r = cx.rodar(['ferramentas/gerar-pedido-ia.mjs', '--habilidade', '9N1.5', '--so-tipos-novos', '--numero', '6']);
  assert.match(r.saida, /pedido de 12 questões .*só tipos novos/);
  assert.equal(cx.lerJson('materiais/pedidos-gemini/9N1.5.codigos.json')[0].codigo, '9N1.5-L6-01');
  r = cx.rodar(['ferramentas/gerar-pedido-ia.mjs', '--habilidade', '9N1.11']);
  assert.match(r.saida, /pedido de 50 questões/, 'o padrão do lote é 50');
  assert.equal(cx.lerJson('materiais/pedidos-gemini/9N1.11.codigos.json').length, 50);
  assert.equal(cx.rodar(['ferramentas/gerar-pedido-ia.mjs', '--habilidade', '9N1.11', '--quantidade', '51']).status, 1, 'acima de 50 não vale');
  r = cx.rodar(['ferramentas/gerar-pedido-ia.mjs', '--habilidade', '9N1.7']);
  assert.equal(r.status, 0, r.saida);
  assert.equal(cx.lerJson('materiais/pedidos-gemini/9N1.7.codigos.json').filter((s) => s.imagem).length, 25, 'metade com imagem também em habilidade de Números');
});

test('exportar-kahoot: planilha da habilidade', () => {
  const r = cx.rodar(['ferramentas/exportar-kahoot.mjs', '--habilidade', '9N1.5', '--quantidade', '5']);
  assert.equal(r.status, 0, r.saida);
  assert.ok(cx.existe('ferramentas/saida/kahoot-9N1.5.xlsx'));
});

test('figura.mjs: listar, buscar, ver, folha, conteudo e catalogo', () => {
  for (const args of [['listar'], ['buscar', 'triângulo'], ['ver', 'reta_numerica'], ['folha'], ['conteudo'], ['catalogo']]) {
    const r = cx.rodar(['ferramentas/figuras/figura.mjs', ...args]);
    assert.equal(r.status, 0, `${args}: ${r.saida.slice(-800)}`);
    assert.doesNotMatch(r.saida, /não existe/);
  }
  assert.ok(cx.existe('ferramentas/saida/figuras/reta_numerica.html'));
  assert.match(cx.rodar(['ferramentas/figuras/figura.mjs', 'ver', 'molde-que-nao-existe']).saida, /não existe\. Use "listar"/);
});

test('analisar-questoes: lê os alunos fictícios', () => {
  const r = cx.rodar(['ferramentas/analisar-questoes.mjs', '--min', '1', '--todas']);
  assert.equal(r.status, 0, r.saida.slice(-800));
});

test('gerar-documentos: os PDFs do painel', () => {
  const r = cx.rodar(['ferramentas/gerar-documentos.mjs']);
  assert.equal(r.status, 0, r.saida.slice(-800));
});

test('exportar-svg: SVG avulso com cores fixas (claro e escuro) e as recusas', () => {
  const dados = '{"a":6,"b":8,"mostrar":"areas"}';
  let r = cx.rodar(['ferramentas/figuras/exportar-svg.mjs', 'pitagoras', dados]);
  assert.equal(r.status, 0, r.saida);
  const claro = cx.ler('ferramentas/saida/figuras/pitagoras.svg');
  assert.match(claro, /^<svg [^>]*xmlns="http:\/\/www\.w3\.org\/2000\/svg"/);
  assert.doesNotMatch(claro, /var\(--/, 'nenhuma variável de cor sobra');
  r = cx.rodar(['ferramentas/figuras/exportar-svg.mjs', 'pitagoras', dados, 'ferramentas/saida/escuro.svg', '--escuro']);
  assert.match(r.saida, /tema escuro/);
  const escuro = cx.ler('ferramentas/saida/escuro.svg');
  assert.doesNotMatch(escuro, /var\(--|currentColor/);
  assert.match(escuro, /<rect width="100%" height="100%" fill="#1a202d"\/>/);
  assert.match(claro, /#2a52be/, 'azul do tema claro');
  assert.match(escuro, /#7f9cff/, 'azul do tema escuro');
  assert.equal(cx.rodar(['ferramentas/figuras/exportar-svg.mjs']).status, 1);
  assert.match(cx.rodar(['ferramentas/figuras/exportar-svg.mjs', 'pitagoras', '{quebrado']).saida, /JSON de dados invalido/);
  const ruim = cx.rodar(['ferramentas/figuras/exportar-svg.mjs', 'pitagoras', '{"a":-1}']);
  assert.equal(ruim.status, 1);
  assert.match(ruim.saida, /Erros de validacao/);
});

test('figura.mjs prancha: foto WebP de referência para o Gemini', () => {
  const r = cx.rodar(['ferramentas/figuras/figura.mjs', 'prancha']);
  assert.equal(r.status, 0, r.saida);
  assert.match(r.saida, /prancha-de-referencia\.webp \(1000 px/);
  assert.equal(cx.lerBytes('materiais/para-gemini/prancha-de-referencia.webp').toString('latin1', 8, 12), 'WEBP');
});
