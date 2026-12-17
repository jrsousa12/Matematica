import { test } from 'node:test';
import assert from 'node:assert/strict';
import { conferirPortao, montarBase } from './portao.mjs';

const r = (linhas, cobertas) => ({ linhas, cobertas, pct: linhas ? Math.round((cobertas / linhas) * 100) : 100, faltam: '' });
const arq = (arquivo, u, e) => ({ arquivo, unit: r(10, u), e2e: r(10, e), total: r(10, Math.max(u, e)) });

const hoje = [
  arq('app-matematica-9ano/js/motor/a.js', 10, 0),
  arq('app-matematica-9ano/js/ui/tela.js', 0, 8),
];
const base = montarBase(hoje, 'hoje');

test('sem mudança, o portão não acusa nada', () => {
  assert.deepEqual(conferirPortao(hoje, base, { temE2e: true }), []);
  assert.deepEqual(conferirPortao(hoje, base, { temE2e: false }), []);
});

test('arquivo novo que nenhum teste executa é FALHA', () => {
  const agora = [...hoje, arq('app-matematica-9ano/js/motor/novo.js', 0, 0)];
  const falhas = conferirPortao(agora, base, { temE2e: false }).filter((a) => a.nivel === 'FALHA');
  assert.equal(falhas.length, 1);
  assert.match(falhas[0].msg, /novo\.js/);
});

test('tela nova sem medição de ponta a ponta pede o --e2e', () => {
  const agora = [...hoje, arq('app-matematica-9ano/js/ui/nova.js', 0, 0)];
  const [achado] = conferirPortao(agora, base, { temE2e: false }).filter((a) => a.nivel === 'FALHA');
  assert.match(achado.msg, /--e2e/);
});

test('arquivo novo com teste passa', () => {
  const agora = [...hoje, arq('app-matematica-9ano/js/motor/novo.js', 10, 0)];
  assert.deepEqual(conferirPortao(agora, base, { temE2e: false }), []);
});

test('arquivo que perdeu todo o teste e pasta que caiu dão AVISO', () => {
  const agora = [arq('app-matematica-9ano/js/motor/a.js', 0, 0), hoje[1]];
  const achados = conferirPortao(agora, base, { temE2e: false });
  assert.ok(achados.every((a) => a.nivel === 'AVISO'));
  assert.ok(achados.some((a) => /a\.js tinha teste/.test(a.msg)));
  assert.ok(achados.some((a) => /app\/motor caiu de 100% para 0%/.test(a.msg)));
});

test('regra dos 100%: lista os arquivos com linha sem teste, do maior buraco ao menor', async () => {
  const { faltasParaCem } = await import('./portao.mjs');
  const arq = (arquivo, linhas, cobertas, faltam = '') => ({ arquivo, total: { linhas, cobertas, faltam } });
  const r = faltasParaCem([arq('a.js', 10, 10), arq('b.js', 10, 8, '3-4'), arq('c.js', 5, 0, '1-5')]);
  assert.deepEqual(r.faltando.map((f) => [f.arquivo, f.linhas]), [['c.js', 5], ['b.js', 2]]);
  assert.equal(r.semTeste, 7);
  assert.equal(r.linhas, 25);
  assert.deepEqual(faltasParaCem([arq('a.js', 3, 3)]).faltando, []);
});
