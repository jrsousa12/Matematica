// Geradores e comandos de consulta (Testes T8): cada um roda numa cópia do repositório e o teste confere o que saiu.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { novaCaixa } from './caixa.mjs';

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
