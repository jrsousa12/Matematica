// Símbolos do perfil: a Lua precisa ter miolo. O desenho antigo pedia um arco pequeno demais para a distância entre as pontas;
// o navegador aumentava o raio, os dois arcos ficavam iguais e a lua sumia (defeito de 29/12/2026).
import test from 'node:test';
import assert from 'node:assert/strict';
import { instalarBancoFalso } from './auxiliar-banco-falso.mjs';

instalarBancoFalso();
const { avatar } = await import('../js/ui/avatares.js');

test('Lua: os dois arcos alcançam as pontas com raios diferentes', () => {
  const m = avatar('lua').match(/d="M(\S+) (\S+?)a(\d+) \d+ 0 1 0 (\S+) (\d+)A(\d+) \d+ 0 0 1 (\S+) (\S+?)z"/).slice(1).map(Number);
  const [x, y, fora, dx, dy, dentro, x2, y2] = m;
  assert.deepEqual([x2, y2], [x, y], 'o segundo arco volta ao começo');
  const pontas = Math.hypot(dx, dy);
  assert.ok(pontas < 2 * dentro && pontas < 2 * fora, 'nenhum raio é menor que o necessário');
  assert.notEqual(fora, dentro);
});
