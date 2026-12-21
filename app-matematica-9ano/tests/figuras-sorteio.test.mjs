// Molde "sorteio" (9E2.4): urna, roleta, dado e moeda. Rodar: cd app-matematica-9ano && node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { desenhar, validar, calcular } from '../js/figuras/figuras.js';

const fig = (dados) => ({ molde: 'sorteio', dados });
const conta = (svg, re) => (svg.match(re) ?? []).length;

test('urna: uma bola por unidade, textura no azul, legenda com o nome e contas para o gabarito', () => {
  const r = desenhar(fig({ objeto: 'urna', recipiente: 'caixa', bolas: [{ cor: 'vermelha', quantidade: 3 }, { cor: 'azul', quantidade: 2 }] }));
  assert.deepEqual(r.erros, []);
  assert.equal(conta(r.svg, /class="fg-passo"/g), 5);
  assert.match(r.svg, /url\(#fgs[0-9a-z]+listras\)/);
  assert.match(r.svg, />vermelha</);
  assert.equal(r.descricao, 'Caixa com bolas do mesmo tamanho: 3 vermelhas, 2 azuis.');
  assert.deepEqual(calcular(fig({ objeto: 'urna', bolas: [{ cor: 'verde', quantidade: 1 }, { cor: 'preta', quantidade: 3 }] })), ['total de bolas: 4', 'verdes: 1 de 4', 'pretas: 3 de 4']);
  assert.equal(desenhar(fig({ objeto: 'urna', bolas: [{ cor: 'azul', quantidade: 2 }] })).svg, desenhar(fig({ objeto: 'urna', bolas: [{ cor: 'azul', quantidade: 2 }] })).svg, 'mesmos dados, mesmo desenho');
});

test('urna recusa cor desconhecida, cor repetida, cinza e mais de 20 bolas', () => {
  assert.match(validar(fig({ objeto: 'urna', bolas: [{ cor: 'rosa', quantidade: 2 }] }))[0], /cada bola precisa/);
  assert.match(validar(fig({ objeto: 'urna', bolas: [{ cor: 'cinza', quantidade: 2 }] }))[0], /cada bola precisa/);
  assert.match(validar(fig({ objeto: 'urna', bolas: [{ cor: 'azul', quantidade: 2 }, { cor: 'azul', quantidade: 1 }] }))[0], /uma vez só/);
  assert.match(validar(fig({ objeto: 'urna', bolas: [{ cor: 'azul', quantidade: 12 }, { cor: 'verde', quantidade: 9 }] }))[0], /no máximo 20/);
  assert.match(validar(fig({ objeto: 'urna' }))[0], /falta o campo "bolas"/);
  assert.match(validar(fig({ objeto: 'pião' }))[0], /objeto/);
});

test('roleta: um setor por parte, números opcionais, cinza fora da legenda; recusa 13 partes', () => {
  const r = desenhar(fig({ objeto: 'roleta', setores: ['amarela', 'cinza', 'cinza', 'amarela'], numeros: true }));
  assert.deepEqual(r.erros, []);
  assert.equal(conta(r.svg, /<path d="M140 128L/g), 4 + 2, '4 partes, mais a textura das 2 amarelas');
  assert.match(r.svg, />4<\/text>/);
  assert.doesNotMatch(r.svg, />cinza</);
  assert.equal(r.descricao, 'Roleta com 4 partes iguais e uma seta em cima: 2 amarelas, 2 partes cinza, numeradas de 1 a 4.');
  assert.deepEqual(calcular(fig({ objeto: 'roleta', setores: ['verde', 'azul', 'verde'] })), ['verde: 2 de 3 partes', 'azul: 1 de 3 partes']);
  assert.match(validar(fig({ objeto: 'roleta', setores: Array(13).fill('azul') }))[0], /de 2 a 12/);
  assert.match(validar(fig({ objeto: 'roleta', setores: ['azul', 'lilás'] }))[0], /cada setor/);
  assert.match(desenhar(fig({ objeto: 'roleta', setores: ['azul', 'verde'] })).descricao, /1 azul, 1 verde\.$/);
});

test('dado: seis faces por dado (até 2), sem a tabela de resultados; moeda: cara e coroa de cada uma (até 3)', () => {
  const um = desenhar(fig({ objeto: 'dado' })), dois = desenhar(fig({ objeto: 'dado', quantidade: 2 }));
  assert.equal(conta(um.svg, /<rect /g), 6);
  assert.equal(conta(dois.svg, /<rect /g), 12);
  assert.match(dois.svg, />dado 2</);
  assert.equal(um.descricao, 'As seis faces de um dado comum, de 1 a 6.');
  assert.match(validar(fig({ objeto: 'dado', quantidade: 3 }))[0], /no máximo 2 dados/);
  const m = desenhar(fig({ objeto: 'moeda', quantidade: 2 }));
  assert.equal(conta(m.svg, />cara</g), 2);
  assert.equal(m.descricao, 'Duas moedas, cada uma com as faces cara e coroa.');
  assert.equal(desenhar(fig({ objeto: 'moeda' })).descricao, 'Uma moeda com as faces cara e coroa.');
  assert.equal(desenhar(fig({ objeto: 'moeda', quantidade: 3 })).descricao, 'Três moedas, cada uma com as faces cara e coroa.');
  assert.match(validar(fig({ objeto: 'moeda', quantidade: 4 }))[0], /entre 1 e 3/);
  assert.deepEqual(calcular(fig({ objeto: 'moeda' })), []);
});
