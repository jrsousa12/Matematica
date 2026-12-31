// Regras do conjunto (equilíbrio por habilidade). Desequilíbrio é AVISO (o professor decide).
// conferirConjunto(questoes) -> lista de avisos (as regras das lições ficam em regras-licao.mjs).
import { LETRAS, quantasAlternativas } from './regras-questao.mjs';

// Proporção de dificuldade por habilidade, no banco inteiro, nos lotes e no pedido ao Gemini (diretriz do professor,
// 19/12/2026, meta de 50 questões por habilidade; antes 8/4/3 a cada 15): 50% fáceis, 30% médias e 20% difíceis (25/15/10).
export const PROPORCAO = { facil: 0.5, media: 0.3, dificil: 0.2 };
export const FOLGA = 0.12;          // tolerância em pontos (12 pontos percentuais para mais ou para menos)
export const MINIMO_PROPORCAO = 12; // só confere a proporção com pelo menos 12 questões de prática ativas
const MINIMO_LETRAS = 8, MINIMO_VF = 6;
const NOMES = { facil: 'fáceis', media: 'médias', dificil: 'difíceis' };

export function conferirConjunto(questoes) {
  const avisos = [], grupos = new Map();
  questoes.filter((q) => q.ativa && q.uso === 'pratica').forEach((q) => {
    if (!grupos.has(q.habilidade)) grupos.set(q.habilidade, []);
    grupos.get(q.habilidade).push(q);
  });
  for (const [hab, qs] of grupos) {
    if (qs.length >= MINIMO_PROPORCAO) {
      Object.entries(PROPORCAO).forEach(([d, alvo]) => {
        const n = qs.filter((q) => q.dificuldade === d).length;
        if (Math.abs(n / qs.length - alvo) > FOLGA) avisos.push(`${hab}: ${n} de ${qs.length} questões ${NOMES[d]} (alvo ~${Math.round(alvo * qs.length)})`);
      });
    }
    for (const total of [4, 5]) {      // as de olimpíada (A a E) são equilibradas à parte
      const me = qs.filter((q) => q.tipo === 'multipla_escolha' && quantasAlternativas(q) === total);
      if (me.length < MINIMO_LETRAS) continue;
      const media = me.length / total, tol = Math.max(2, media * 0.3);
      LETRAS.slice(0, total).forEach((l) => {
        const n = me.filter((q) => q.correta === l).length;
        if (Math.abs(n - media) > tol) avisos.push(`${hab}: letra ${l} é a certa em ${n} de ${me.length} questões de múltipla escolha; redistribuir`);
      });
    }
    const vf = qs.filter((q) => q.tipo === 'verdadeiro_falso');
    if (vf.length >= MINIMO_VF) {
      const v = vf.filter((q) => q.correta === true).length;
      if (v / vf.length < 0.3 || v / vf.length > 0.7) avisos.push(`${hab}: ${v} verdadeiras e ${vf.length - v} falsas; equilibrar`);
    }
  }
  return avisos;
}


// As regras das lições ficam em regras-licao.mjs (reexportadas aqui para quem já importava deste arquivo).
export { conferirLicao, conferirLicoes } from './regras-licao.mjs';
