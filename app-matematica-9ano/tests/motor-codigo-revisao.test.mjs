import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { criarCodigoRevisao, lerCodigoRevisao, posicoesDe, montarRevisao } from '../js/motor/codigo-revisao.js';

const dados = new URL('../js/data/2027/', import.meta.url);
const ler = (f) => JSON.parse(readFileSync(new URL(f, dados), 'utf8'));
const habilidades = ler('indice.json').habilidades;
const questoes = readdirSync(dados).filter((f) => f.startsWith('bimestre-')).flatMap((f) => ler(f).questoes);
const conteudo = { habilidades, questoes };

test('o código guarda habilidades de bimestres diferentes, quantidade e semente', () => {
  const posicoes = posicoesDe(habilidades, ['9A1.5', '9N1.5', '9G2.4']);
  const codigo = criarCodigoRevisao({ posicoes, quantidade: 15, semente: 200 });
  assert.match(codigo, /^R-\w{4}-\w{4}-\w{3}$/);
  const lido = lerCodigoRevisao(codigo.toLowerCase().replace(/-/g, ' '));
  assert.deepEqual([lido.valido, lido.codigo, lido.quantidade, lido.semente, lido.posicoes.length], [true, codigo, 15, 200, 3]);
  assert.equal(lerCodigoRevisao(codigo.slice(1)).codigo, codigo);
});

test('todas as combinações de tamanho vão e voltam, e um caractere trocado é recusado', () => {
  for (let n = 1; n <= 6; n++) {
    const posicoes = Array.from({ length: n }, (_, i) => 62 - i * 7).sort((a, b) => a - b);
    const codigo = criarCodigoRevisao({ posicoes, quantidade: 20, semente: n });
    assert.deepEqual(lerCodigoRevisao(codigo).posicoes, posicoes);
    const trocado = codigo.slice(0, -1) + (codigo.endsWith('A') ? 'B' : 'A');
    assert.equal(lerCodigoRevisao(trocado).valido, false);
  }
  for (const ruim of [null, '', 'S-AAAA-AAAA', 'R-AAAA-AAAA-AA0', 'ZZZZZZZZZZZ', '22222222222']) assert.equal(lerCodigoRevisao(ruim).valido, false, String(ruim));
});

test('escolhas fora da regra são recusadas', () => {
  const base = { posicoes: [0], quantidade: 10, semente: 1 };
  for (const x of [{ posicoes: [] }, { posicoes: [0, 1, 2, 3, 4, 5, 6] }, { posicoes: [63] }, { quantidade: 7 }, { semente: 256 }]) {
    assert.throws(() => criarCodigoRevisao({ ...base, ...x }), RangeError);
  }
  assert.throws(() => posicoesDe(habilidades, ['9X9.9']), RangeError);
});

test('mesmo código, mesma revisão: mistura as habilidades e não usa diagnóstica', () => {
  const codigo = criarCodigoRevisao({ posicoes: posicoesDe(habilidades, ['9N1.5', '9A1.5']), quantidade: 10, semente: 3 });
  const a = montarRevisao(conteudo, codigo);
  assert.deepEqual(montarRevisao({ habilidades, questoes: [...questoes].reverse() }, codigo).itens, a.itens);
  assert.equal(a.itens.length, 10);
  assert.deepEqual([...a.habilidades].sort(), ['9A1.5', '9N1.5']);
  assert.ok(a.itens.every((i) => i.origem === 'treino'));
  assert.equal(a.aviso, null);
});

test('conteúdo velho avisa; sem questão ou código ruim devolve null', () => {
  const codigo = criarCodigoRevisao({ posicoes: [0, 62], quantidade: 5, semente: 9 });
  assert.match(montarRevisao(conteudo, codigo).aviso, /Atualize/);
  assert.equal(montarRevisao({ habilidades, questoes: [] }, codigo), null);
  assert.equal(montarRevisao(conteudo, 'nada'), null);
});
