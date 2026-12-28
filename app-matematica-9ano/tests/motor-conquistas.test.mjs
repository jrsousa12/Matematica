// Conquistas: quanto falta para cada uma, qual está mais perto e os 36 desenhos.
import test from 'node:test';
import assert from 'node:assert/strict';
import { progressoDaConquista, resumoConquistas } from '../js/motor/conquistas.js';
import { BADGES, GRUPOS_BADGES, registrosBadges } from '../js/motor/gamification.js';
import { desenhoConquista, temDesenho } from '../js/ui/conquistas-desenho.js';

// O desenho pergunta se as animações estão ligadas (festa.js)
globalThis.document = { documentElement: { dataset: {} } };
globalThis.matchMedia = () => ({ matches: false });

const ganhas = (...ids) => registrosBadges(ids, '2027-02-26');

test('progresso: dias, habilidades e acertos têm número; as outras não', () => {
  const c = { streak: 9, dominadas: 2, sequencia: 6 };
  assert.deepEqual(progressoDaConquista('streak_14', c), { tem: 9, meta: 14, unidade: 'dias', percentual: 64 });
  assert.deepEqual(progressoDaConquista('dominadas_3', c), { tem: 2, meta: 3, unidade: 'habilidades', percentual: 67 });
  assert.deepEqual(progressoDaConquista('sequencia_10', c), { tem: 6, meta: 10, unidade: 'acertos', percentual: 60 });
  assert.equal(progressoDaConquista('virou_o_jogo', c), null);
  assert.equal(progressoDaConquista('simulado_1', { simulados: 0 }), null, 'meta 1 não mostra barra');
  assert.deepEqual(progressoDaConquista('questoes_1000', { questoes: 250 }), { tem: 250, meta: 1000, unidade: 'questões', percentual: 25 });
  assert.equal(progressoDaConquista('streak_3', c).percentual, 100, 'nunca passa da meta');
  assert.equal(progressoDaConquista('streak_3').tem, 0, 'sem contagens é zero');
});

test('resumo: grupos completos, contagem e a mais perto', () => {
  const r = resumoConquistas(ganhas('streak_3', 'streak_7', 'primeiro_passo'), { streak: 9, dominadas: 2, sequencia: 6 });
  assert.equal(r.grupos.flatMap((g) => g.itens).length, BADGES.length);
  assert.deepEqual([r.ganhas, r.total, r.grupos[0].ganhas], [3, 36, 2]);
  assert.equal(r.perto.id, 'dominadas_3', '2 de 3 está mais perto que 9 de 14');
  assert.equal(r.grupos[0].itens[0].progresso, null, 'ganha não mostra barra');
  assert.equal(r.grupos[0].itens[0].data, '2027-02-26');
});

test('resumo: aluno novo começa pela sequência de 3; quem tem todas não tem "mais perto"', () => {
  assert.equal(resumoConquistas([], {}).perto.id, 'streak_3');
  const todas = resumoConquistas(ganhas(...BADGES.map((b) => b.id)), { streak: 61 });
  assert.deepEqual([todas.ganhas, todas.perto], [36, null]);
});

test('toda conquista está num grupo, diz como ganhar e tem um desenho só seu', () => {
  assert.deepEqual(GRUPOS_BADGES.flatMap((g) => g.ids).sort(), BADGES.map((b) => b.id).sort());
  const desenhos = new Set();
  for (const b of BADGES) {
    assert.ok(b.como && b.descricao && temDesenho(b.id), b.id);
    const svg = desenhoConquista(b.id);
    assert.doesNotMatch(svg, /undefined|NaN|\$\{|--falta/);
    assert.match(desenhoConquista(b.id, false), /conquista__medalha--falta/);
    desenhos.add(svg.replace(/cq\d+-/g, ''));
  }
  assert.equal(desenhos.size, 36);
  assert.equal(temDesenho('nao_existe'), false);
});

test('medalhas: ids próprios a cada uso, letra do app e parada quando falta ou sem animações', () => {
  const ids = (svg) => [...svg.matchAll(/ id="([^"]+)"/g)].map((m) => m[1]);
  const [a, b] = [desenhoConquista('dominadas_59'), desenhoConquista('dominadas_59')];
  assert.equal(new Set([...ids(a), ...ids(b)]).size, ids(a).length * 2, 'duas iguais na tela não dividem gradiente');
  for (const m of a.matchAll(/url\(#([^)]+)\)/g)) assert.ok(ids(a).includes(m[1]), m[1]);
  assert.match(a, /<animateMotion/);
  assert.doesNotMatch(BADGES.map((c) => desenhoConquista(c.id)).join(''), /§|font-family|<filter|<script|https?:/);
  for (const parada of [() => desenhoConquista('dominadas_59', false), () => {
    document.documentElement.dataset.animacoes = 'off';
    try { return desenhoConquista('dominadas_59'); } finally { delete document.documentElement.dataset.animacoes; }
  }]) {
    const svg = parada();
    assert.match(svg, /conquista__medalha--parada/);
    assert.doesNotMatch(svg, /<animate|data-parado/);
    assert.equal(svg.match(/<g transform="translate\(-?[\d.]+ -?[\d.]+\)"><g opacity="[\d.]+"><g><circle/g).length, 10, 'as 5 bolinhas ficam no lugar, atrás e na frente');
  }
});
