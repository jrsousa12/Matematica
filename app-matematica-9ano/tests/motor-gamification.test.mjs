import test from 'node:test';
import assert from 'node:assert/strict';
import {
  bonusStreak, nivelPorXp, progressoNivel, xpPorResposta, moedasPorResposta,
  aplicarGanhos, atualizarSequencia, avaliarBadges, registrosBadges, BADGES,
  GRUPOS_BADGES, questoesJaErradas, viradasDaSessao
} from '../js/motor/gamification.js';

test('bônus de streak: 5 por dia, teto 50', () => {
  assert.equal(bonusStreak(1), 5);
  assert.equal(bonusStreak(10), 50);
  assert.equal(bonusStreak(30), 50);
});

test('níveis nas fronteiras da curva', () => {
  assert.equal(nivelPorXp(0), 1);
  assert.equal(nivelPorXp(149), 1);
  assert.equal(nivelPorXp(150), 2);
  assert.equal(nivelPorXp(18699), 14);
  assert.equal(nivelPorXp(18700), 15);
  assert.equal(nivelPorXp(99999), 15);
});

test('progressoNivel: barra de XP', () => {
  assert.deepEqual(progressoNivel(275), { nivel: 2, inicio: 150, fim: 400, percentual: 50, faltam: 125 });
  assert.equal(progressoNivel(20000).percentual, 100);
});

test('XP e moedas por resposta', () => {
  assert.equal(xpPorResposta(true), 10);
  assert.equal(xpPorResposta(false), 2);
  assert.equal(moedasPorResposta(true), 5);
  assert.equal(moedasPorResposta(false), 0);
});

test('aplicarGanhos soma e recalcula o nível sem mutar a entrada', () => {
  const p = { xp_total: 145, moedas: 10, nivel: 1 };
  const r = aplicarGanhos(p, 10, 5);
  assert.equal(r.xp_total, 155);
  assert.equal(r.moedas, 15);
  assert.equal(r.nivel, 2);
  assert.equal(p.xp_total, 145);
});

test('sequência de acertos zera no erro', () => {
  let p = { sequencia_acertos: 3 };
  p = atualizarSequencia(p, true);
  assert.equal(p.sequencia_acertos, 4);
  p = atualizarSequencia(p, false);
  assert.equal(p.sequencia_acertos, 0);
});

test('existem exatamente 15 badges', () => {
  assert.equal(BADGES.length, 15);
});

test('badges de streak e primeiro passo', () => {
  const novas = avaliarBadges({ progresso: { streak_atual: 7 }, missaoConcluida: true }, []);
  assert.deepEqual(novas.sort(), ['primeiro_passo', 'streak_3', 'streak_7']);
});

test('badge já conquistada não repete', () => {
  const novas = avaliarBadges({ progresso: { streak_atual: 3 }, missaoConcluida: true }, ['primeiro_passo', 'streak_3']);
  assert.deepEqual(novas, []);
});

test('badges de medalhas e de habilidades dominadas', () => {
  const dom = (...medalhas) => medalhas.map((medalha, i) => ({ habilidade: `h${i}`, medalha }));
  assert.deepEqual(avaliarBadges({ progresso: {}, dominio: dom(null) }, []), []);
  assert.deepEqual(avaliarBadges({ progresso: {}, dominio: dom('bronze') }, []), ['medalha_bronze']);
  assert.deepEqual(avaliarBadges({ progresso: {}, dominio: dom('prata') }, []).sort(), ['medalha_bronze', 'medalha_prata']);
  assert.ok(avaliarBadges({ progresso: {}, dominio: dom('ouro') }, []).includes('medalha_ouro'));
  assert.ok(!avaliarBadges({ progresso: {}, dominio: dom('prata', 'prata', 'bronze') }, []).includes('dominadas_3'));
  assert.ok(avaliarBadges({ progresso: {}, dominio: dom('prata', 'ouro', 'prata') }, []).includes('dominadas_3'));
  assert.ok(avaliarBadges({ progresso: {}, dominio: dom('prata', 'prata', 'prata', 'prata', 'ouro') }, []).includes('dominadas_5'));
});

test('prática perfeita: 100% com pelo menos 3 questões', () => {
  const ctx = (a, t) => ({ progresso: {}, missaoConcluida: true, acertosSessao: a, totalSessao: t });
  assert.ok(avaliarBadges(ctx(5, 5), []).includes('pratica_perfeita'));
  assert.ok(!avaliarBadges(ctx(4, 5), []).includes('pratica_perfeita'));
  assert.ok(!avaliarBadges(ctx(2, 2), []).includes('pratica_perfeita'));
});

test('sequencia_10 dispara com 10 acertos seguidos', () => {
  assert.ok(!avaliarBadges({ progresso: { sequencia_acertos: 9 } }, []).includes('sequencia_10'));
  assert.ok(avaliarBadges({ progresso: { sequencia_acertos: 10 } }, []).includes('sequencia_10'));
});

test('registrosBadges monta os registros', () => {
  assert.deepEqual(registrosBadges(['streak_3'], 'X'), [{ id: 'streak_3', conquistada: true, conquistada_em: 'X' }]);
});

test('P5e: sequência de 60 dias', () => {
  assert.ok(!avaliarBadges({ progresso: { streak_atual: 59 } }, []).includes('streak_60'));
  assert.ok(avaliarBadges({ progresso: { streak_atual: 60 } }, []).includes('streak_60'));
});

test('P5e: "Virou o jogo" exige uma virada na sessão', () => {
  const ctx = (v) => ({ progresso: {}, superacao: { viradas: v, cadernoVazio: false, errosJaFeitos: 0 } });
  assert.ok(!avaliarBadges(ctx(0), []).includes('virou_o_jogo'));
  assert.ok(avaliarBadges(ctx(1), []).includes('virou_o_jogo'));
  assert.ok(!avaliarBadges({ progresso: {} }, []).includes('virou_o_jogo'));
});

test('P5e: "Caderno limpo" só com caderno vazio e 3 erros já feitos', () => {
  const ctx = (vazio, n) => ({ progresso: {}, superacao: { viradas: 0, cadernoVazio: vazio, errosJaFeitos: n } });
  assert.ok(avaliarBadges(ctx(true, 3), []).includes('caderno_limpo'));
  assert.ok(!avaliarBadges(ctx(true, 2), []).includes('caderno_limpo'));
  assert.ok(!avaliarBadges(ctx(false, 5), []).includes('caderno_limpo'));
  assert.ok(!avaliarBadges(ctx(true, 5), ['caderno_limpo']).includes('caderno_limpo'));
});

test('P5e: questoesJaErradas conta questões distintas e ignora diagnóstica e chefão', () => {
  const r = (q, correta, origem = 'nova') => ({ questao_id: q, correta, origem });
  assert.equal(questoesJaErradas([r('a', false), r('a', false), r('b', false), r('c', true),
    r('d', false, 'diagnostica'), r('e', false, 'chefao')]), 2);
});

test('P5e: viradasDaSessao conta acertos em questões com 2 erros antes da sessão', () => {
  const r = (q, correta, sessao_id) => ({ questao_id: q, correta, sessao_id });
  const base = [r('a', false, 's0'), r('a', false, 's1'), r('b', false, 's0')];
  assert.equal(viradasDaSessao([...base, r('a', true, 's2'), r('b', true, 's2')], 's2'), 1);
  assert.equal(viradasDaSessao([...base, r('a', false, 's2')], 's2'), 0);
  // o erro da própria sessão não conta como "antes"
  assert.equal(viradasDaSessao([r('a', false, 's0'), r('a', false, 's2'), r('a', true, 's2')], 's2'), 0);
});

test('P5e: os grupos do Perfil cobrem todos os badges, sem repetir', () => {
  const ids = GRUPOS_BADGES.flatMap((g) => g.ids);
  assert.deepEqual([...ids].sort(), BADGES.map((b) => b.id).sort());
});
