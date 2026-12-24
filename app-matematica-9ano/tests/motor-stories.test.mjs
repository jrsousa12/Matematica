import test from 'node:test';
import assert from 'node:assert/strict';
import { montarStories, marcarVisto, ORDEM_BASE } from '../js/motor/stories.js';
import { lerStoriesVistos, gravarStoriesVistos } from '../js/db/preferencias.js';
import { numeroDoDia } from '../js/util/datas.js';

const base = { semLiberacao: false, podeMissao: true, sessaoEmAndamento: null, sessoesHoje: 0, desafioDisponivel: false, chefoes: [], diagnosticas: [],
  lembrarExportacao: false, nuncaExportou: false, diasSemExportar: 0, tarefaProfessor: null, resumoSemana: null, prova: null, habilidade: null };
const ids = (r, ctx) => montarStories(r, { dia: '2027-03-01', ...ctx }).map((s) => s.id);
const um = (r, id, ctx) => montarStories(r, { dia: '2027-03-01', ...ctx }).find((s) => s.id === id);

test('sem nada para mostrar, a fileira fica vazia', () => {
  assert.deepEqual(ids(base), []);
  assert.deepEqual(montarStories(base), []);
});

test('instalar é sempre o primeiro, mesmo visto, e sai quando não é pedido', () => {
  const r = { ...base, desafioDisponivel: true, resumoSemana: { dias: 2, questoes: 10, pct: 70 } };
  assert.equal(ids(r, { instalar: true })[0], 'instalar');
  assert.equal(ids(r, { instalar: true, vistos: { instalar: '2027-03-01', desafio: '2027-03-01' } })[0], 'instalar');
  assert.equal(um(r, 'instalar', { instalar: true, vistos: { instalar: '2027-03-01' } }).visto, true);
  assert.ok(!ids(r, { instalar: false }).includes('instalar'));
  assert.deepEqual(um(r, 'instalar', { instalar: true }).cta, { texto: 'Instalar', acao: 'instalar' });
});

test('rodízio: a cada dia um story diferente abre a fila (depois do instalar)', () => {
  const r = { ...base, desafioDisponivel: true, resumoSemana: { dias: 2, questoes: 10, pct: 70 }, tarefaProfessor: { titulo: 'T', habilidades: ['9N1.7'] } };
  const primeiros = ['2027-03-01', '2027-03-02', '2027-03-03', '2027-03-04'].map((dia) => ids(r, { dia, instalar: true })[1]);
  assert.equal(new Set(primeiros.slice(0, 3)).size, 3, `os 3 primeiros dias abrem com stories diferentes (${primeiros})`);
  assert.equal(primeiros[3], primeiros[0], 'com 3 stories o rodízio volta no 4º dia');
  assert.deepEqual(ids(r, { dia: '2027-03-01' }), ids(r, { dia: '2027-03-01' }), 'no mesmo dia a ordem é a mesma');
  assert.ok(numeroDoDia('2027-03-02') - numeroDoDia('2027-03-01') === 1);
});

test('stories vistos hoje vão para o fim; visto de outro dia não conta', () => {
  const r = { ...base, desafioDisponivel: true, resumoSemana: { dias: 1, questoes: 5, pct: 60 }, tarefaProfessor: { titulo: 'T' } };
  const antes = ids(r);
  const visto = { [antes[0]]: '2027-03-01' };
  const depois = ids(r, { vistos: visto });
  assert.equal(depois.at(-1), antes[0]);
  assert.equal(montarStories(r, { dia: '2027-03-01', vistos: visto }).at(-1).visto, true);
  assert.deepEqual(ids(r, { vistos: { [antes[0]]: '2027-02-28' } }), antes);
});

test('exportar: nunca exportou, há N dias; anel de ação e link para exportar', () => {
  const nunca = um({ ...base, lembrarExportacao: true, nuncaExportou: true }, 'exportar');
  assert.equal(nunca.slides[0].titulo, 'Ainda não enviou');
  const dias = um({ ...base, lembrarExportacao: true, diasSemExportar: 9 }, 'exportar');
  assert.equal(dias.slides[0].titulo, 'Faz 9 dias');
  assert.deepEqual([dias.acao, dias.cor, dias.cta.href], [true, 'vermelho', '#/perfil/exportar']);
});

test('tarefa do professor: com e sem habilidade e recado', () => {
  const com = um({ ...base, tarefaProfessor: { titulo: 'Frações', recado: 'Até sexta', habilidades: ['9N1.7'] } }, 'tarefa');
  assert.deepEqual([com.slides[0].titulo, com.slides[0].texto, com.cta.href], ['Frações', 'Até sexta', '#/habilidade/9N1.7']);
  const sem = um({ ...base, tarefaProfessor: { titulo: 'Geral' } }, 'tarefa');
  assert.deepEqual([sem.cta, sem.slides[0].texto], [null, 'Seu professor passou uma tarefa.']);
});

test('chefão e diagnóstica: um story por bimestre, e nenhum com sessão aberta', () => {
  const r = { ...base, chefoes: [1, 2], diagnosticas: [3] };
  assert.deepEqual(ids(r).sort(), ['chefao-1', 'chefao-2', 'diagnostica-3']);
  assert.deepEqual(um(r, 'chefao-2').cta, { texto: 'Enfrentar chefão', acao: 'chefao', bimestre: 2 });
  assert.equal(um(r, 'chefao-2').nome, 'Chefão do 2º bimestre');
  assert.deepEqual(um(r, 'diagnostica-3').cta, { texto: 'Fazer a diagnóstica', acao: 'diagnostica', bimestre: 3 });
  assert.deepEqual(ids({ ...r, sessaoEmAndamento: { tipo: 'missao' } }), []);
});

test('desafio diário: disponível, aberto, já feito, sessão de outro tipo e sem liberação', () => {
  assert.deepEqual(um({ ...base, desafioDisponivel: true }, 'desafio').cta, { texto: 'Aceitar desafio', acao: 'desafio' });
  const aberto = um({ ...base, sessaoEmAndamento: { tipo: 'desafio' } }, 'desafio');
  assert.deepEqual([aberto.cta.acao, aberto.slides[0].titulo], ['continuar', 'Desafio aberto']);
  assert.equal(um(base, 'desafio'), undefined, 'desafio de hoje já feito');
  assert.equal(um({ ...base, desafioDisponivel: true, sessaoEmAndamento: { tipo: 'missao' } }, 'desafio'), undefined);
  assert.equal(um({ ...base, desafioDisponivel: true, semLiberacao: true }, 'desafio'), undefined);
  assert.equal(um({ ...base, desafioDisponivel: true, podeMissao: false }, 'desafio'), undefined);
});

test('mini-simulado: só depois da missão do dia e com o da semana livre', () => {
  const r = { ...base, sessoesHoje: 1 };
  assert.deepEqual(um(r, 'mini', { miniLivre: true }).cta, { texto: 'Fazer o mini-simulado', acao: 'mini' });
  assert.equal(um(r, 'mini', { miniLivre: false }), undefined);
  assert.equal(um({ ...base, sessoesHoje: 0 }, 'mini', { miniLivre: true }), undefined);
  assert.equal(um({ ...r, sessaoEmAndamento: { tipo: 'missao' } }, 'mini', { miniLivre: true }), undefined);
});

test('sua semana: números e plural; sem questões não existe', () => {
  const s1 = um({ ...base, resumoSemana: { dias: 1, questoes: 8, pct: 75 } }, 'semana');
  assert.deepEqual(s1.slides[0].dados, [['1', 'dia de estudo'], ['8', 'questões'], ['75%', 'de acerto']]);
  assert.equal(um({ ...base, resumoSemana: { dias: 3, questoes: 20, pct: 80 } }, 'semana').slides[0].dados[0][1], 'dias de estudo');
  assert.equal(um({ ...base, resumoSemana: { dias: 0, questoes: 0, pct: 0 } }, 'semana'), undefined);
});

test('curiosidade e visual novo vêm do contexto do aparelho', () => {
  assert.equal(um(base, 'curiosidade', { curiosidade: 'Zero é par.' }).slides[0].texto, 'Zero é par.');
  assert.equal(um(base, 'curiosidade', { curiosidade: null }), undefined);
  assert.equal(um(base, 'visual', { novosVisuais: true }).cta.href, '#/visual');
  assert.equal(um(base, 'visual', {}), undefined);
});

test('instalar no iPhone traz o passo a passo e nenhum botão; passagem de visual não tem botão', () => {
  const ios = um(base, 'instalar', { instalar: true, ios: true });
  assert.deepEqual([ios.slides.length, ios.cta], [2, null]);
  assert.match(ios.slides[1].texto, /Adicionar à Tela de Início/);
  const pass = um(base, 'passagem', { passagem: true });
  assert.deepEqual([pass.cta, pass.acao], [null, false]);
  assert.equal(um(base, 'passagem', {}), undefined);
});

test('prova: contagem leva a estudar; véspera leva ao plano', () => {
  const hab = { codigo: '9N1.5' };
  const longe = um({ ...base, prova: { nome: 'a prova do 1º bimestre', faltam: 6 }, habilidade: hab }, 'prova');
  assert.deepEqual([longe.slides[0].titulo, longe.cta.texto, longe.cta.href], ['Faltam 6 dias para a prova do 1º bimestre', 'Estudar agora', '#/habilidade/9N1.5']);
  assert.equal(um({ ...base, prova: { faltam: 6 } }, 'prova').cta.href, '#/mapa');
  assert.deepEqual([um({ ...base, prova: { faltam: 1 } }, 'prova').cta.href, um({ ...base, prova: { faltam: 0 }, habilidade: hab }, 'prova').cta.texto], ['#/vespera', 'Abrir o plano da véspera']);
  assert.equal(um({ ...base, prova: { faltam: 40 } }, 'prova'), undefined);
});

test('todo story tem rótulo, nome, ícone, cor e ao menos um slide; a ordem base cobre todos os tipos', () => {
  const r = { ...base, lembrarExportacao: true, tarefaProfessor: { titulo: 'T' }, chefoes: [1], diagnosticas: [1], desafioDisponivel: true, sessoesHoje: 1,
    resumoSemana: { dias: 1, questoes: 1, pct: 1 }, prova: { faltam: 3 } };
  const lista = montarStories(r, { dia: '2027-03-05', instalar: true, miniLivre: true, curiosidade: 'x', novosVisuais: true, passagem: true });
  assert.equal(lista.length, 12);
  assert.equal(ORDEM_BASE.length, 12);
  for (const s of lista) assert.ok(s.rotulo && s.nome && s.icone && s.cor && s.slides.length >= 1 && s.slides.every((x) => x.titulo), s.id);
});

test('marcarVisto: guarda o de hoje, descarta outros dias e não mexe no original', () => {
  const antes = { velho: '2027-02-28', hoje1: '2027-03-01' };
  const depois = marcarVisto(antes, 'novo', '2027-03-01');
  assert.deepEqual(depois, { hoje1: '2027-03-01', novo: '2027-03-01' });
  assert.deepEqual(antes, { velho: '2027-02-28', hoje1: '2027-03-01' });
  assert.deepEqual(marcarVisto(undefined, 'a', '2027-03-01'), { a: '2027-03-01' });
});

test('vistos guardados no aparelho: só os de hoje, sem localStorage e com texto estragado', () => {
  assert.deepEqual(lerStoriesVistos('2027-03-01'), {}, 'sem localStorage');
  gravarStoriesVistos({ a: '2027-03-01' }); // sem localStorage não quebra
  const mem = {};
  globalThis.localStorage = { getItem: (k) => mem[k] ?? null, setItem: (k, v) => { mem[k] = v; } };
  try {
    gravarStoriesVistos({ a: '2027-03-01', b: '2027-02-27' });
    assert.deepEqual(lerStoriesVistos('2027-03-01'), { a: '2027-03-01' });
    assert.deepEqual(lerStoriesVistos('2027-03-02'), {});
    Object.keys(mem).forEach((k) => { mem[k] = '{estragado'; });
    assert.deepEqual(lerStoriesVistos('2027-03-01'), {});
  } finally { delete globalThis.localStorage; }
});

test('desafio do bimestre (P6d): um por desafio aberto, link para a tentativa, anel só perto da prova', () => {
  const d = { codigo: 'D-2345-6789', bimestre: 1, feitas: 1, tentativa: 2, melhor: 0.7, fim: '2027-04-24', perto: false };
  const s = um(base, 'desafio-bim-D-2345-6789', { desafios: [d] });
  assert.deepEqual([s.rotulo, s.nome, s.icone, s.acao], ['Desafio', 'Desafio do 1º bimestre', 'trofeu', false]);
  assert.match(s.slides[0].texto, /70%/);
  assert.equal(s.slides[1].titulo, 'Vale até 24/04');
  assert.deepEqual(s.cta, { texto: 'Fazer a tentativa 2', href: '#/desafio/D-2345-6789' });
  const novo = um(base, 'desafio-bim-D-2345-6789', { desafios: [{ ...d, feitas: 0, tentativa: 1, fim: null, perto: true }] });
  assert.match(novo.slides[0].texto, /tatu-bola/);
  assert.deepEqual([novo.slides[1].titulo, novo.acao], ['Sem pressa', true]);
  assert.deepEqual(ids({ ...base, sessaoEmAndamento: { tipo: 'missao' } }, { desafios: [d] }), []);
});
