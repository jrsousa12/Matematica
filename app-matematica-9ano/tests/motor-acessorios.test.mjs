// Acessórios do astronauta: lista, o que falta, vestir em todas as poses, desenhos no lugar e troca de celular.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, readdirSync } from 'node:fs';
import { ACESSORIOS, acessoriosQueFaltam, arquivoAcessorio, normalizarGanhos, vestirSvg } from '../js/motor/acessorios.js';
import { NOME_POSE, prepararSvg } from '../js/motor/mascote.js';
import { POSES } from '../js/motor/falas.js';
import { montarSnapshot2 } from '../js/export/montador-2.js';
import { instalarBancoFalso } from './auxiliar-banco-falso.mjs';

instalarBancoFalso(); // restaurar-2 lê o esquema do banco
const { paraBanco } = await import('../js/export/restaurar-2.js');

const ler = (f) => readFileSync(new URL(`../${f}`, import.meta.url), 'utf8');

test('8 acessórios, cada um com o seu desenho e nenhum sobrando', () => {
  assert.equal(new Set(ACESSORIOS.map((a) => a.id)).size, 8);
  assert.deepEqual(readdirSync(new URL('../icons/acessorios/', import.meta.url)).sort(), ACESSORIOS.map((a) => `${a.id}.svg`).sort());
});

test('ganhos: só ids conhecidos, sem repetir; o que falta é o resto', () => {
  assert.deepEqual(normalizarGanhos(['capa', 'capa', 'coroa']), ['capa']);
  assert.deepEqual(normalizarGanhos('capa'), []);
  assert.equal(acessoriosQueFaltam(['capa', 'bone']).length, 6);
  assert.equal(acessoriosQueFaltam(ACESSORIOS.map((a) => a.id)).length, 0);
});

test('vestir: toda peça entra em toda pose, no astronauta (não no tatu-bola), sem referência perdida', () => {
  for (const pose of POSES) {
    const nu = ler(`icons/mascotes/${NOME_POSE(pose)}`);
    for (const a of ACESSORIOS) {
      const pronto = prepararSvg(vestirSvg(nu, ler(arquivoAcessorio(a.id))), 'm1');
      assert.ok(pronto.length > nu.length + 300, `${a.id} em ${pose}`);
      const ids = new Set([...pronto.matchAll(/\sid="([^"]+)"/g)].map((m) => m[1]));
      for (const [, ref] of pronto.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids.has(ref), `${a.id} em ${pose}: falta ${ref}`);
      if (pose === 'par') assert.equal((pronto.match(/id="m1-acessorio"/g) || []).length, 1, 'o lugar do tatu-bola continua vazio');
    }
    assert.equal(vestirSvg(nu, undefined), nu);
  }
});

test('troca de celular: cartas do baú e acessórios vão no arquivo e voltam; sem nenhum, o campo some', () => {
  const base = { quando: '2027-03-01T10:00:00', perfil: { nome: 'Ana', ra: 'X', turma_codigo: '9A' }, progresso: {} };
  assert.equal('bau' in montarSnapshot2({ ...base, bau: { cartas: [], acessorios: [] } }), false);
  const arquivo = montarSnapshot2({ ...base, bau: { cartas: ['c05'], acessorios: ['capa'] } });
  assert.equal('acabamentos' in arquivo, false);
  const { config } = paraBanco(arquivo);
  assert.deepEqual([config.cartas_bau, config.acessorios], [['c05'], ['capa']]);
  assert.deepEqual(paraBanco({ ...arquivo, bau: { acessorios: ['capa', 'x'] } }).config, { ...config, cartas_bau: [], acessorios: ['capa'] });
});

test('troca de celular: o acabamento escolhido vai no arquivo e volta; valor desconhecido fica de fora', () => {
  const base = { quando: '2027-03-01T10:00:00', perfil: { nome: 'Ana', ra: 'X', turma_codigo: '9A' }, progresso: {} };
  assert.equal('acabamentos' in montarSnapshot2({ ...base, acabamentos: {} }), false);
  const arquivo = montarSnapshot2({ ...base, acabamentos: { c01: 'vibrante', '9N1.5': 'x' } });
  assert.deepEqual(paraBanco(arquivo).config.acabamentos, { c01: 'vibrante' });
});
