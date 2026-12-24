import test from 'node:test';
import assert from 'node:assert/strict';
import { planoContinuar } from '../js/motor/continuar.js';

const base = { sessaoEmAndamento: null, semLiberacao: false, podeMissao: true, sessoesHoje: 0, revisaoPendente: 0,
  habilidade: { titulo: 'Raízes' } };

test('continuar: sessão aberta vira "Continuar de onde parou"', () => {
  const p = planoContinuar({ ...base, sessaoEmAndamento: { tipo: 'simulado_codigo', itens: [1, 2], plano: [1, 2, 3, 4] } });
  assert.equal(p.botao.texto, 'Continuar de onde parou');
  assert.equal(p.botao.acao, 'continuar');
  assert.match(p.rotulo, /^Simulado em andamento/);
  assert.match(p.texto, /2 de 4 questões/);
  assert.match(planoContinuar({ ...base, sessaoEmAndamento: { tipo: 'x', itens: [], plano: [1] } }).rotulo, /^Sessão em andamento/);
});

test('continuar: desafio aberto não trava a missão', () => {
  assert.equal(planoContinuar({ ...base, sessaoEmAndamento: { tipo: 'desafio' } }).botao.acao, 'missao');
});

test('continuar: sem liberação abre o mapa; sem questões não tem botão', () => {
  const sem = planoContinuar({ ...base, semLiberacao: true, habilidade: null });
  assert.equal(sem.titulo, 'Aguardando liberação');
  assert.deepEqual(sem.botao, { texto: 'Abrir o mapa', href: '#/mapa' });
  const breve = planoContinuar({ ...base, podeMissao: false });
  assert.equal(breve.titulo, 'Questões em breve');
  assert.equal(breve.botao, null);
});

test('continuar: missão feita vira "Nova prática"; missão do dia traz a habilidade e a revisão', () => {
  assert.equal(planoContinuar({ ...base, sessoesHoje: 2 }).botao.texto, 'Nova prática');
  const dia = planoContinuar({ ...base, revisaoPendente: 5 });
  assert.equal(dia.botao.texto, 'Continuar: Raízes');
  assert.equal(dia.botao.acao, 'missao');
  assert.match(dia.texto, /3 delas são revisão/);
  assert.equal(planoContinuar(base).texto, '8 questões, cerca de 10 minutos.');
  assert.equal(planoContinuar({ ...base, habilidade: null }).botao.texto, 'Começar a missão');
});
