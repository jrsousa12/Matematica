// Arquivo de aluno adulterado: número que o painel mostra na tela não pode chegar como texto.
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { validarSnapshot } from '../js/import/validator.js';

const base = JSON.parse(readFileSync(new URL('./exemplo-2.0.json', import.meta.url), 'utf8'));
const validar = (s) => validarSnapshot(JSON.stringify(s), { turma_codigo: base.turma_codigo });
const MAU = '<img src=x onerror=alert(1)>';

test('contador de exportações e XP de sessão com texto são recusados', () => {
  assert.equal(validar(base).ok, true);
  const a = structuredClone(base); a.export_log = { total_exportacoes: MAU };
  assert.match(validar(a).erros[0], /total_exportacoes/);
  const b = structuredClone(base); b.sessoes[0].xp_ganho = MAU;
  assert.match(validar(b).erros[0], /XP de uma sessão/);
  const c = structuredClone(base); delete c.export_log; delete c.sessoes[0].xp_ganho;
  assert.equal(validar(c).ok, true, 'sem os campos continua aceito');
});
