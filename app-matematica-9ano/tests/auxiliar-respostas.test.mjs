// O auxiliar de respostas dos testes acerta e erra de verdade em todas as questões publicadas (todos os tipos),
// e a resposta gravada passa na regra do painel. Sem isso, os testes com sorteio falham de vez em quando.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { respostaDeTeste } from './auxiliar-respostas.mjs';
import { avaliarResposta } from '../js/motor/avaliar.js';
import { respostaCoerente } from '../../painel-professor-9ano/js/import/regras-2.js';

const questoes = [1, 2, 3, 4].flatMap((b) => JSON.parse(readFileSync(new URL(`../js/data/2027/bimestre-${b}.json`, import.meta.url))).questoes);

test('auxiliar responde certo e errado em todas as questões publicadas', () => {
  assert.ok(questoes.length > 1000);
  const tipos = new Set();
  for (const q of questoes) {
    tipos.add(q.tipo);
    for (const certa of [true, false]) {
      const r = avaliarResposta(q, respostaDeTeste(q, certa));
      assert.ok(r.lida, `${q.id}: resposta não lida`);
      assert.equal(r.correta, certa, `${q.id} (${q.tipo}): esperava ${certa ? 'certa' : 'errada'}`);
      assert.ok(respostaCoerente(q.tipo, r.resposta), `${q.id} (${q.tipo}): o painel recusaria "${r.resposta}"`);
    }
  }
  assert.ok(tipos.size >= 9, `todos os tipos cobertos (${[...tipos].join(', ')})`);
});
