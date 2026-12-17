// Fluxo das ferramentas que gravam conteúdo (Testes, etapa T6), rodado numa CÓPIA do repositório (caixa de areia):
// gerar-variacoes -> rascunho e ficha; aprovar-lote -> banco de questões e cópia do app; receber-lote (resposta da IA)
// recusa repetidas e JSON quebrado; migrar-2027 rodado de novo não muda nada. O repositório de verdade não é tocado.
import test, { before, after } from 'node:test';
import assert from 'node:assert/strict';
import { cpSync, mkdtempSync, rmSync, readFileSync, writeFileSync, existsSync, readdirSync } from 'node:fs';
import { createHash } from 'node:crypto';
import { tmpdir } from 'node:os';
import { join, dirname } from 'node:path';
import { fileURLToPath } from 'node:url';
import { spawnSync } from 'node:child_process';

const RAIZ = join(dirname(fileURLToPath(import.meta.url)), '..', '..');
let caixa;
const rodar = (...args) => spawnSync(process.execPath, args, { cwd: caixa, encoding: 'utf8' });
const ler = (rel) => JSON.parse(readFileSync(join(caixa, rel), 'utf8'));
const resumo = (pasta) => readdirSync(join(caixa, pasta)).sort()
  .map((f) => `${f}:${createHash('sha1').update(readFileSync(join(caixa, pasta, f))).digest('hex')}`).join('|');

before(() => {
  caixa = mkdtempSync(join(tmpdir(), 'mat9-caixa-'));
  cpSync(RAIZ, caixa, { recursive: true, filter: (o) => !/\/(\.git|saida|node_modules)(\/|$)/.test(o.slice(RAIZ.length)) });
});
after(() => rmSync(caixa, { recursive: true, force: true }));

test('gerar-variacoes grava só o rascunho e a ficha; o banco não muda', () => {
  const antes = resumo('conteudo-2027/questoes');
  const r = rodar('ferramentas/gerar-variacoes.mjs', '--modelo', 'divisor-de-um-numero', '--quantidade', '3', '--semente', '7', '--lote', 'caixa-var');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(ler('conteudo-2027/rascunho/caixa-var.json').length, 3);
  assert.ok(existsSync(join(caixa, 'materiais/lotes/caixa-var.md')));
  assert.equal(resumo('conteudo-2027/questoes'), antes, 'nada entrou no banco antes do aprovado');
});

test('aprovar-lote: IDs definitivos, entra no banco e na cópia do app, rascunho some; --menos deixa uma de fora', () => {
  const rascunho = ler('conteudo-2027/rascunho/caixa-var.json');
  const antes = ler('conteudo-2027/questoes/9N1.11.json').length;
  const r = rodar('ferramentas/aprovar-lote.mjs', 'caixa-var', '--menos', rascunho[2].id);
  assert.equal(r.status, 0, r.stdout + r.stderr);
  const depois = ler('conteudo-2027/questoes/9N1.11.json');
  assert.equal(depois.length, antes + 2);
  const novas = depois.slice(-2);
  assert.ok(novas.every((q) => /^9N1\.11_q\d{3}$/.test(q.id)), novas.map((q) => q.id).join(','));
  assert.ok(!existsSync(join(caixa, 'conteudo-2027/rascunho/caixa-var.json')), 'rascunho apagado');
  assert.match(readFileSync(join(caixa, 'materiais/lotes/caixa-var.md'), 'utf8'), /Aprovado em/);
  const app = readdirSync(join(caixa, 'app-matematica-9ano/js/data/2027')).filter((f) => f.startsWith('bimestre-'))
    .flatMap((f) => ler(`app-matematica-9ano/js/data/2027/${f}`).questoes);
  assert.ok(novas.every((q) => app.some((x) => x.id === q.id && x.conta === undefined)), 'publicado no app, sem o campo "conta"');
  assert.match(r.stdout, /OK +publicar-conteudo/);
});

test('aprovar-lote recusa lote que não existe e ID de fora do lote', () => {
  assert.equal(rodar('ferramentas/aprovar-lote.mjs', 'nao-existe').status, 1);
  rodar('ferramentas/gerar-variacoes.mjs', '--modelo', 'divisor-de-um-numero', '--quantidade', '1', '--semente', '9', '--lote', 'caixa-dois');
  const r = rodar('ferramentas/aprovar-lote.mjs', 'caixa-dois', '--menos', 'q999');
  assert.equal(r.status, 1);
  assert.match(r.stdout, /Nada foi aprovado/);
});

test('receber-lote: resposta da IA com repetidas é recusada; JSON quebrado e habilidade inexistente param', () => {
  const banco = ler('conteudo-2027/questoes/9N1.11.json');
  const resposta = join(caixa, 'resposta.json');
  writeFileSync(resposta, 'Aqui está:\n```json\n' + JSON.stringify(banco.slice(-2)) + '\n```');
  const r = rodar('ferramentas/receber-lote.mjs', resposta, '--habilidade', '9N1.11', '--lote', 'caixa-ia');
  assert.equal(r.status, 2, 'recusou questões');
  assert.match(r.stdout, /RECUSADA/);
  assert.equal(ler('conteudo-2027/rascunho/caixa-ia.json').length, 0);
  writeFileSync(resposta, 'não é json');
  assert.equal(rodar('ferramentas/receber-lote.mjs', resposta, '--habilidade', '9N1.11').status, 1);
  assert.equal(rodar('ferramentas/receber-lote.mjs', resposta, '--habilidade', '9Z9.9').status, 1);
  assert.equal(rodar('ferramentas/receber-lote.mjs', 'sumiu.json', '--habilidade', '9N1.11').status, 1);
});

test('migrar-2027 rodado de novo não muda o conteúdo (não duplica, mantém as novas)', () => {
  const antes = resumo('conteudo-2027/questoes') + resumo('conteudo-2027/licoes');
  const t = rodar('ferramentas/migrar-2027.mjs', '--teste');
  assert.equal(t.status, 0, t.stdout + t.stderr);
  const r = rodar('ferramentas/migrar-2027.mjs');
  assert.equal(r.status, 0, r.stdout + r.stderr);
  assert.equal(resumo('conteudo-2027/questoes') + resumo('conteudo-2027/licoes'), antes);
});
