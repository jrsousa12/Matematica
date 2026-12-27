import test from 'node:test';
import assert from 'node:assert/strict';
import { telaDe, trocar } from '../js/motor/rolagem.js';

test('telaDe: só o pedaço depois do #, e a Início quando não há', () => {
  assert.equal(telaDe('http://x/app/index.html?a=1#/perfil'), '#/perfil');
  assert.equal(telaDe('http://x/#/jogos/labs/'), '#/jogos/labs');
  for (const vazio of ['http://x/', 'http://x/#', 'http://x/#/']) assert.equal(telaDe(vazio), '#/home');
});

test('ir e voltar devolve o lugar; tela nova abre no topo', () => {
  const ida = trocar([], { de: '#/perfil', lugar: 'p', para: '#/loja' });
  assert.equal(ida.lugar, null);
  const volta = trocar(ida.caminho, { de: '#/loja', lugar: 'l', para: '#/perfil' });
  assert.deepEqual(volta, { caminho: [], lugar: 'p' });
});

test('duas telas para dentro: cada volta devolve o seu lugar, e pular uma também', () => {
  let r = trocar([], { de: '#/mapa', lugar: 'm', para: '#/habilidade/A' });
  r = trocar(r.caminho, { de: '#/habilidade/A', lugar: 'h', para: '#/licao/1' });
  assert.equal(trocar(r.caminho, { de: '#/licao/1', lugar: 'x', para: '#/mapa' }).lugar, 'm');
  r = trocar(r.caminho, { de: '#/licao/1', lugar: 'x', para: '#/habilidade/A' });
  assert.equal(r.lugar, 'h');
  assert.equal(trocar(r.caminho, { de: '#/habilidade/A', lugar: 'h', para: '#/mapa' }).lugar, 'm');
});

test('barra de baixo abre no topo, mas o voltar do celular ainda acha o lugar', () => {
  const ida = trocar([], { de: '#/perfil', lugar: 'p', para: '#/loja' });
  const barra = trocar(ida.caminho, { de: '#/loja', lugar: 'l', para: '#/perfil', pelaBarra: true });
  assert.equal(barra.lugar, null);
  assert.equal(trocar(barra.caminho, { de: '#/perfil', lugar: 'p2', para: '#/loja' }).lugar, 'l');
});

test('depois do Resultado, a Início abre no topo', () => {
  let r = trocar([], { de: '#/home', lugar: 'i', para: '#/pratica' });
  r = trocar(r.caminho, { de: '#/pratica', lugar: 'q', para: '#/resultado/s1' });
  assert.deepEqual(r, { caminho: [], lugar: null });
  assert.equal(trocar(r.caminho, { de: '#/resultado/s1', lugar: 'r', para: '#/home' }).lugar, null);
});
