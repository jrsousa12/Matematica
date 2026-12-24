import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { falaDasMissoes, periodo, primeiroNome, escolher, falaDe, momentoDaInicio, falaDaInicio, falaDaCorrecao,
  faixaDoResultado, falaDoResultado, conferirFalas, MOMENTOS, POSES, TOUR_POSES } from '../js/motor/falas.js';

const TEXTOS = JSON.parse(readFileSync(new URL('../js/data/falas.json', import.meta.url)));
const base = { sessaoEmAndamento: null, semLiberacao: false, podeMissao: true, prova: null, sessoesHoje: 0,
  streak: 'feito_hoje', progresso: { streak_atual: 0 } };

test('o arquivo de falas do app passa na conferência', () => {
  assert.deepEqual(conferirFalas(TEXTOS), []);
});

test('a conferência acusa cada defeito', () => {
  const ruim = { momentos: {
    acerto: { pose: 'dancando', frases: ['a', 'a'] },
    erro: { pose: 'feliz', frases: ['x'.repeat(71), 'b', 'c {nome}'] },
    extra: { pose: 'feliz', frases: ['a', 'b', 'c', 'd', 'e', 'f'] }
  } };
  const p = conferirFalas(ruim);
  assert.ok(p.includes('cadastro: falta o momento'));
  assert.ok(p.includes('acerto: pose desconhecida "dancando"'));
  assert.ok(p.includes('acerto: 2 frases (de 3 a 5)'));
  assert.ok(p.includes('acerto: frase repetida'));
  assert.ok(p.some((x) => x.startsWith('erro: frase longa (71)')));
  assert.ok(p.includes('erro: marca desconhecida {nome}'));
  assert.ok(p.includes('extra: momento desconhecido'));
  assert.ok(p.includes('extra: 6 frases (de 3 a 5)'));
  assert.ok(conferirFalas(null).length === MOMENTOS.length);
  assert.ok(conferirFalas({ momentos: { cadastro: { pose: 'acenando' } } }).includes('cadastro: 0 frases (de 1 a 5)'));
});

test('as poses do tour e das falas são oficiais (7), as do refinamento (8) e o par', () => {
  assert.equal(POSES.length, 16);
  assert.equal(POSES[7], 'par');
  for (const p of TOUR_POSES) assert.ok(POSES.includes(p));
});

test('cumprimento pela hora e primeiro nome', () => {
  assert.deepEqual([2, 5, 11, 12, 17, 18, 23].map(periodo),
    ['Boa noite', 'Bom dia', 'Bom dia', 'Boa tarde', 'Boa tarde', 'Boa noite', 'Boa noite']);
  assert.equal(primeiroNome('  Ana Clara Souza '), 'Ana');
  assert.equal(primeiroNome(''), '');
  assert.equal(primeiroNome(undefined), '');
});

test('a frase muda a cada dia e nunca repete em dias seguidos', () => {
  const frases = TEXTOS.momentos.inicio_missao_pendente.frases;
  const dias = ['2027-02-27', '2027-02-28', '2027-03-01', '2027-03-02', '2027-03-03'];
  const escolhidas = dias.map((d) => escolher(frases, d));
  for (let i = 1; i < escolhidas.length; i++) assert.notEqual(escolhidas[i], escolhidas[i - 1]);
  assert.equal(new Set(escolhidas.slice(0, 4)).size, 4);
  assert.equal(escolher(frases, '2027-03-01'), escolher(frases, '2027-03-01'));
  assert.notEqual(escolher(frases, '2027-03-01', 1), escolher(frases, '2027-03-01', 0));
});

test('momento desconhecido é defeito', () => {
  assert.throws(() => falaDe(TEXTOS, 'nada', { dia: '2027-03-01' }), /Fala sem momento: nada/);
});

test('momento da Início segue a ordem combinada', () => {
  const m = (x) => momentoDaInicio({ ...base, ...x });
  assert.equal(m({ sessaoEmAndamento: { tipo: 'missao' }, semLiberacao: true }), 'inicio_sessao_aberta');
  assert.equal(m({ sessaoEmAndamento: { tipo: 'desafio' } }), 'inicio_missao_pendente');
  assert.equal(m({ semLiberacao: true }), 'inicio_sem_liberacao');
  assert.equal(m({ podeMissao: false }), 'inicio_sem_questoes');
  assert.equal(m({ prova: { faltam: 1 }, sessoesHoje: 2 }), 'inicio_prova_perto');
  assert.equal(m({ prova: { faltam: 0 } }), 'inicio_prova_perto');
  assert.equal(m({ prova: { faltam: 5 }, sessoesHoje: 1 }), 'inicio_missao_feita');
  assert.equal(m({ streak: 'pendente_hoje', progresso: { streak_atual: 4 } }), 'inicio_sequencia');
  assert.equal(m({ streak: 'pendente_hoje', progresso: { streak_atual: 1 } }), 'inicio_missao_pendente');
  assert.equal(m({ streak: 'pendente_hoje', progresso: undefined }), 'inicio_missao_pendente');
  assert.equal(m({}), 'inicio_missao_pendente');
});

test('fala da Início: saudação com o primeiro nome, pose e dias da sequência', () => {
  const r = { ...base, streak: 'pendente_hoje', progresso: { streak_atual: 4 } };
  const f = falaDaInicio(TEXTOS, r, { dia: '2027-03-01', hora: 14, nome: 'Ana Clara' });
  assert.equal(f.titulo, 'Boa tarde, Ana!');
  assert.equal(f.pose, 'acenando');
  assert.match(f.texto, /4 dias/);
  assert.doesNotMatch(f.texto, /\{/);
  assert.equal(falaDaInicio(TEXTOS, base, { dia: '2027-03-01', hora: 8, nome: '' }).titulo, 'Bom dia!');
});

test('correção: vitória e pulando no acerto, dica e dúvida no erro, nada no simulado, frase varia por questão', () => {
  const dia = '2027-03-01';
  assert.deepEqual([1, 2, 3].map((vez) => falaDaCorrecao(TEXTOS, true, { dia, vez }).pose), ['pulando', 'vitoria', 'pulando']);
  assert.deepEqual([1, 2].map((vez) => falaDaCorrecao(TEXTOS, false, { dia, vez }).pose), ['duvida', 'dica']);
  assert.equal(falaDaCorrecao(TEXTOS, true, { dia, simulado: true }), null);
  assert.notEqual(falaDaCorrecao(TEXTOS, true, { dia, vez: 0 }).texto, falaDaCorrecao(TEXTOS, true, { dia, vez: 1 }).texto);
  assert.ok(TEXTOS.momentos.acerto.frases.includes(falaDaCorrecao(TEXTOS, true, { dia, vez: 3 }).texto));
});

test('resultado: 6+ de 8 comemora, 3 a 5 pensa, abaixo de 3 consola', () => {
  assert.deepEqual([8, 6, 5, 3, 2, 0].map((a) => faixaDoResultado(a, 8)), ['otimo', 'otimo', 'medio', 'medio', 'baixo', 'baixo']);
  assert.equal(faixaDoResultado(0, 0), 'baixo');
  assert.equal(faixaDoResultado(8, 10), 'otimo');
  const poses = [7, 4, 1].map((a) => falaDoResultado(TEXTOS, a, 8, { dia: '2027-03-01' }).pose);
  assert.deepEqual(poses, ['comemorando', 'pensando', 'consolando']);
});

test('cadastro: o astronauta se apresenta acenando', () => {
  const f = falaDe(TEXTOS, 'cadastro', { dia: '2027-03-01' });
  assert.equal(f.pose, 'acenando');
  assert.equal(f.texto, 'Esse sou eu! Me deixa com a sua cara?');
});

test('com o par ativo, missão pendente, missão feita e resultado ótimo usam as frases da dupla', () => {
  const ctx = { dia: '2027-03-01', hora: 9, nome: 'Ana' };
  const pendente = falaDaInicio(TEXTOS, base, { ...ctx, par: true });
  assert.equal(pendente.pose, 'par');
  assert.ok(TEXTOS.momentos.par_inicio_pendente.frases.includes(pendente.texto));
  const feita = falaDaInicio(TEXTOS, { ...base, sessoesHoje: 1 }, { ...ctx, par: true });
  assert.ok(TEXTOS.momentos.par_inicio_feita.frases.includes(feita.texto));
  // outros momentos e sem par seguem como eram
  assert.equal(falaDaInicio(TEXTOS, { ...base, semLiberacao: true }, { ...ctx, par: true }).pose, 'neutro');
  assert.notEqual(falaDaInicio(TEXTOS, base, ctx).pose, 'par');
  assert.equal(falaDoResultado(TEXTOS, 8, 8, { dia: ctx.dia, par: true }).pose, 'par');
  assert.equal(falaDoResultado(TEXTOS, 4, 8, { dia: ctx.dia, par: true }).pose, 'pensando');
  assert.notEqual(falaDoResultado(TEXTOS, 8, 8, { dia: ctx.dia }).pose, 'par');
});

test('missões de hoje: aponta para o balão; a frase muda depois da 1ª e some com todas feitas', () => {
  const dia = '2027-03-01';
  assert.deepEqual(falaDasMissoes(TEXTOS, { cumpridas: 0, todas: false }, { dia }), { pose: 'apontando', texto: 'Três missões e o baú grande é seu. Vamos à primeira?' });
  assert.match(falaDasMissoes(TEXTOS, { cumpridas: 2, todas: false }, { dia }).texto, /Vamos à próxima/);
  assert.equal(falaDasMissoes(TEXTOS, { cumpridas: 3, todas: true }, { dia }), null);
});
