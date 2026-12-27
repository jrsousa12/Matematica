// Selos de conquista (js/motor/selos.js): o que conta como rodada perfeita, os níveis e a volta pelo arquivo exportado.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync } from 'node:fs';
import { areasPerfeitas, contarRodada, normalizarSelos, resumoSelos, areaDaHabilidade, AREAS_SELOS, NIVEIS_SELOS } from '../js/motor/selos.js';
import { montarSnapshot2 } from '../js/export/montador-2.js';

globalThis.Dexie ??= class { version() { return { stores: () => ({ upgrade() {} }) }; } };
const { paraBanco } = await import('../js/export/restaurar-2.js');

const itens = (...grupos) => grupos.flatMap(([hab, n, correta = true]) => Array.from({ length: n }, () => ({ habilidade: hab, correta })));
const missao = (...g) => ({ tipo: 'missao', itens: itens(...g) });

test('toda habilidade do conteúdo cai numa das 5 áreas, e as 5 existem', () => {
  const areas = new Set();
  for (const b of [1, 2, 3, 4]) {
    for (const q of JSON.parse(readFileSync(new URL(`../js/data/2027/bimestre-${b}.json`, import.meta.url), 'utf8')).questoes) {
      const a = areaDaHabilidade(q.habilidade);
      assert.ok(a, q.habilidade);
      areas.add(a);
    }
  }
  assert.equal(areas.size, 5);
  assert.equal(areaDaHabilidade('9X1.1'), null);
});

test('os 50 desenhos (centro e moldura por área e nível) existem e estão na lista do modo avião', () => {
  const sw = readFileSync(new URL('../sw.js', import.meta.url), 'utf8');
  const niveis = ['1-bronze', '2-prata', '3-ouro', '4-cristal', '5-lendario'];
  const nomes = AREAS_SELOS.flatMap((a) => niveis.flatMap((n) => [`centro-${a.desenho}-${n}`, `moldura-${a.desenho}-${n}`]));
  assert.equal(nomes.length, 50);
  for (const n of nomes) {
    assert.ok(existsSync(new URL(`../icons/selos/${n}.svg`, import.meta.url)), n);
    assert.ok(sw.includes(`'icons/selos/${n}.svg'`), `sw.js: ${n}`);
  }
});

test('conta missão, relâmpago e simulados; um erro, menos de 5 ou outro tipo não contam', () => {
  assert.deepEqual(areasPerfeitas(missao(['9N1.1', 8])), ['N']);
  assert.deepEqual(areasPerfeitas({ tipo: 'treino', relampago: {}, itens: itens(['9G1.1', 5]) }), ['G']);
  for (const tipo of ['mini_simulado', 'simulado_codigo']) assert.deepEqual(areasPerfeitas({ tipo, itens: itens(['9A1.1', 5]) }), ['A']);
  assert.deepEqual(areasPerfeitas(missao(['9N1.1', 7], ['9N1.2', 1, false])), []);
  assert.deepEqual(areasPerfeitas(missao(['9N1.1', 4])), []);
  assert.deepEqual(areasPerfeitas(missao()), []);
  assert.deepEqual(areasPerfeitas({ tipo: 'missao' }), []);
  for (const tipo of ['treino', 'desafio', 'diagnostica', 'chefao', 'ferias', 'desafio_bimestre']) {
    assert.deepEqual(areasPerfeitas({ tipo, itens: itens(['9N1.1', 8]) }), [], tipo);
  }
});

test('rodada misturada: conta para cada área com 5 questões ou mais; um erro em qualquer área anula tudo', () => {
  assert.deepEqual(areasPerfeitas({ tipo: 'simulado_codigo', itens: itens(['9N1.1', 6], ['9N2.1', 4], ['9G1.1', 6], ['9A1.1', 4]) }), ['N', 'G']);
  assert.deepEqual(areasPerfeitas({ tipo: 'simulado_codigo', itens: itens(['9N1.1', 10], ['9G1.1', 1, false]) }), []);
});

test('trilha adaptada: na missão bastam 4 da mesma área; fora da missão continua 5', () => {
  const m = missao(['9N1.1', 4], ['9A1.1', 1]);
  assert.deepEqual(areasPerfeitas(m, true), ['N']);
  assert.deepEqual(areasPerfeitas(m), []);
  assert.deepEqual(contarRodada(null, m, 'd', true).novos, [{ area: 'N', nivel: 1 }]);
  assert.deepEqual(areasPerfeitas(missao(['9N1.1', 3], ['9A1.1', 2]), true), []);
  assert.deepEqual(areasPerfeitas(missao(['9N1.1', 4], ['9A1.1', 1, false]), true), [], 'um erro anula');
  assert.deepEqual(areasPerfeitas({ tipo: 'simulado_codigo', itens: itens(['9N1.1', 4]) }, true), []);
});

test('os níveis chegam em 1, 5, 15, 30 e 50 rodadas, com a data de cada um', () => {
  let selos = null;
  const quando = {};
  for (let i = 1; i <= 52; i++) {
    const r = contarRodada(selos, missao(['9M1.1', 8]), `dia-${i}`);
    selos = r.selos;
    for (const n of r.novos) { assert.equal(n.area, 'M'); quando[n.nivel] = i; }
  }
  assert.deepEqual(quando, { 1: 1, 2: 5, 3: 15, 4: 30, 5: 50 });
  assert.deepEqual(selos.M, { perfeitas: 52, datas: ['dia-1', 'dia-5', 'dia-15', 'dia-30', 'dia-50'] });
  assert.equal(selos.N.perfeitas, 0);
  assert.deepEqual(contarRodada(selos, missao(['9M1.1', 3])), { selos: null, novos: [] });
});

test('contar não muda o registro recebido', () => {
  const antes = { N: { perfeitas: 4, datas: ['a'] } };
  const r = contarRodada(antes, missao(['9N1.1', 5]), 'b');
  assert.deepEqual(antes, { N: { perfeitas: 4, datas: ['a'] } });
  assert.deepEqual(r.novos, [{ area: 'N', nivel: 2 }]);
});

test('registro estragado vira um registro válido', () => {
  const s = normalizarSelos({ N: { perfeitas: -3 }, A: { perfeitas: '6', datas: ['x', 7, 'z'] }, G: { perfeitas: 1.5 }, Z: 1 });
  assert.deepEqual(s.N, { perfeitas: 0, datas: [] });
  assert.deepEqual(s.A, { perfeitas: 6, datas: ['x', null] });
  assert.equal(s.G.perfeitas, 0);
  assert.deepEqual(Object.keys(s), ['N', 'A', 'G', 'M', 'E']);
});

test('resumo para as telas: ganhos, próximo e quantas faltam', () => {
  const r = resumoSelos({ N: { perfeitas: 7, datas: ['2027-03-01', '2027-04-01'] }, E: { perfeitas: 50, datas: [] } });
  const [n, , , , e] = r.areas;
  assert.deepEqual([r.ganhos, r.total, n.ganhos, n.proximo.nome, n.proximo.faltam], [7, 25, 2, 'Ouro', 8]);
  assert.equal(n.niveis[1].data, '2027-04-01');
  assert.equal(e.proximo, null);
  assert.equal(resumoSelos(null).ganhos, 0);
  assert.equal(NIVEIS_SELOS.length, 5);
});

test('os selos vão no arquivo exportado e voltam na troca de celular', () => {
  const base = { quando: '2027-04-20T21:00:00-03:00', perfil: { nome: 'Ana', ra: '123', turma_codigo: '9A' }, progresso: {} };
  const selos = normalizarSelos({ G: { perfeitas: 5, datas: ['2027-03-01', '2027-03-09'] } });
  const arquivo = JSON.parse(JSON.stringify(montarSnapshot2({ ...base, selos })));
  assert.deepEqual(paraBanco(arquivo).config.selos, selos);
  const antigo = montarSnapshot2(base);
  assert.equal('selos' in antigo, false);
  assert.equal('selos' in paraBanco(antigo).config, false);
});
