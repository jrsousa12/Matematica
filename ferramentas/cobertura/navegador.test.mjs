// Navegador dos testes de ponta a ponta com a medição ligada: o que não é "launch" passa direto ao Playwright.
// (O launch medido é exercitado por todos os testes de ponta a ponta no medir.mjs --e2e.)
import test from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';

process.env.COBERTURA_E2E = mkdtempSync(join(tmpdir(), 'mat9-navegador-'));
const { chromium } = await import('./navegador.mjs');

test('com a medição ligada, as outras funções do Chromium continuam funcionando', () => {
  assert.equal(typeof chromium.executablePath(), 'string', 'função passa ligada ao Playwright');
  assert.equal(typeof chromium.launch, 'function', 'launch medido');
});
