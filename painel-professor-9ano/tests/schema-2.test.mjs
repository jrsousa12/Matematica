// Testes do schema 2.0 (regras-2.js) e do conversor 1.0 -> 2.0, com tests/exemplo-2.0.json,
// os alunos fictícios 1.0 (ferramentas/gerar-snapshots.mjs) e as questões de conteudo-2027/.
// Rodar: cd painel-professor-9ano && node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync, existsSync, readdirSync } from 'node:fs';
import { execFileSync } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { join } from 'node:path';
import { validarSnapshot, VERSOES_IMPORTAVEIS } from '../js/import/validator.js';
import { respostaCoerente } from '../js/import/regras-2.js';
import { mapaDoConteudo, converter1para2 } from '../js/import/conversor-1-para-2.js';

const aqui = join(fileURLToPath(import.meta.url), '..');
const raiz = join(aqui, '..', '..');
const opcoes = { turma_codigo: '9A-2027', agora: new Date('2027-04-21T12:00:00-03:00') };
const exemplo = () => JSON.parse(readFileSync(join(aqui, 'exemplo-2.0.json'), 'utf8'));
const validar = (s, extra = {}) => validarSnapshot(JSON.stringify(s), { ...opcoes, ...extra });

test('o arquivo de exemplo 2.0 é válido', () => {
  const r = validar(exemplo());
  assert.equal(r.ok, true, r.erros.join(' | '));
  assert.equal(r.ra, '900001');
});

test('a importação do painel aceita o 1.0, o 2.0 e o 2.1 (Fase 5 e Etapa 6)', () => {
  assert.deepEqual(VERSOES_IMPORTAVEIS, ['1.0', '2.0', '2.1']);
  assert.equal(validar(exemplo(), { versoes: VERSOES_IMPORTAVEIS }).ok, true);
});

test('schema 2.1: respostas dos tipos novos são aceitas; tipo desconhecido não', () => {
  const s = exemplo();
  s.schema_version = '2.1';
  const base = s.respostas[0];
  s.respostas.push({ ...base, id: 'r_n1', tipo: 'lacuna', resposta: 'C' }, { ...base, id: 'r_n2', tipo: 'analise_erro', resposta: '3' },
    { ...base, id: 'r_n3', tipo: 'ordenar', resposta: 'a | b | c' }, { ...base, id: 'r_n4', tipo: 'ligar_pares', resposta: 'x = 1 | y = 2' },
    { ...base, id: 'r_n5', tipo: 'calculo_guiado', resposta: '3/4 | 2' }, { ...base, id: 'r_n6', tipo: 'predicao', resposta: 'A' });
  const r = validar(s, { versoes: VERSOES_IMPORTAVEIS });
  assert.equal(r.ok, true, r.erros.join(' | '));
  s.respostas.push({ ...base, id: 'r_n7', tipo: 'desenho', resposta: 'x' });
  assert.equal(validar(s, { versoes: VERSOES_IMPORTAVEIS }).ok, false);
  assert.equal(respostaCoerente('multipla_escolha', 'E'), true, 'questão de olimpíada tem 5 alternativas');
  assert.equal(respostaCoerente('multipla_escolha', 'F'), false);
  assert.equal(respostaCoerente('lacuna', 'E'), false);
  assert.equal(respostaCoerente('analise_erro', 'linha 2'), false);
});

const ESTRUTURA = [
  ['sem dominio_habilidade', (s) => { delete s.dominio_habilidade; }],
  ['revisao que não é lista', (s) => { s.revisao = {}; }],
  ['preferencias que não é objeto', (s) => { s.preferencias = 'sim'; }]
];
for (const [nome, estragar] of ESTRUTURA) {
  test(`falha no nível 2: ${nome}`, () => {
    const s = exemplo();
    estragar(s);
    assert.equal(validar(s).nivel_falha, 2);
  });
}

const VALORES = [
  ['letra F na múltipla escolha', (s) => { s.respostas[0].resposta = 'F'; }],
  ['"X" no verdadeiro ou falso', (s) => { s.respostas[1].resposta = 'X'; }],
  ['numérica vazia', (s) => { s.respostas[3].resposta = ' '; }],
  ['habilidade no código antigo (D19)', (s) => { s.respostas[2].habilidade = 'D19'; }],
  ['origem desconhecida', (s) => { s.respostas[2].origem = 'sorteio'; }],
  ['tipo de sessão desconhecido', (s) => { s.sessoes[0].tipo = 'prova'; }],
  ['medalha desconhecida', (s) => { s.dominio_habilidade[0].medalha = 'platina'; }],
  ['mais acertos que respostas', (s) => { s.dominio_habilidade[1].acertos_total = 9; }],
  ['11 respostas em "ultimas"', (s) => { s.dominio_habilidade[1].ultimas = Array(11).fill({ questao_id: 'x', correta: true }); }],
  ['etapa de revisão fora de 1, 3, 7 e 21', (s) => { s.revisao[0].etapa = 2; }],
  ['resumo com mais acertos que vezes', (s) => { s.resumo_respostas[0].acertos = 5; }],
  ['habilidade_atual inválida', (s) => { s.progresso.habilidade_atual = 'bloco 4'; }]
];
for (const [nome, estragar] of VALORES) {
  test(`falha no nível 3: ${nome}`, () => {
    const s = exemplo();
    estragar(s);
    const r = validar(s);
    assert.equal(r.nivel_falha, 3, r.erros.join(' | '));
  });
}

test('resposta coerente com o tipo', () => {
  assert.ok(respostaCoerente('multipla_escolha', 'C'));
  assert.ok(respostaCoerente('verdadeiro_falso', 'F'));
  assert.ok(respostaCoerente('numerica', '-2,5'));
  assert.ok(respostaCoerente('numerica', null));
  assert.ok(!respostaCoerente('multipla_escolha', 'c'));
  assert.ok(!respostaCoerente('verdadeiro_falso', true));
});

// ---------- conversor 1.0 -> 2.0 ----------

const pastaQuestoes = join(raiz, 'conteudo-2027', 'questoes');
const questoes = readdirSync(pastaQuestoes).flatMap((f) => {
  const d = JSON.parse(readFileSync(join(pastaQuestoes, f), 'utf8'));
  return Array.isArray(d) ? d : d.questoes;
});
const mapa = mapaDoConteudo(questoes);

const pastaSnap = join(raiz, 'ferramentas', 'saida', 'snapshots');
if (!existsSync(join(pastaSnap, 'problemas'))) {
  execFileSync('node', [join(raiz, 'ferramentas', 'gerar-snapshots.mjs'), '--hoje', '2026-03-20', '--semente', '9'], { stdio: 'ignore' });
}
const antigos = readdirSync(pastaSnap).filter((f) => f.endsWith('.json'))
  .map((f) => [f, JSON.parse(readFileSync(join(pastaSnap, f), 'utf8'))]);

test('o mapa acha a habilidade das 150 questões antigas e dos 10 blocos', () => {
  assert.equal(mapa.questao.get('b01_q14'), '9N1.5');
  assert.equal(mapa.questao.get('b02_q03'), '9N2.1');
  assert.equal(mapa.bloco.size, 10);
});

test('todo aluno fictício 1.0 convertido é um 2.0 válido', () => {
  assert.ok(antigos.length >= 20);
  for (const [f, s] of antigos) {
    const r = validar(converter1para2(s, mapa));
    assert.equal(r.ok, true, `${f}: ${r.erros.join(' | ')}`);
  }
});

test('a conversão preserva as respostas e não muda o original', () => {
  const [, s] = antigos[0];
  const copia = JSON.stringify(s);
  const novo = converter1para2(s, mapa);
  assert.equal(JSON.stringify(s), copia);
  assert.equal(novo.schema_version, '2.0');
  assert.equal(novo.convertido_de, '1.0');
  assert.equal(novo.respostas.length, s.respostas.length);
  assert.ok(novo.respostas.every((r) => r.resposta === null && r.bloco_id === undefined));
  assert.equal(novo.respostas[0].habilidade, mapa.questao.get(s.respostas[0].questao_id));
  const total = novo.dominio_habilidade.reduce((t, d) => t + d.total, 0);
  const acertos = novo.dominio_habilidade.reduce((t, d) => t + d.acertos_total, 0);
  assert.equal(total, s.respostas.length);
  assert.equal(acertos, s.respostas.filter((r) => r.correta).length);
  assert.ok(novo.dominio_habilidade.every((d) => d.ultimas.length <= 10));
  assert.equal(novo.progresso.bloco_atual, undefined);
  assert.equal(novo.dominio_bloco, undefined);
});

test('a letra gravada no 1.0 (parte 2c) passa para o 2.0', () => {
  const [, s] = antigos[0];
  const comLetra = { ...s, respostas: s.respostas.map((r, i) => (i === 0 ? { ...r, resposta: 'B' } : r)) };
  assert.equal(converter1para2(comLetra, mapa).respostas[0].resposta, 'B');
});

test('aviso de domínio no 2.0: confere dominio_habilidade com respostas e resumos', () => {
  const avisosDominio = (s) => validar(s).avisos.filter((a) => a.includes('habilidade'));
  const s = exemplo(); // o exemplo é resumido: 9N1.5 tem 1 resposta (certa) + resumos de 5 vezes com 3 acertos
  Object.assign(s.dominio_habilidade[0], { total: 6, acertos_total: 4 });
  assert.deepEqual(avisosDominio(s), []);
  s.dominio_habilidade[0].acertos_total = s.dominio_habilidade[0].total;
  const avisos = avisosDominio(s);
  assert.equal(avisos.length, 1);
  assert.match(avisos[0], new RegExp(`habilidade ${s.dominio_habilidade[0].habilidade.replace('.', '\\.')} `));
});
