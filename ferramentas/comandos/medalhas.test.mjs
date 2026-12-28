// gerar-medalhas.mjs: refaz os 5 arquivos das medalhas e para quando o desenho está quebrado. Numa cópia do repositório.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { novaCaixa } from './caixa.mjs';

let cx;
before(() => { cx = novaCaixa(); });
after(() => cx.fechar());
const APP = 'app-matematica-9ano/js/ui/medalhas/pratica.js', DESENHO = 'materiais/medalhas-v3-3/conquistas-desenho.mjs';

test('refaz os arquivos apagados, iguais aos que estavam', () => {
  const antes = cx.ler(APP);
  cx.apagar(APP);
  const r = cx.rodar(['ferramentas/gerar-medalhas.mjs']);
  assert.equal(r.status, 0, r.saida);
  assert.match(r.saida, /OK {5}5 arquivos/);
  assert.ok(cx.ler(APP) === antes);
});

test('defeito plantado: gradiente que não existe para o gerador', () => {
  cx.escrever(DESENHO, cx.ler(DESENHO).replace('id="q1kbHd${uid}"', 'id="outro${uid}"'));
  const r = cx.rodar(['ferramentas/gerar-medalhas.mjs']);
  assert.notEqual(r.status, 0);
  assert.match(r.saida, /q1kbHd/);
});
