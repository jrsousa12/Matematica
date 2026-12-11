// Testes do pedido para a IA e do recebimento da resposta. Rodar: cd ferramentas && node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { distribuicao, repartir, montarPedido } from './pedido.mjs';
import { extrairLista, proximoNumero, conferirConta, processarLote } from './receber.mjs';

const ME = (o = {}) => ({ tipo: 'multipla_escolha', dificuldade: 'facil', contextualizada: false, enunciado: 'Quanto é 3 + 4?',
  alternativas: ['6', '7', '8', '12'], correta: 'B', explicacao_alternativas: { A: 'a', C: 'c', D: 'd' },
  explicacao_acerto: 'Correto!', explicacao_erro: 'Some.', conta: '3 + 4', ...o });
const ctx = (extra = {}) => ({ habilidade: '9N1.5', lote: 't', data: '2026-12-11', idsExistentes: ['9N1.5_q001', 'b01_q01'],
  enunciadosExistentes: [], habilidades: new Set(['9N1.5']), ...extra });

test('repartir soma sempre N e distribuicao fecha as contas', () => {
  for (const n of [3, 10, 20, 37]) {
    const d = distribuicao(n);
    assert.equal(Object.values(d.tipos).reduce((a, b) => a + b), n);
    assert.equal(Object.values(d.dificuldades).reduce((a, b) => a + b), n);
    assert.equal(Object.values(d.letras).reduce((a, b) => a + b), d.tipos.multipla_escolha);
    assert.equal(d.verdadeiras + d.falsas, d.tipos.verdadeiro_falso);
  }
  assert.deepEqual(repartir(4, { a: 1, b: 1, c: 1, d: 1 }), { a: 1, b: 1, c: 1, d: 1 });
});

test('o pedido traz habilidade, distribuição e enunciados existentes', () => {
  const t = montarPedido({ habilidade: { codigo: '9N1.5', texto: 'Calcular.' }, quantidade: 20, existentes: ['Quanto é 2 + 2?'] });
  for (const parte of ['9N1.5', 'exatamente 20 questões', 'múltipla escolha: 12', '- Quanto é 2 + 2?', '"conta"']) assert.ok(t.includes(parte), parte);
});

test('extrairLista aceita texto em volta, cerca de código, vírgula sobrando e aspas curvas', () => {
  assert.equal(extrairLista('Claro! ```json\n[{"a":1},]\n``` Pronto.').lista.length, 1);
  assert.ok(extrairLista('Claro! [{"a":1}] ok').avisos.length >= 1);
  assert.equal(extrairLista('[{“a”:1}]').lista[0].a, 1);
  assert.ok(extrairLista('sem json').erro);
  assert.ok(extrairLista('[{"a":').erro);
});

test('proximoNumero começa em 051 e segue o maior ID da habilidade', () => {
  assert.equal(proximoNumero('9N1.5', ['9N1.5_q001', 'b01_q01']), 51);
  assert.equal(proximoNumero('9N1.5', ['9N1.5_q051', '9N1.5_q052', '9N2.3_q090']), 53);
});

test('conferirConta: porcentagem aceita a conta que dá o número da porcentagem ou a fração', () => {
  const q = { tipo: 'multipla_escolha', alternativas: ['30%', '70%', '75%', '80%'], correta: 'C' };
  assert.equal(conferirConta(q, '(30 ÷ 40) × 100'), null);   // dá 75, número da porcentagem
  assert.equal(conferirConta(q, '30 ÷ 40'), null);            // dá 3/4, a fração
  assert.match(conferirConta(q, '(30 ÷ 40) × 90').problema, /não dá/);
});

test('conferirConta: confere, recusa conta errada, avisa sem conta', () => {
  assert.equal(conferirConta({ tipo: 'multipla_escolha', alternativas: ['6', '7', '8', '9'], correta: 'B' }, '3 + 4'), null);
  assert.match(conferirConta({ tipo: 'multipla_escolha', alternativas: ['6', '7', '8', '9'], correta: 'C' }, '3 + 4').problema, /não dá/);
  assert.equal(conferirConta({ tipo: 'numerica', resposta: '-1/4' }, '-3/4 + 1/2'), null);
  assert.ok(conferirConta({ tipo: 'numerica', resposta: '0,5' }, '1/2') === null);
  assert.ok(conferirConta({ tipo: 'numerica', resposta: '5' }).aviso);
  assert.ok(conferirConta({ tipo: 'numerica', resposta: '5' }, 'abc').problema);
  assert.equal(conferirConta({ tipo: 'verdadeiro_falso', correta: true }), null);
});

test('processarLote completa os campos, numera e recusa o que está errado', () => {
  const r = processarLote([ME(), ME({ enunciado: 'Quanto é 5 + 4?', correta: 'A' }), ME(), { tipo: 'x' }], ctx());
  assert.equal(r.aceitas.length, 1);
  assert.equal(r.aceitas[0].id, '9N1.5_q051');
  assert.equal(r.aceitas[0].fonte.tipo, 'ia');
  assert.equal(r.aceitas[0].conta, '3 + 4');   // a conta fica na questão (o publicar retira)
  assert.equal(r.recusadas.length, 3);
  assert.match(r.recusadas[0].problemas.join(), /conta/);
  assert.match(r.recusadas[1].problemas.join(), /enunciado igual/);
});

test('processarLote recusa enunciado que já existe no banco', () => {
  const r = processarLote([ME()], ctx({ enunciadosExistentes: ['Quanto é 3 + 4?|null'] }));
  assert.equal(r.aceitas.length, 0);
});
