import { test } from 'node:test';
import assert from 'node:assert/strict';
import { mkdtempSync, mkdirSync, writeFileSync, rmSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { join } from 'node:path';
import { lerConteudo } from './leitor.mjs';
import { conferirQuestao } from './regras-questao.mjs';
import { problemasDoLeiaMais, leiaMaisRepetidos, conferirLicao as conferirLicaoNova } from './regras-licao.mjs';
import { conferirConjunto, conferirLicao, conferirLicoes } from './regras-conjunto.mjs';
import { lerListaQuestoes, lerEncaixe, converterQuestao, converterLicao, juntar } from './migracao.mjs';

const ctx = { habilidades: new Set(['9N1.5', '9N1.7']) };
const base = {
  id: '9N1.5_q001', habilidade: '9N1.5', dificuldade: 'facil', contextualizada: false, uso: 'pratica', ativa: true,
  fonte: { tipo: 'autoral' }, enunciado: 'Quanto é 1 + 1?', explicacao_acerto: 'Isso.', explicacao_erro: 'É 2.',
};
const me = { ...base, tipo: 'multipla_escolha', alternativas: ['2', '3', '1', '11'], correta: 'A', explicacao_alternativas: { B: 'b', C: 'c', D: 'd' } };
const num = { ...base, tipo: 'numerica', resposta: '2', erros_previstos: [{ resposta: '11', motivo: 'Juntou os algarismos.' }] };
const vf = { ...base, tipo: 'verdadeiro_falso', enunciado: '1 + 1 = 2.', correta: true };
const tem = (q, trecho) => assert.ok(conferirQuestao(q, ctx).some((p) => p.includes(trecho)), `esperava "${trecho}"`);

test('questões corretas dos 3 tipos passam', () => {
  for (const q of [me, num, vf]) assert.deepEqual(conferirQuestao(q, ctx), [], q.tipo);
});

test('o conteúdo real de conteudo-2027/ é lido e passa', () => {
  const c = lerConteudo();
  assert.deepEqual(c.erros, []);
  assert.equal(c.indice.habilidades.length, 59);
  const ctxReal = { habilidades: new Set(c.indice.habilidades.map((h) => h.codigo)) };
  c.questoes.forEach((q) => assert.deepEqual(conferirQuestao(q, ctxReal), [], q.id));
  assert.ok(c.questoes.some((q) => q.figura));
});

test('múltipla escolha: alternativas, letra e motivos', () => {
  tem({ ...me, alternativas: ['2', '3', '1'] }, '4 alternativas');
  tem({ ...me, correta: 'E' }, '"correta"');
  tem({ ...me, explicacao_alternativas: { B: 'b', C: 'c' } }, 'alternativa D sem motivo');
  tem({ ...me, alternativas: ['2', '2', '1', '11'] }, 'repetidas');
});

const cinco = { ...me, prova: 'obmep', alternativas: ['1', '2', '3', '4', '5'], correta: 'E', explicacao_alternativas: { A: 'a', B: 'b', C: 'c', D: 'd' } };

test('questão de olimpíada: 5 alternativas, de A a E; sem "prova" continuam 4', () => {
  assert.deepEqual(conferirQuestao(cinco, ctx), []);
  tem({ ...cinco, alternativas: ['1', '2', '3', '4'] }, '5 alternativas');
  tem({ ...cinco, prova: undefined }, '4 alternativas');
  tem({ ...cinco, correta: 'F' }, 'A, B, C, D ou E');
  tem({ ...cinco, explicacao_alternativas: { A: 'a', B: 'b', C: 'c' } }, 'alternativa D sem motivo');
  tem({ ...cinco, prova: 'enem' }, '"prova" precisa ser obmep ou olitef');
});

test('letras equilibradas: as de 5 alternativas são contadas à parte', () => {
  const dif = (i) => (i < 10 ? 'facil' : i < 16 ? 'media' : 'dificil');
  const lote = (f) => Array.from({ length: 20 }, (_, i) => ({ ...cinco, id: `9N1.5_q${400 + i}`, dificuldade: dif(i), correta: f(i) }));
  assert.deepEqual(conferirConjunto(lote((i) => 'ABCDE'[i % 5])), []);
  assert.ok(conferirConjunto(lote((i) => 'ABCD'[i % 4])).some((a) => a.includes('letra E é a certa em 0 de 20')));
});

test('numérica: resposta legível, forma e erros previstos', () => {
  tem({ ...num, resposta: 'dois' }, 'consiga ler');
  tem({ ...num, resposta: '4/2', forma: 'fracao_irredutivel' }, 'forma pedida');
  tem({ ...num, forma: 'romano' }, '"forma"');
  tem({ ...num, erros_previstos: [{ resposta: '4/2', motivo: 'x' }] }, 'mesmo valor');
  tem({ ...num, erros_previstos: [{ resposta: '3' }] }, 'sem "motivo"');
});

test('verdadeiro ou falso, campos comuns, figura e habilidade', () => {
  tem({ ...vf, correta: 'V' }, 'true ou false');
  tem({ ...vf, alternativas: ['a'] }, 'campo(s) que não existem');
  tem({ ...me, habilidade: '9X9.9' }, 'não está na matriz');
  tem({ ...me, id: 'q1' }, 'ID fora do padrão');
  tem({ ...me, fonte: { tipo: 'publica' } }, 'referencia');
  tem({ ...me, uso: 'prova' }, '"uso"');
  tem({ ...me, figura: { molde: 'nao_existe', dados: {} } }, 'figura:');
  tem({ ...me, enunciado: 'Quanto é <sup>2?' }, 'desbalanceada');
});

test('conjunto: proporção de dificuldade, letras e V/F por habilidade', () => {
  const lista = Array.from({ length: 12 }, (_, i) => ({ ...me, id: `9N1.5_q${100 + i}`, correta: 'A', dificuldade: 'facil' }));
  const avisos = conferirConjunto(lista);
  assert.ok(avisos.some((a) => a.includes('fáceis')));
  assert.ok(avisos.some((a) => a.includes('letra A')));
  assert.deepEqual(conferirConjunto(lista.slice(0, 3)), [], 'poucas questões não geram aviso');
  const vfs = Array.from({ length: 6 }, (_, i) => ({ ...vf, id: `9N1.5_q${200 + i}` }));
  assert.ok(conferirConjunto(vfs).some((a) => a.includes('verdadeiras')));
  const dif = (i) => (i < 10 ? 'facil' : i < 16 ? 'media' : 'dificil');
  const lote = Array.from({ length: 20 }, (_, i) => ({ ...me, id: `9N1.5_q${300 + i}`, correta: 'ABCD'[i % 4], dificuldade: dif(i) }));
  assert.deepEqual(conferirConjunto(lote), [], '10/6/4 (50/30/20) não gera aviso');
  const antigo = lote.map((q, i) => ({ ...q, dificuldade: i < 6 ? 'facil' : i < 15 ? 'media' : 'dificil' }));
  assert.ok(conferirConjunto(antigo).some((a) => a.includes('médias') && a.includes('alvo ~6')), 'a proporção antiga 6/9/5 passa a gerar aviso');
});

const FICHA = { topicos: ['Somar é juntar.', 'Subtrair é tirar.', 'Confira com a operação inversa.'],
  exemplo: { enunciado: '1 + 1', resposta: '2' }, cuidado: 'Não junte os algarismos.' };

test('lição V6.5: ideia, atenção, destaque [[ ]] e ficha', () => {
  const telas = [{ tipo: 'ideia', texto: 'Somar é [[juntar]].' }, { tipo: 'atencao', erro: 'Juntar 1 e 1 e escrever 11.', certo: '1 + 1 = 2.' },
    { tipo: 'exemplo', titulo: 'Ex.', enunciado: '7 + 5', passos: ['7 + 5 = [[12]]', 'Resposta: 12'] },
    { tipo: 'guiado', questao: num, dica: 'Conte nos dedos.' }];
  const l = { id: '9N1.5_l01', habilidade: '9N1.5', titulo: 'Somar', telas, ficha: FICHA };
  assert.deepEqual(conferirLicao(l, ctx), []);
  const mal = { tipo: 'exemplo', titulo: 'Ex.', enunciado: '7 + 5', passos: ['7 + 5 = [[12]', 'vazio [[]]'] };
  assert.equal(conferirLicao({ ...l, telas: [mal, ...telas] }, ctx).filter((p) => p.includes('[[ ]]')).length, 2);
  assert.ok(conferirLicao({ ...l, telas: [{ tipo: 'atencao', erro: 'x' }, ...telas] }, ctx).some((p) => p.includes('"certo"')));
  assert.ok(conferirLicao({ ...l, ficha: { ...FICHA, cuidado: '' } }, ctx).some((p) => p.includes('cuidado')));
  assert.ok(conferirLicao({ ...l, ficha: { ...FICHA, exemplo: { enunciado: 'x' } } }, ctx).some((p) => p.includes('exemplo')));
});

test('lição: telas, limite de palavras, guiado e ficha', () => {
  const ok = { id: '9N1.5_l01', habilidade: '9N1.5', titulo: 'Somar', telas: [{ tipo: 'texto', texto: 'Somar é juntar.' },
    { tipo: 'exemplo', titulo: 'Ex.', enunciado: '1 + 1', passos: ['Resposta: 2'] },
    { tipo: 'guiado', questao: num, dica: 'Conte nos dedos.' }], ficha: FICHA };
  assert.deepEqual(conferirLicao(ok, ctx), []);
  assert.ok(conferirLicao({ ...ok, ficha: { ...FICHA, topicos: ['a'] } }, ctx).some((p) => p.includes('topicos')));
  assert.ok(conferirLicao({ ...ok, ficha: ['a', 'b', 'c'] }, ctx).some((p) => p.includes('ficha')), 'ficha antiga (lista) não vale mais');
  assert.deepEqual(conferirLicao({ ...ok, telas: ok.telas.slice(0, 2), ficha: undefined, provisoria: true }, ctx), []);
  const longo = { tipo: 'texto', texto: 'palavra '.repeat(41) };
  assert.ok(conferirLicao({ ...ok, telas: [longo, ...ok.telas] }, ctx).some((p) => p.includes('máximo 40')));
  assert.ok(conferirLicao({ ...ok, telas: [{ tipo: 'video' }] }, ctx).some((p) => p.includes('não existe')));
  assert.ok(conferirLicao({ ...ok, id: undefined }, ctx).some((p) => p.includes('"id"')));
  const prov = { ...ok, id: 'b01', provisoria: true };
  assert.deepEqual(conferirLicoes([prov, { ...prov, id: 'b02' }, ok, { ...ok, id: '9N1.5_l02' }]), [], 'várias lições por habilidade');
  assert.ok(conferirLicao({ ...ok, id: '9N1.5' }, ctx).some((p) => p.includes('fora do padrão')));
  assert.ok(conferirLicao({ ...ok, id: '9N1.7_l01' }, ctx).some((p) => p.includes('fora do padrão')));
  assert.ok(conferirLicoes([prov, prov]).some((p) => p.includes('repetido')));
});

test('leitor aponta JSON quebrado e arquivo que não é lista', () => {
  const dir = mkdtempSync(join(tmpdir(), 'conteudo-'));
  try {
    mkdirSync(join(dir, 'questoes'));
    writeFileSync(join(dir, 'indice.json'), '{"habilidades": []}');
    writeFileSync(join(dir, 'questoes', '9N1.5.json'), '[{ quebrado');
    writeFileSync(join(dir, 'questoes', '9N1.7.json'), '{"id": "x"}');
    const c = lerConteudo(dir);
    assert.equal(c.erros.length, 2);
    assert.equal(c.questoes.length, 0);
  } finally { rmSync(dir, { recursive: true }); }
});

test('migração: encaixe, conversão de questão e lição, junção sem duplicar', () => {
  assert.deepEqual(lerListaQuestoes('b06: 04; b10: 01 a 03, 05'), ['b06_q04', 'b10_q01', 'b10_q02', 'b10_q03', 'b10_q05']);
  const md = '## Proposta por habilidade\n| 9N1.1 Escrever | 1 | b06: 04 |\n| 9N2.3 Porcentagem | 2 | b10: 01 a 02 |\n';
  assert.equal(lerEncaixe(md).get('b10_q02'), '9N2.3');
  assert.throws(() => lerEncaixe(md.replace('| 2 |', '| 3 |')), /diz 3/);
  assert.throws(() => lerEncaixe(md.replace('b10: 01 a 02', 'b06: 04, 05')), /aparece em/);
  const antiga = { id: 'b01_q01', bloco_id: 1, habilidade_saeb: 'D19', tipo: 'multipla_escolha', dificuldade: 'facil',
    contextualizada: false, ativa: true, enunciado: 'Quanto é 1 + 1?', alternativas: me.alternativas, correta: 'A',
    explicacao_acerto: 'Isso.', explicacao_erro: 'É 2.', explicacao_alternativas: me.explicacao_alternativas };
  const nova = converterQuestao(antiga, '9N1.5');
  assert.deepEqual(conferirQuestao(nova, ctx), []);
  assert.equal(nova.bloco_id, undefined);
  const ajustada = converterQuestao(antiga, '9N1.5', { b01_q01: { enunciado: 'Veja a figura.', figura: { molde: 'fracao_barra', dados: { partes: 2, pintadas: 1 } } } });
  assert.equal(ajustada.enunciado, 'Veja a figura.');
  assert.deepEqual(conferirQuestao(ajustada, ctx), [], 'ajuste com figura continua válido');
  const licao = converterLicao({ bloco_id: 6, titulo: 'Frações', paragrafos: ['a', 'b'], exemplos: [{ titulo: 'E', enunciado: 'x', passos: ['y'] }] });
  assert.equal(licao.id, 'b06');
  assert.equal(licao.habilidade, '9N1.8');
  assert.deepEqual(licao.telas.map((t) => t.tipo), ['texto', 'texto', 'exemplo']);
  const junto = juntar([nova], [{ id: 'b01_q01' }, { id: '9N1.5_q001' }]);
  assert.deepEqual(junto.map((q) => q.id), ['b01_q01', '9N1.5_q001']);
  assert.equal(junto[0], nova, 'a antiga é substituída pela conversão nova');
});

test('leia_mais (F4.6): lista de 1 a 8 parágrafos, até 350 palavras, destaque bem fechado', () => {
  assert.deepEqual(problemasDoLeiaMais(['Um texto curto.', 'Outro [[trecho]] destacado.']), []);
  assert.ok(problemasDoLeiaMais('texto solto').length);
  assert.ok(problemasDoLeiaMais([]).length);
  assert.ok(problemasDoLeiaMais(['ok', '']).length);
  assert.ok(problemasDoLeiaMais(['um [[aberto']).length);
  assert.ok(problemasDoLeiaMais([Array(351).fill('a').join(' ')])[0].includes('máximo 350'));
  const lic = { id: 'b01', habilidade: '9N1.5', titulo: 'T', provisoria: true, telas: [{ tipo: 'ideia', texto: 'a' }], leia_mais: [] };
  assert.ok(conferirLicaoNova(lic, ctx).some((p) => p.includes('leia_mais')));
  assert.equal(conferirLicaoNova({ ...lic, leia_mais: ['ok'] }, ctx).some((p) => p.includes('leia_mais')), false);
});

test('juntar: figura posta depois numa questão antiga fica, com o enunciado feito para ela; o resto vem da migração', () => {
  const figura = { molde: 'tabela', dados: {} };
  const [r] = juntar([{ id: 'b01_q02', enunciado: 'Calcule 1 + 1.', contextualizada: false, correta: 'B' }], [{ id: 'b01_q02', enunciado: 'A tabela mostra...', contextualizada: true, correta: 'A', figura }]);
  assert.deepEqual(r, { id: 'b01_q02', enunciado: 'A tabela mostra...', contextualizada: true, correta: 'B', figura });
});

test('juntar: migrar de novo guarda campo que entrou depois (ex.: leia_mais) e mantém as novas', () => {
  const migradas = [{ id: 'b01', titulo: 'Novo título' }];
  const existentes = [{ id: 'b01', titulo: 'Velho', leia_mais: ['texto'] }, { id: '9N1.5_l01', titulo: 'Nova' }];
  const r = juntar(migradas, existentes, /^b\d{2}$/);
  assert.deepEqual(r, [{ id: 'b01', titulo: 'Novo título', leia_mais: ['texto'] }, { id: '9N1.5_l01', titulo: 'Nova' }]);
});

test('leia_mais repetido: 3 lições com o mesmo texto é defeito; 2, texto diferente ou sem leia_mais passam', () => {
  const l = (id, t) => ({ id, leia_mais: t === undefined ? undefined : [t] });
  assert.deepEqual(leiaMaisRepetidos([l('a', 'x'), l('b', 'x'), l('c', 'y'), l('d')]), []);
  const p = leiaMaisRepetidos([l('a', 'x'), l('b', 'x'), l('c', 'x'), l('d', 'y')]);
  assert.equal(p.length, 1);
  assert.match(p[0], /3 lições \(a, b, c\)/);
  assert.equal(leiaMaisRepetidos([l('a', 'x'), l('b', 'x')], 2).length, 1);
  assert.deepEqual(leiaMaisRepetidos(lerConteudo().licoes), [], 'o conteúdo real não pode repetir leia_mais');
});
