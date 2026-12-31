// ficha-contas.mjs: a ficha com as explicações e os erros das "Contas do dia". Numa cópia do repositório.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { novaCaixa } from './caixa.mjs';

let cx;
before(() => { cx = novaCaixa(); });
after(() => cx.fechar());
const FICHA = 'materiais/lotes/textos-contas.md';
const rodar = (...args) => cx.rodar(['ferramentas/ficha-contas.mjs', ...args]);

test('traz os 10 degraus e todo tipo de erro que o motor reconhece', () => {
  cx.apagar(FICHA);
  const r = rodar();
  assert.equal(r.status, 0, r.saida);
  assert.match(r.saida, /10 degraus, \d+ contas/);
  const f = cx.ler(FICHA);
  assert.equal([...f.matchAll(/^## Degrau \d+/gm)].length, 10);
  assert.ok(f.includes('75: Faltou o “vai um”') && f.includes('−10 ou 10: Os sinais são diferentes'));
  // Título fixo novo no código e sem exemplo na ficha: o professor ficaria sem revisar
  for (const a of ['colunas', 'inteiros', 'decimais', 'fracoes', 'sinais']) {
    for (const [, titulo] of cx.ler(`app-matematica-9ano/js/motor/contas-${a}.js`).matchAll(/erro\([^\n]*?, '([A-ZÀ-Ú“][^']+)'\)/g)) assert.ok(f.includes(titulo), titulo);
  }
});

test('ficha que já existe não é apagada sem --substituir', () => {
  cx.escrever(FICHA, 'anotações do professor');
  assert.equal(rodar().status, 1);
  assert.equal(cx.ler(FICHA), 'anotações do professor');
  assert.equal(rodar('--substituir').status, 0);
  assert.match(cx.ler(FICHA), /Degrau 10/);
});
