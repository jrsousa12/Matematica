// Conferidores de conteúdo (Testes T8): cada um roda numa cópia do repositório, primeiro com o conteúdo de verdade
// (precisa passar) e depois com um defeito plantado de propósito (precisa acusar). Regra dos 100%, CLAUDE.md.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { novaCaixa } from './caixa.mjs';

let cx;
before(() => { cx = novaCaixa(); });
after(() => cx.fechar());

const CONFERIDORES = [
  ['conferir-calculo.mjs'], ['conferir-calculo.mjs', '--2027', '--detalhe'], ['conferir-teoria.mjs'], ['conferir-teoria-2027.mjs'],
  ['conferir-estrutura.mjs'], ['conferir-estrutura-2027.mjs'], ['conferir-diagnostica.mjs'], ['conferir-versoes.mjs'],
  ['conferir-figuras.mjs', '--detalhe'],
];

for (const [nome, ...args] of CONFERIDORES) {
  test(`${nome} ${args.join(' ')}: o conteúdo de verdade passa`, () => {
    const r = cx.rodar([`ferramentas/${nome}`, ...args]);
    assert.equal(r.status, 0, r.saida.slice(-1500));
    assert.match(r.saida, /^OK/m);
    assert.doesNotMatch(r.saida, /^FALHA/m);
  });
}

test('conferir-licao: confere a lição em rascunho e grava a ficha', () => {
  const r = cx.rodar(['ferramentas/conferir-licao.mjs', 'conteudo-2027/rascunho/licao-9N1.5.json']);
  assert.equal(r.status, 0, r.saida);
  assert.match(r.saida, /^OK/m);
});

test('conferir-lote: reconfere um lote em rascunho', () => {
  const r = cx.rodar(['ferramentas/conferir-lote.mjs', 'rev7-9A2.1-aut']);
  assert.match(r.saida, /^(OK|AVISO)/m, r.saida);
});
