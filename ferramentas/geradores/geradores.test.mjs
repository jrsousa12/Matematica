// Testes do gerador por variação: todo modelo gera lotes que passam nos conferidores, com a mesma semente dá o mesmo lote,
// equilibra a letra certa e (nos modelos sem "conta") a resposta confere com um cálculo independente.
import test from 'node:test';
import assert from 'node:assert/strict';
import { carregarModelos } from './registro.mjs';
import { gerarQuestoes, MAXIMO_POR_MODELO } from './motor.mjs';
import { processarLote } from '../ia/receber.mjs';
import { lerConteudo } from '../conteudo/leitor.mjs';
import { mdc, mmc, criarRng } from './util.mjs';

const modelos = await carregarModelos();
const habilidades = new Set(lerConteudo().matriz.map((h) => h.codigo));
const processar = (m, itens) => processarLote(itens, { habilidade: m.habilidade, lote: 't', data: '2026-12-11', idsExistentes: [], enunciadosExistentes: [], habilidades });

test('há modelos para as 8 habilidades do plano e os nomes são únicos', () => {
  assert.ok(modelos.length >= 16);
  assert.equal(new Set(modelos.map((m) => m.nome)).size, modelos.length);
  for (const h of ['9N1.5', '9N1.8', '9N1.9', '9N2.3', '9N1.11', '9N2.4', '9N1.2', '9N1.4']) assert.ok(modelos.some((m) => m.habilidade === h), h);
});

for (const m of modelos) {
  test(`modelo ${m.nome}: ${MAXIMO_POR_MODELO} questões diferentes que passam nos conferidores`, () => {
    const { itens } = gerarQuestoes(m, MAXIMO_POR_MODELO, 7);
    assert.ok(itens.length >= 8, `só ${itens.length} questões diferentes`);
    const r = processar(m, itens);
    assert.deepEqual(r.recusadas.map((x) => `#${x.pos}: ${x.problemas.join('; ')}`), []);
    assert.equal(r.aceitas.every((q) => q.fonte.tipo === 'variacao' && q.fonte.referencia === `modelo ${m.nome}`), true);
    assert.equal(new Set(itens.map((q) => q.enunciado)).size, itens.length);
  });
  test(`modelo ${m.nome}: mesma semente, mesmo lote; semente outra, lote outro`, () => {
    assert.deepEqual(gerarQuestoes(m, 6, 3).itens, gerarQuestoes(m, 6, 3).itens);
    assert.notDeepEqual(gerarQuestoes(m, 6, 3).itens, gerarQuestoes(m, 6, 4).itens);
  });
}

test('letra certa equilibrada nas questões de múltipla escolha', () => {
  for (const m of modelos.filter((x) => x.tipo === 'multipla_escolha')) {
    const { itens } = gerarQuestoes(m, 12, 11);
    const cont = { A: 0, B: 0, C: 0, D: 0 };
    itens.forEach((q) => { cont[q.correta] += 1; });
    assert.ok(Math.max(...Object.values(cont)) - Math.min(...Object.values(cont)) <= 1 + (12 - itens.length), `${m.nome}: ${JSON.stringify(cont)}`);
  }
});

test('verdadeiro ou falso alterna verdadeiras e falsas', () => {
  for (const m of modelos.filter((x) => x.tipo === 'verdadeiro_falso')) {
    const v = gerarQuestoes(m, 10, 5).itens.filter((q) => q.correta).length;
    assert.ok(v >= 4 && v <= 6, `${m.nome}: ${v} verdadeiras em 10`);
  }
});

test('MMC e MDC: a resposta bate com cálculo independente', () => {
  const lista = (nome) => gerarQuestoes(modelos.find((m) => m.nome === nome), 12, 2).itens;
  for (const q of lista('problema-de-mmc-encontro')) {
    const [a, b] = q.enunciado.match(/\d+/g).map(Number);
    assert.equal(Number(q.resposta), mmc(a, b), q.enunciado);
  }
  for (const q of lista('problema-de-mdc-grupos-iguais')) {
    const [a, b] = q.enunciado.match(/\d+/g).map(Number);
    assert.equal(Number(q.resposta), mdc(a, b), q.enunciado);
  }
});

test('decomposição em fatores primos: a certa multiplica de volta ao número, só com primos', () => {
  const m = modelos.find((x) => x.nome === 'decomposicao-em-fatores-primos');
  for (const q of gerarQuestoes(m, 12, 9).itens) {
    const N = Number(q.enunciado.match(/\d+/)[0]);
    const certa = q.alternativas['ABCD'.indexOf(q.correta)];
    const fatores = certa.split(' × ').map((t) => { const [p, e = '1'] = t.replace('</sup>', '').split('<sup>'); return [Number(p), Number(e)]; });
    assert.equal(fatores.reduce((v, [p, e]) => v * p ** e, 1), N, q.enunciado);
    assert.ok(fatores.every(([p]) => [2, 3, 5, 7].includes(p)));
  }
});

test('sorteio com semente é estável', () => {
  const a = criarRng(5), b = criarRng(5);
  assert.deepEqual([a.int(1, 99), a.int(1, 99), a.int(1, 99)], [b.int(1, 99), b.int(1, 99), b.int(1, 99)]);
});
