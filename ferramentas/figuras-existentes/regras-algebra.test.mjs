// Regras da 9A1.1, 9A1.2 e 9A2.3: balança nas equações e tabela nos problemas.
import test from 'node:test';
import assert from 'node:assert/strict';
import { aplicarAjustes } from './aplicar.mjs';
import { lerConteudo } from '../conteudo/leitor.mjs';

const CASOS = { '9A1.1': [7, 'balanca'], '9A1.2': [4, 'tabela'], '9A2.3': [3, 'tabela'] };

test('álgebra: cada regra gera a figura certa e passa no conferidor, antes ou depois de aprovada', async () => {
  const c = lerConteudo();
  for (const [hab, [n, molde]] of Object.entries(CASOS)) {
    const { gerarAjustes } = await import(`./regras/${hab}.mjs`);
    // tira a figura para o teste valer também depois que o lote entrar no banco
    const base = c.questoes.filter((q) => q.habilidade === hab).map(({ figura, ...q }) => ({ ...q, enunciado: 'Texto.' }));
    const { ajustes, sem } = gerarAjustes(base);
    assert.equal(ajustes.length, n, hab);
    assert.ok(sem.length > 0);
    ajustes.forEach((a) => assert.equal(a.figura.molde, molde));
    assert.deepEqual(aplicarAjustes(base, ajustes, new Set([hab])).problemas, []);
  }
});
