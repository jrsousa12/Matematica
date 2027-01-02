// Endereços do painel. Rodar: cd painel-professor-9ano && node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { AREAS, areaDe, lerRota } from '../js/util/rotas.js';

test('cada tela abre pelo próprio endereço, e a parte vem depois do "?"', () => {
  for (const aba of Object.values(AREAS).flat()) assert.deepEqual(lerRota(`#/${aba}`), { aba, parte: null });
  assert.deepEqual(lerRota('#/codigos?parte=desafio'), { aba: 'codigos', parte: 'desafio' });
  assert.deepEqual(lerRota('#/painel?aluno=700001'), { aba: 'painel', parte: null });
});

test('endereços antigos abrem na parte certa da tela nova', () => {
  const novos = Object.fromEntries(['simulados', 'revisao', 'importar', 'exportar', 'documentos'].map((a) => [a, Object.values(lerRota(`#/${a}`)).join('/')]));
  assert.deepEqual(novos, { simulados: 'codigos/simulado', revisao: 'codigos/revisao', importar: 'arquivos/receber', exportar: 'arquivos/relatorios', documentos: 'arquivos/imprimir' });
  assert.deepEqual(lerRota('#/?r=abc'), { aba: 'arquivos', parte: 'receber' }, 'link do relatório do aluno');
});

test('endereço vazio ou desconhecido vai para Hoje', () => {
  for (const h of ['', undefined, '#/', '#/nada', '#/toString', '#/constructor?x=1']) assert.equal(lerRota(h).aba, 'hoje', String(h));
});

test('a área de cada tela: 11 telas em 4 áreas', () => {
  assert.equal(Object.values(AREAS).flat().length, 11);
  assert.equal(areaDe('codigos'), 'aula');
  assert.equal(areaDe('nada'), undefined);
});
