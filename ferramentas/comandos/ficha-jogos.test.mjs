// ficha-jogos.mjs: a ficha dos jogos de um bimestre para o professor revisar com o Gemini. Caminho normal,
// proteção da ficha que já existe, pedido errado e defeito plantado no gabarito. Tudo numa cópia do repositório.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { novaCaixa } from './caixa.mjs';

let cx;
before(() => { cx = novaCaixa(); });
after(() => cx.fechar());

const FICHA = 'materiais/lotes/jogos-1bim.md';
const DECIDA = 'app-matematica-9ano/js/data/jogos-decida.json';
const rodar = (...args) => cx.rodar(['ferramentas/ficha-jogos.mjs', ...args]);

test('grava a ficha com os três jogos, só com as habilidades do bimestre', () => {
  cx.apagar(FICHA);
  const r = rodar('--bimestre', '1');
  assert.equal(r.status, 0, r.saida);
  const ficha = cx.ler(FICHA);
  for (const titulo of ['## Decida rápido', '## Classifique', '## Qual é?']) assert.ok(ficha.includes(titulo), titulo);
  const doBimestre = new Set(cx.lerJson('conteudo-2027/indice.json').habilidades.filter((h) => h.bimestre === 1).map((h) => h.codigo));
  const citadas = [...ficha.matchAll(/^### (9[A-Z]\d\.\d+)/gm)].map((m) => m[1]);
  assert.ok(citadas.length > 10);
  assert.deepEqual(citadas.filter((h) => !doBimestre.has(h)), []);
  const modo = cx.lerJson(DECIDA).modos.find((m) => doBimestre.has(m.habilidade));
  assert.ok(ficha.includes(modo.itens[0].porque));
  assert.match(r.saida, /jogos-1bim\.md: \d+ modos, \d+ conjuntos e \d+ itens do Qual é\?/);
});

test('ficha que já existe não é apagada sem --substituir', () => {
  cx.escrever(FICHA, 'anotações do professor');
  const r = rodar('--bimestre', '1');
  assert.equal(r.status, 1, r.saida);
  assert.match(r.saida, /já existe/);
  assert.equal(cx.ler(FICHA), 'anotações do professor');
  assert.equal(rodar('--bimestre', '1', '--substituir').status, 0);
  assert.ok(cx.ler(FICHA).includes('## Decida rápido'));
});

test('sem bimestre válido explica o uso', () => {
  for (const args of [[], ['--bimestre', '7']]) {
    const r = rodar(...args);
    assert.equal(r.status, 1, r.saida);
    assert.match(r.saida, /Uso: node ferramentas\/ficha-jogos\.mjs --bimestre/);
  }
});

test('defeito plantado: item cujo gabarito não é nenhuma das opções derruba o comando', () => {
  const dados = cx.lerJson(DECIDA);
  const bim1 = new Set(cx.lerJson('conteudo-2027/indice.json').habilidades.filter((h) => h.bimestre === 1).map((h) => h.codigo));
  dados.modos.find((m) => bim1.has(m.habilidade)).itens[0].certa = 'zzz';
  cx.escrever(DECIDA, dados);
  const r = rodar('--bimestre', '1', '--substituir');
  assert.equal(r.status, 1, r.saida);
  assert.match(r.saida, /ERRO: .*gabarito/);
});
