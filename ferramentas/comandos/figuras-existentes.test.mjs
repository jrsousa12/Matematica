// figura-em-existente.mjs e aprovar-figuras.mjs: figura em questões que já estão no banco (rascunho, ficha, aprovação e conferidores).
// Tudo numa cópia do repositório, com um defeito plantado.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { novaCaixa } from './caixa.mjs';

let cx;
before(() => {
  cx = novaCaixa();
  ['9N2.3', '9A2.1', '9N1.5-2', '9N2.1-2'].flatMap((h) => [`conteudo-2027/rascunho/figuras-${h}.json`, `materiais/lotes/figuras-${h}.md`, `materiais/lotes/figuras-${h}`]).forEach((a) => cx.apagar(a));   // o que já foi gerado de verdade não vale aqui
  // O banco de verdade já tem as figuras aprovadas (21/12/2026). Na caixa, as habilidades voltam ao estado de antes (sem figura, enunciado antigo).
  const antes = JSON.parse(readFileSync(new URL('./apoio/figuras-enunciados-antes.json', import.meta.url), 'utf8'));
  for (const [h, ids] of Object.entries(antes)) {
    const rel = `conteudo-2027/questoes/${h}.json`, banco = cx.lerJson(rel);
    // Questões que já nasceram com figura (lote de fáceis de 24/12/2026) saem da caixa.
    cx.escrever(rel, banco.filter((q) => ids[q.id] || !q.figura).map((q) => (ids[q.id] ? (({ figura, ...resto }) => ({ ...resto, enunciado: ids[q.id] }))(q) : q)));
  }
});
after(() => cx.fechar());

test('figura-em-existente: sem habilidade ou sem regras, avisa e para', () => {
  assert.equal(cx.rodar(['ferramentas/figura-em-existente.mjs']).status, 1);
  const r = cx.rodar(['ferramentas/figura-em-existente.mjs', '--habilidade', '9G1.1']);
  assert.equal(r.status, 1);
  assert.match(r.saida, /Ainda não há regras para 9G1\.1/);
});

test('figura-em-existente: defeito plantado (molde que não existe) recusa tudo e não grava nada', () => {
  cx.trocar('ferramentas/figuras-existentes/regras/9N2.3.mjs', "molde: 'tabela', dados: { titulo, cabecalho, linhas }", "molde: 'nao_existe', dados: { titulo, cabecalho, linhas }");
  const r = cx.rodar(['ferramentas/figura-em-existente.mjs', '--habilidade', '9N2.3']);
  assert.equal(r.status, 1);
  assert.match(r.saida, /FALHA 9N2\.3_q001: figura: o molde "nao_existe" não existe/);
  assert.match(r.saida, /Nada foi gravado/);
  assert.ok(!cx.existe('conteudo-2027/rascunho/figuras-9N2.3.json'));
  cx.trocar('ferramentas/figuras-existentes/regras/9N2.3.mjs', "molde: 'nao_existe', dados: { titulo, cabecalho, linhas }", "molde: 'tabela', dados: { titulo, cabecalho, linhas }");
});

test('figura-em-existente + aprovar-figuras: rascunho, ficha, figuras, aprovação com --menos e conferidores', () => {
  const r = cx.rodar(['ferramentas/figura-em-existente.mjs', '--habilidade', '9N2.3']);
  assert.equal(r.status, 0, r.saida);
  assert.match(r.saida, /Figuras de 9N2\.3: 5\d questões ajustadas/);
  const rasc = cx.lerJson('conteudo-2027/rascunho/figuras-9N2.3.json');
  assert.ok(rasc.length >= 46, 'metade das 91 questões ou mais');
  assert.ok(rasc.every((q) => q.figura?.molde === 'tabela'));
  assert.match(cx.ler('materiais/lotes/figuras-9N2.3.md'), /\*\*Antes:\*\*[\s\S]*\*\*Agora:\*\*/);
  assert.match(cx.ler(`materiais/lotes/figuras-9N2.3/${rasc[0].id}.svg`), /<svg/);
  const antes = cx.lerJson('conteudo-2027/questoes/9N2.3.json');
  assert.ok(antes.every((q) => !q.figura), 'o banco não muda antes da aprovação');

  const d = cx.rodar(['ferramentas/aprovar-figuras.mjs', 'figuras-9N2.3', '--menos', '9N2.3_q052']);
  assert.equal(d.status, 0, d.saida);
  assert.match(d.saida, /de fora: 9N2\.3_q052/);
  const depois = cx.lerJson('conteudo-2027/questoes/9N2.3.json');
  assert.equal(depois.length, antes.length, 'nenhuma questão entra nem sai');
  assert.ok(depois.find((q) => q.id === '9N2.3_q001').figura);
  assert.ok(!depois.find((q) => q.id === '9N2.3_q052').figura, 'a recusada fica como estava');
  const q = (id, lista) => lista.find((x) => x.id === id);
  for (const campo of ['alternativas', 'correta', 'explicacao_erro']) assert.deepEqual(q('9N2.3_q001', depois)[campo], q('9N2.3_q001', antes)[campo]);
  assert.ok(!cx.existe('conteudo-2027/rascunho/figuras-9N2.3.json'), 'o rascunho sai depois de aprovado');
  assert.match(cx.ler('materiais/lotes/figuras-9N2.3.md'), /Aprovado em \d{4}-\d\d-\d\d/);
  assert.ok(cx.lerJson('app-matematica-9ano/js/data/2027/bimestre-1.json'), 'publicado no app');

  for (const [script, args] of [['conferir-estrutura-2027.mjs', []], ['conferir-calculo.mjs', ['--2027']], ['conferir-figuras.mjs', []]]) {
    const c = cx.rodar([`ferramentas/${script}`, ...args]);
    assert.equal(c.status, 0, `${script}: ${c.saida.slice(-400)}`);
  }
});

test('aprovar-figuras: erros de uso (sem lote, lote que não existe, ID que não é do lote, nada sobrando)', () => {
  assert.equal(cx.rodar(['ferramentas/aprovar-figuras.mjs']).status, 1);
  const a = cx.rodar(['ferramentas/aprovar-figuras.mjs', 'figuras-9X9.9']);
  assert.equal(a.status, 1);
  assert.match(a.saida, /Não existe o rascunho/);
  cx.escrever('conteudo-2027/rascunho/figuras-9N2.3.json', [{ id: '9N2.3_q001', habilidade: '9N2.3' }]);
  const b = cx.rodar(['ferramentas/aprovar-figuras.mjs', 'figuras-9N2.3', '--menos', '9N2.3_q999']);
  assert.equal(b.status, 1);
  assert.match(b.saida, /nenhuma questão do lote tem o ID: 9N2\.3_q999/);
  const c = cx.rodar(['ferramentas/aprovar-figuras.mjs', 'figuras-9N2.3', '--menos', '9N2.3_q001']);
  assert.equal(c.status, 1);
  assert.match(c.saida, /Nenhuma questão sobrou/);
  const d = cx.rodar(['ferramentas/aprovar-figuras.mjs', 'figuras-9N2.3']);
  assert.equal(d.status, 1);
  assert.match(d.saida, /já tem figura no banco/);
});

test('9A2.1: a tabela de duas colunas com o "?" entra no banco e os conferidores continuam passando', () => {
  const r = cx.rodar(['ferramentas/figura-em-existente.mjs', '--habilidade', '9A2.1']);
  assert.equal(r.status, 0, r.saida);
  const rasc = cx.lerJson('conteudo-2027/rascunho/figuras-9A2.1.json');
  assert.ok(rasc.length >= 34, 'metade das 67 questões ou mais');
  assert.ok(rasc.some((q) => q.figura.dados.linhas.some((l) => l.includes('?'))), 'as perguntas levam a linha do "?"');
  const d = cx.rodar(['ferramentas/aprovar-figuras.mjs', 'figuras-9A2.1']);
  assert.equal(d.status, 0, d.saida);
  assert.equal(cx.lerJson('conteudo-2027/questoes/9A2.1.json').filter((q) => q.figura).length, rasc.length);
  for (const [script, args] of [['conferir-estrutura-2027.mjs', []], ['conferir-calculo.mjs', ['--2027']], ['conferir-figuras.mjs', []]]) {
    const c = cx.rodar([`ferramentas/${script}`, ...args]);
    assert.equal(c.status, 0, `${script}: ${c.saida.slice(-400)}`);
  }
});

test('9N1.5 e 9N2.1, 2ª parte: --lote guarda a ficha antiga, a página mostra tudo e as migradas entram e sobrevivem à migração', () => {
  const pagina = 'materiais/lotes/pagina-teste.html', lotes = ['figuras-9N1.5-2', 'figuras-9N2.1-2'];
  const fichaAntiga = cx.ler('materiais/lotes/figuras-9N1.5.md');
  for (const [h, n] of [['9N1.5', 34], ['9N2.1', 32]]) {
    const r = cx.rodar(['ferramentas/figura-em-existente.mjs', '--habilidade', h, '--lote', `figuras-${h}-2`]);
    assert.equal(r.status, 0, r.saida);
    assert.equal(cx.lerJson(`conteudo-2027/rascunho/figuras-${h}-2.json`).length, n);
  }
  assert.equal(cx.ler('materiais/lotes/figuras-9N1.5.md'), fichaAntiga, 'a ficha já aprovada não muda');

  assert.equal(cx.rodar(['ferramentas/pagina-figuras.mjs', ...lotes]).status, 1, 'sem --saida, avisa e para');
  assert.match(cx.rodar(['ferramentas/pagina-figuras.mjs', 'nao-existe', '--saida', pagina]).saida, /Não existe o rascunho nao-existe/);
  const p = cx.rodar(['ferramentas/pagina-figuras.mjs', ...lotes, '--saida', pagina]);
  assert.equal(p.status, 0, p.saida);
  const html = cx.ler(pagina);
  assert.equal(html.match(/<article class="cartao"/g).length, 66);
  assert.equal(html.match(/<div class="fig"><svg/g).length, 66, 'todo cartão tem a figura desenhada');
  assert.match(html, /Resposta: verdadeiro/);
  assert.match(html, /Resposta: 5\/8/);
  assert.match(html, /B\) 749 \(certa\)/);

  for (const lote of lotes) { const d = cx.rodar(['ferramentas/aprovar-figuras.mjs', lote]); assert.equal(d.status, 0, d.saida); }
  const q = () => cx.lerJson('conteudo-2027/questoes/9N1.5.json').find((x) => x.id === 'b01_q06');
  const aprovada = q();
  assert.equal(aprovada.figura.molde, 'tabela');
  assert.equal(aprovada.contextualizada, true);
  const m = cx.rodar(['ferramentas/migrar-2027.mjs']);
  assert.equal(m.status, 0, m.saida);
  assert.deepEqual(q().figura, aprovada.figura, 'migrar de novo não apaga a figura');
  assert.equal(q().enunciado, aprovada.enunciado);
  for (const [script, args] of [['conferir-estrutura-2027.mjs', []], ['conferir-calculo.mjs', ['--2027']], ['conferir-figuras.mjs', []]]) {
    const c = cx.rodar([`ferramentas/${script}`, ...args]);
    assert.equal(c.status, 0, `${script}: ${c.saida.slice(-400)}`);
  }
});

test('--trocar: a figura que mostrava a resposta dá lugar a outra; a recusada fica com a de hoje', () => {
  ['conteudo-2027/rascunho/trocas-9E2.3.json', 'materiais/lotes/trocas-9E2.3.md', 'materiais/lotes/trocas-9E2.3'].forEach((a) => cx.apagar(a));
  const rel = 'conteudo-2027/questoes/9E2.3.json', velha = { molde: 'tabela', dados: { cabecalho: ['a', 'b'], linhas: [['1', '2']] } }, ids = ['9E2.3_q055', '9E2.3_q058', '9E2.3_q080'];
  cx.escrever(rel, cx.lerJson(rel).map((q) => (ids.includes(q.id) ? { ...q, figura: velha } : q)));   // vale antes e depois da aprovação de verdade
  const antes = cx.lerJson(rel);
  assert.match(cx.rodar(['ferramentas/figura-em-existente.mjs', '--habilidade', '9G1.1', '--trocar']).saida, /regras\/trocas-9G1\.1\.mjs/);
  const r = cx.rodar(['ferramentas/figura-em-existente.mjs', '--habilidade', '9E2.3', '--trocar']);
  assert.equal(r.status, 0, r.saida);
  assert.deepEqual(cx.lerJson('conteudo-2027/rascunho/trocas-9E2.3.json').map((q) => q.id), ids);
  assert.match(cx.ler('materiais/lotes/trocas-9E2.3.md'), /trocam a figura/);
  const d = cx.rodar(['ferramentas/aprovar-figuras.mjs', 'trocas-9E2.3', '--menos', '9E2.3_q058']);
  assert.equal(d.status, 0, d.saida);
  assert.match(d.saida, /2 questões/);
  assert.match(cx.ler('materiais/lotes/trocas-9E2.3.md'), /2 questões trocaram de figura; ficaram como estavam: 9E2\.3_q058/);
  const depois = cx.lerJson(rel);
  assert.deepEqual(depois.find((q) => q.id === '9E2.3_q058').figura, velha);
  assert.equal(depois.find((q) => q.id === '9E2.3_q080').figura.dados.titulo, 'O que o grupo fez');
  assert.deepEqual(depois.map(({ figura, ...q }) => q), antes.map(({ figura, arquivo, habilidadeDoArquivo, ...q }) => (ids.includes(q.id) && q.id !== '9E2.3_q058' ? q : { ...q, ...(arquivo && { arquivo }), ...(habilidadeDoArquivo && { habilidadeDoArquivo }) })), 'só a figura muda');
});
