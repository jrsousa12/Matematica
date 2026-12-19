import test from 'node:test';
import assert from 'node:assert/strict';
import { periodo, saudacao, fraseDoMomento } from '../js/motor/saudacao.js';

test('período do dia pela hora', () => {
  assert.equal(periodo(3), 'Boa noite');
  assert.equal(periodo(5), 'Bom dia');
  assert.equal(periodo(11), 'Bom dia');
  assert.equal(periodo(12), 'Boa tarde');
  assert.equal(periodo(17), 'Boa tarde');
  assert.equal(periodo(18), 'Boa noite');
  assert.equal(saudacao('Ana', 8), 'Bom dia, Ana!');
});

const base = { sessaoEmAndamento: null, semLiberacao: false, podeMissao: true, sessoesHoje: 0, streak: 'nenhum',
  habilidade: { titulo: 'Raízes' }, progresso: { streak_atual: 4 } };

test('frase do momento', () => {
  assert.match(fraseDoMomento({ ...base, sessaoEmAndamento: { tipo: 'missao' } }), /sessão aberta/);
  assert.match(fraseDoMomento({ ...base, sessaoEmAndamento: { tipo: 'desafio' } }), /Bora\?/);
  assert.match(fraseDoMomento({ ...base, semLiberacao: true }), /professor/);
  assert.match(fraseDoMomento({ ...base, podeMissao: false }), /em breve/);
  assert.match(fraseDoMomento({ ...base, sessoesHoje: 1 }), /feita/);
  assert.match(fraseDoMomento({ ...base, streak: 'pendente_hoje' }), /sequência de 4 dias/);
  assert.match(fraseDoMomento(base), /Bora\?/);
  assert.match(fraseDoMomento({ ...base, habilidade: null }), /pronta/);
  assert.match(fraseDoMomento({ ...base, habilidade: null, streak: 'pendente_hoje' }), /missão de hoje\.$/);
});

test('topo da Início: saudação com o nome protegido e o mascote', async () => {
  const { htmlMascoteSaudacao } = await import('../js/ui/home-topo.js');
  const html = htmlMascoteSaudacao({ ...base, nome: '<b>Ana</b>' }, 9);
  assert.match(html, /Bom dia, &lt;b&gt;Ana&lt;\/b&gt;!/);
  assert.match(html, /tatu-feliz\.svg/);
});
