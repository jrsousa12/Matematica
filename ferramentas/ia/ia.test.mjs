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
  assert.deepEqual(distribuicao(15).dificuldades, { facil: 8, media: 4, dificil: 3 }, 'lote de 15: 8 fáceis, 4 médias, 3 difíceis');
  assert.deepEqual(distribuicao(30).dificuldades, { facil: 16, media: 8, dificil: 6 });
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
  const r = processarLote([ME()], ctx({ enunciadosExistentes: ['Quanto é 3 + 4?|null|'] }));
  assert.equal(r.aceitas.length, 0);
});

// ---- Etapa 6: tipos novos no pedido e na recepção ----
import { MODELO_NOVOS, TIPOS_NOVOS_PEDIDO } from './pedido-tipos-novos.mjs';

test('pedido com --tipos-novos: ~30% dos tipos novos, regras e modelo no texto; sem a opção, nada muda', () => {
  const d = distribuicao(20, true);
  assert.equal(Object.values(d.tipos).reduce((a, b) => a + b, 0), 20);
  assert.ok(TIPOS_NOVOS_PEDIDO.every((t) => d.tipos[t] >= 1));
  assert.equal(Object.values(d.letras).reduce((a, b) => a + b, 0), d.tipos.multipla_escolha + d.tipos.lacuna + d.tipos.predicao);
  assert.equal(distribuicao(20).tipos.lacuna, undefined);
  const hab = { codigo: '9N1.5', texto: 'Calcular.' };
  const com = montarPedido({ habilidade: hab, quantidade: 20, tiposNovos: true });
  assert.match(com, /## Tipos novos/);
  assert.match(com, /"tipo": "analise_erro"/);
  assert.match(com, /análise do erro: 1/);
  assert.doesNotMatch(montarPedido({ habilidade: hab, quantidade: 20 }), /Tipos novos/);
});

test('o modelo de tipos novos do pedido é um JSON que o receptor aceita (cada tipo passa nos conferidores)', () => {
  const lista = JSON.parse(MODELO_NOVOS);
  assert.deepEqual(lista.map((q) => q.tipo), TIPOS_NOVOS_PEDIDO);
  const habilidades = new Set(['9N1.5']);
  const r = processarLote(lista.map((q) => ({ ...q, contextualizada: false })), { habilidade: '9N1.5', lote: 't', data: '2026-12-13', idsExistentes: [], enunciadosExistentes: [], habilidades });
  assert.deepEqual(r.recusadas.map((x) => x.problemas), []);
  assert.equal(r.aceitas.length, 6);
});

test('recepção: a conta do cálculo guiado vale para o último passo; conta errada recusa', () => {
  const habilidades = new Set(['9N1.5']);
  const base = JSON.parse(MODELO_NOVOS).find((q) => q.tipo === 'calculo_guiado');
  const r = processarLote([base, { ...base, enunciado: 'Outra.', conta: '(7 + 1) / 2' }], { habilidade: '9N1.5', lote: 't', data: '2026-12-13', idsExistentes: [], enunciadosExistentes: [], habilidades });
  assert.equal(r.aceitas.length, 1);
  assert.match(r.recusadas[0].problemas.join(' '), /não dá a resposta/);
});

test('ficha do lote mostra numérica (resposta, forma e erros previstos), V/F e tipo novo', async () => {
  const { fichaDoLote } = await import('./ficha.mjs');
  const base = { dificuldade: 'facil', explicacao_acerto: 'Certo.', explicacao_erro: 'Reveja.' };
  const aceitas = [
    { ...base, id: 'n1', tipo: 'numerica', enunciado: 'Quanto é 1/2 + 1/4?', resposta: '3/4', forma: 'fracao_irredutivel', erros_previstos: [{ resposta: '2/6', motivo: 'Somou em cima e embaixo.' }] },
    { ...base, id: 'v1', tipo: 'verdadeiro_falso', enunciado: '7 é primo.', correta: true },
    { ...base, id: 'o1', tipo: 'ordenar', enunciado: 'Ordene.', itens: ['1', '2'], correta: ['1', '2'] },
  ];
  const texto = fichaDoLote({ lote: 'x', habilidade: '9N1.5', data: 'hoje', total: 3, avisosExtracao: [], aceitas, recusadas: [], avisos: [], avisosLote: [], limpar: (t) => t });
  assert.match(texto, /Resposta: 3\/4 \(fracao_irredutivel\)/);
  assert.match(texto, /Erro previsto 2\/6: Somou em cima e embaixo\./);
  assert.match(texto, /Gabarito: verdadeiro/);
  assert.match(texto, /Ordem certa: 1 → 2/);
});
