// contar-questoes.mjs: o quantitativo por habilidade e por bimestre, o modo --faltam, o --json e o defeito
// plantado (arquivo de questões ilegível). Tudo numa cópia do repositório.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { novaCaixa } from './caixa.mjs';

let cx;
before(() => { cx = novaCaixa(); });
after(() => cx.fechar());

test('contar-questoes mostra os 4 bimestres e o total do banco', () => {
  const r = cx.rodar(['ferramentas/contar-questoes.mjs']);
  assert.equal(r.status, 0, r.saida);
  assert.match(r.saida, /Bimestre 1: \d+ questões em 11 habilidades/);
  assert.match(r.saida, /Bimestre 4: \d+ questões em 14 habilidades/);
  assert.match(r.saida, /TOTAL: \d+ questões em 59 habilidades; \d+ abaixo de 50 \(faltam \d+\); apoio visual em \d+ \(\d+%\)/);
});

test('--json devolve uma linha por habilidade e --faltam lista só as abaixo da meta', () => {
  const j = JSON.parse(cx.rodar(['ferramentas/contar-questoes.mjs', '--json']).saida);
  assert.equal(j.length, 59);
  assert.ok(j.every((l) => l.n === l.f + l.m + l.d));
  const alvo = j.find((l) => l.n === 50);
  const baixa = cx.rodar(['ferramentas/contar-questoes.mjs', '--faltam', '--meta=51']).saida;
  assert.ok(!/^ .*\(faltam 0\)/m.test(baixa));   // o total do bimestre pode dizer "faltam 0"; a linha de habilidade, não
  assert.match(baixa, new RegExp(`${alvo.codigo.replace('.', '\\.')}\\s+${alvo.n} \\(faltam ${51 - alvo.n}\\)`));
});

test('defeito plantado: arquivo de questões que não abre derruba o comando com explicação', () => {
  const j = cx.lerJson('app-matematica-9ano/js/data/2027/indice.json');
  cx.escrever(`conteudo-2027/questoes/${j.habilidades[0].codigo}.json`, '{ isto não é json');
  const r = cx.rodar(['ferramentas/contar-questoes.mjs']);
  assert.notEqual(r.status, 0);
  assert.match(r.saida, /ERRO: não consegui ler/);
});
