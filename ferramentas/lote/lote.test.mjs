// Testes das regras de aprovar um lote. Rodar: cd ferramentas && node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { acharIds, prepararAprovacao } from './aprovar.mjs';

const q = (id, enunciado, extra = {}) => ({ id, habilidade: '9N1.5', tipo: 'verdadeiro_falso', dificuldade: 'facil', contextualizada: false, uso: 'pratica', ativa: true,
  fonte: { tipo: 'ia', referencia: 'x' }, enunciado, correta: true, explicacao_acerto: 'Correto!', explicacao_erro: 'É verdadeiro.', ...extra });
const habilidades = new Set(['9N1.5']);

test('acharIds aceita ID completo ou só q055 e avisa o que não existe', () => {
  const r = [q('9N1.5_q051', 'a'), q('9N1.5_q052', 'b')];
  assert.deepEqual(acharIds(['9N1.5_q051', 'q052'], r), { achados: ['9N1.5_q051', '9N1.5_q052'], faltam: [] });
  assert.deepEqual(acharIds(['q099'], r).faltam, ['q099']);
});

test('aprovar renumera a partir do maior ID do banco e tira as recusadas', () => {
  const r = prepararAprovacao({ rascunho: [q('9N1.5_q051', 'a'), q('9N1.5_q052', 'b'), q('9N1.5_q053', 'c')], menos: ['9N1.5_q052'],
    idsBanco: ['9N1.5_q060', 'b01_q01'], enunciadosBanco: [], habilidades });
  assert.deepEqual(r.problemas, []);
  assert.deepEqual(r.mapa, [{ de: '9N1.5_q051', para: '9N1.5_q061' }, { de: '9N1.5_q053', para: '9N1.5_q062' }]);
  assert.equal(r.entram.length, 2);
});

test('aprovar recusa tudo se algo estiver fora do formato ou repetir o banco', () => {
  const ruim = prepararAprovacao({ rascunho: [q('9N1.5_q051', 'a', { tipo: 'coisa' })], idsBanco: [], enunciadosBanco: [], habilidades });
  assert.ok(ruim.problemas.length);
  const repetida = prepararAprovacao({ rascunho: [q('9N1.5_q051', 'a')], idsBanco: [], enunciadosBanco: ['a|null|'], habilidades });
  assert.match(repetida.problemas[0], /já existe no banco/);
});
