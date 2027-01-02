import { test } from 'node:test';
import assert from 'node:assert/strict';
import { COLECOES, resumoColecao } from '../js/motor/colecao.js';
import { lerCodigo } from '../js/motor/codigo-unico.js';
import { criarCodigoSimulado } from '../js/motor/codigo-simulado.js';
import { criarCodigoRevisao } from '../js/motor/codigo-revisao.js';
import { criarCodigoTrilha } from '../js/motor/trilha-adaptada.js';

test('Minha coleção: soma as 6 coleções e dá o percentual de cada uma', () => {
  const r = resumoColecao({ figurinhas: [21, 59], cartas: [6, 19], trofeus: [1, 4], selos: [5, 25], conquistas: [13, 36], acessorios: [0, 8] });
  assert.deepEqual(r.pecas.map((p) => p.percentual), [36, 32, 25, 20, 36, 0]);
  assert.deepEqual([r.tem, r.total, r.percentual], [46, 151, 30]);
  assert.deepEqual(r.pecas.map((p) => p.id), COLECOES.map((c) => c.id));
});

test('Minha coleção: coleção sem itens (conteúdo ainda não carregou) fica em 0%', () => {
  const r = resumoColecao(Object.fromEntries(COLECOES.map((c) => [c.id, [0, 0]])));
  assert.deepEqual([r.tem, r.total, r.percentual], [0, 0, 0]);
});

const simulado = criarCodigoSimulado({ bimestre: 1, mascara: 3, quantidade: 5, semente: 9 });
const revisao = criarCodigoRevisao({ posicoes: [0, 4], quantidade: 5, semente: 7 });

test('Tenho um código: descobre os 4 tipos, com letra minúscula, espaço e sem tracinho', () => {
  const sujo = (c) => ` ${c.toLowerCase().replace(/-/g, ' ')} `;
  assert.deepEqual(lerCodigo(sujo(simulado)), { tipo: 'simulado', codigo: simulado, ligar: undefined });
  assert.equal(lerCodigo(sujo(`D-${simulado.slice(2)}`)).tipo, 'desafio');
  assert.deepEqual(lerCodigo(sujo(revisao)), { tipo: 'revisao', codigo: revisao, ligar: undefined });
  assert.deepEqual([lerCodigo(sujo(criarCodigoTrilha(true, 77))), lerCodigo(criarCodigoTrilha(false, 78))].map((l) => [l.tipo, l.ligar]), [['trilha', true], ['trilha', false]]);
});

test('Tenho um código: S e R valem sem a letra, como antes', () => {
  assert.equal(lerCodigo(simulado.slice(2)).tipo, 'simulado');
  assert.equal(lerCodigo(revisao.slice(2)).tipo, 'revisao');
});

test('Tenho um código: vazio, letra trocada ou texto qualquer não conferem', () => {
  for (const t of ['', undefined, 'S-2222-2222', 'R-2222-2222-222', 'T-2222', 'D-0000', 'oi', `X-${simulado.slice(2)}`]) assert.equal(lerCodigo(t), null);
});
