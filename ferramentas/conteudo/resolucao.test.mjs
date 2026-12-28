// Regras do passo a passo (F10.2). Rodar: cd ferramentas && node --test
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { contaCerta, problemasDaResolucao, linhasDaResolucao } from './regras-resolucao.mjs';
import { conferirQuestao } from './regras-questao.mjs';
import { conferirLicao } from './regras-licao.mjs';
import { converterTexto } from '../professor/converter.mjs';

const frac = (a, b) => `<span class="frac"><span>${a}</span><span>${b}</span></span>`;
const fig = { molde: 'fracao_barra', dados: { partes: 8, pintadas: 5 }, descricao: 'Barra com 5 de 8.' };
const bons = [{ texto: 'Some.', conta: '3 + 4 = 7', figura: fig }, { texto: 'Deu 7.' }];
const num = (resolucao, resposta = '7') => problemasDaResolucao({ tipo: 'numerica', resposta, resolucao }).join(' | ');

test('contaCerta: confere só contas de números', () => {
  ['3 × 5 + 4 = 19', '3 · 5 = 15', '9,6 ÷ 0,8 = 12', `${frac(1, 4)} = ${frac(2, 8)}`, `−${frac(1, 2)} + (−${frac(1, 2)}) = −1`, '22 ÷ 4 = 16,5 ÷ 3', '1.408 − 659 = 749']
    .forEach((c) => assert.equal(contaCerta(c), true, c));
  assert.equal(contaCerta('3 × 5 + 4 = 20'), false);
  assert.equal(contaCerta('3 ÷ 0 = 1'), false);
  ['3x = 15', '20 + 30', 'x = √100 = 10'].forEach((c) => assert.equal(contaCerta(c), null, c));
});

test('passo a passo certo passa; sem o campo, também', () => {
  assert.equal(num(bons), '');
  assert.equal(num(undefined), '');
  assert.deepEqual(problemasDaResolucao({ tipo: 'verdadeiro_falso', correta: true, resolucao: bons }), []);
});

test('cada defeito é recusado', () => {
  assert.match(num([bons[0]]), /2 a 6 passos/);
  assert.match(num('passos'), /2 a 6 passos/);
  assert.match(num([...bons, { texto: ' ' }]), /passo 3: sem "texto"/);
  assert.match(num([...bons, { texto: 'a '.repeat(31) }]), /31 palavras/);
  assert.match(num([...bons, { texto: 'a <img> b' }]), /HTML fora do padrão/);
  assert.match(num([...bons, { texto: 'a', cor: 'azul' }]), /não existem: cor/);
  assert.match(num([...bons, { texto: 'a', conta: '' }]), /"conta" vazia/);
  assert.match(num([...bons, { texto: 'a', conta: 'x + x + x + x + x + x + x = 7x' }]), /máximo 26/);
  assert.match(num([...bons, { texto: 'a', conta: '3 + 4 = 8' }]), /não fecha/);
  assert.match(num([...bons, { texto: 'a', figura: { molde: 'nao_existe', dados: {} } }]), /figura:.*sem "descricao"/);
});

test('a resposta certa precisa aparecer nos passos', () => {
  assert.match(num(bons, '12'), /resposta certa \(12\) não aparece/);
  assert.match(num([{ texto: 'Deu 71.' }, { texto: 'Ou 7,5.' }]), /não aparece/);
  assert.equal(num([{ texto: 'a' }, { texto: 'b', conta: `${frac(3, 8)} + ${frac(2, 8)} = ${frac(5, 8)}` }], '5/8'), '');
  const mult = { tipo: 'multipla_escolha', alternativas: ['x = 6', 'x = 7', '1 e 2', 'nenhuma'], resolucao: bons };
  assert.deepEqual(problemasDaResolucao({ ...mult, correta: 'B' }), []);
  assert.equal(problemasDaResolucao({ ...mult, correta: 'A' }).length, 1);
  assert.deepEqual(problemasDaResolucao({ ...mult, correta: 'C' }), [], 'com dois números não há o que conferir');
});

test('a questão e o exercício guiado passam pela mesma regra', () => {
  const ctx = { habilidades: new Set(['9N1.5']) };
  const ruim = [bons[0], { texto: 'a', conta: '1 + 1 = 3' }];
  assert.ok(conferirQuestao({ tipo: 'numerica', resposta: '7', resolucao: ruim }, ctx).some((p) => /não fecha/.test(p)));
  assert.ok(!conferirQuestao({ tipo: 'numerica', resposta: '7', resolucao: bons }, ctx).some((p) => /resolucao/.test(p)));
  const licao = { telas: [{ tipo: 'guiado', dica: 'd', questao: { tipo: 'numerica', resposta: '7', resolucao: ruim } }] };
  assert.ok(conferirLicao(licao, ctx).some((p) => /tela 1: .*não fecha/.test(p)));
});

test('a ficha mostra os passos em texto simples', () => {
  assert.deepEqual(linhasDaResolucao(bons), ['Passo 1: Some. **3 + 4 = 7** [figura `fracao_barra`: Barra com 5 de 8.]', 'Passo 2: Deu 7.']);
  assert.deepEqual(linhasDaResolucao(undefined), []);
});

test('o conversor do professor lê "Resolução 1: texto | conta"', () => {
  const md = (r) => `Habilidade: 9N1.5\n\n## Questão\nTipo: numérica\nDificuldade: fácil\nContexto: não\nEnunciado: 1/2 + 1/2?\nResposta: 1\nAcertou: a\nErrou: b\n${r}`;
  const { itens, erros } = converterTexto(md('Resolução 1: Some as metades. | 1/2 + 1/2 = 1\nResolucao 2: Deu 1.'));
  assert.deepEqual(erros, []);
  assert.deepEqual(itens[0].resolucao, [{ texto: 'Some as metades.', conta: `${frac(1, 2)} + ${frac(1, 2)} = 1` }, { texto: 'Deu 1.' }]);
  assert.match(converterTexto(md('Resolução 2: a')).erros.join(), /em ordem/);
  const modulo = converterTexto(md('Resolução 1: O módulo é a distância até o zero: |−3| = 3 |\nResolução 2: Some. | |−3| + 1 = 4'));
  assert.deepEqual(modulo.itens[0].resolucao, [{ texto: 'O módulo é a distância até o zero: |−3| = 3' }, { texto: 'Some.', conta: '|−3| + 1 = 4' }]);
  assert.match(converterTexto(md('Resolução 1: a | b | c\nResolução 2: d')).erros.join(), /só uma conta/);
});
