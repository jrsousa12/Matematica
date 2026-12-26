// Política de segurança do navegador (CSP) nos dois apps: só roda script do próprio site. O único script escrito dentro
// da página (tema, no app do aluno) é liberado pelo resumo (hash) dele: mudou o script, este teste pede o hash novo.
import test from 'node:test';
import assert from 'node:assert/strict';
import { createHash } from 'node:crypto';
import { readFileSync } from 'node:fs';

for (const app of ['app-matematica-9ano', 'painel-professor-9ano']) {
  test(`${app}: a CSP existe, não libera script solto e os hashes batem`, () => {
    const html = readFileSync(new URL(`../../${app}/index.html`, import.meta.url), 'utf8');
    const csp = html.match(/http-equiv="Content-Security-Policy" content="([^"]+)"/)?.[1] ?? '';
    const scripts = csp.match(/script-src ([^;]+)/)?.[1] ?? '';
    assert.match(scripts, /^'self'/);
    assert.doesNotMatch(scripts, /unsafe|\*|https?:/);
    for (const parte of ["default-src 'self'", "object-src 'none'", "base-uri 'self'"]) assert.ok(csp.includes(parte), parte);
    for (const [, corpo] of html.matchAll(/<script>([\s\S]*?)<\/script>/g)) {
      const hash = `'sha256-${createHash('sha256').update(corpo).digest('base64')}'`;
      assert.ok(scripts.includes(hash), `falta ${hash} no script-src`);
    }
    assert.ok(html.indexOf('Content-Security-Policy') < html.indexOf('<script'), 'a política vem antes de qualquer script');
  });
}
