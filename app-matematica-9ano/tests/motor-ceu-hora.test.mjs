// Céu da Constelação (P1c): "céu escuro" é sempre noite; "dia e noite" clareia das 6h às 17h59.
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ceuDoMomento, MODOS_CEU } from '../js/motor/ceu-hora.js';

const as = (h, m = 0) => new Date(2027, 1, 17, h, m);

test('céu escuro é sempre noite', () => {
  for (const h of [0, 6, 12, 17, 18, 23]) assert.equal(ceuDoMomento('escuro', as(h)), 'noite');
});

test('dia e noite: claro das 6h às 18h, nas bordas certas', () => {
  assert.equal(ceuDoMomento('dia-noite', as(5, 59)), 'noite');
  assert.equal(ceuDoMomento('dia-noite', as(6, 0)), 'dia');
  assert.equal(ceuDoMomento('dia-noite', as(12)), 'dia');
  assert.equal(ceuDoMomento('dia-noite', as(17, 59)), 'dia');
  assert.equal(ceuDoMomento('dia-noite', as(18, 0)), 'noite');
  assert.equal(ceuDoMomento('dia-noite', as(23)), 'noite');
});

test('modo desconhecido vale como céu escuro; os dois modos existem', () => {
  assert.equal(ceuDoMomento('qualquer', as(12)), 'noite');
  assert.equal(ceuDoMomento(undefined, as(12)), 'noite');
  assert.deepEqual(MODOS_CEU, ['escuro', 'dia-noite']);
  assert.equal(typeof ceuDoMomento('escuro'), 'string'); // sem data usa a hora de agora
});
