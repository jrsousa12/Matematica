// Regras do conjunto (equilíbrio por habilidade). Desequilíbrio é AVISO (o professor decide).
// conferirConjunto(questoes, { proporcao }) -> lista de avisos (proporcao padrão: a do banco; nos lotes, PROPORCAO_PEDIDO) (as regras das lições ficam em regras-licao.mjs).
import { LETRAS } from './regras-questao.mjs';

// Proporção de dificuldade por habilidade (decisão 6 do plano da Fase 1): ~1/3 fáceis, 2/5 médias, 1/4 difíceis.
export const PROPORCAO = { facil: 1 / 3, media: 2 / 5, dificil: 1 / 4 };
// Proporção dos lotes novos (pedido ao Gemini e conferência do lote; decisão do professor, 18/12/2026): 8 fáceis, 4 médias e 3 difíceis a cada 15.
export const PROPORCAO_PEDIDO = { facil: 8 / 15, media: 4 / 15, dificil: 3 / 15 };
export const FOLGA = 0.12;          // tolerância em pontos (12 pontos percentuais para mais ou para menos)
export const MINIMO_PROPORCAO = 12; // só confere a proporção com pelo menos 12 questões de prática ativas
const MINIMO_LETRAS = 8, MINIMO_VF = 6;
const NOMES = { facil: 'fáceis', media: 'médias', dificil: 'difíceis' };

export function conferirConjunto(questoes, { proporcao = PROPORCAO } = {}) {
  const avisos = [], grupos = new Map();
  questoes.filter((q) => q.ativa && q.uso === 'pratica').forEach((q) => {
    if (!grupos.has(q.habilidade)) grupos.set(q.habilidade, []);
    grupos.get(q.habilidade).push(q);
  });
  for (const [hab, qs] of grupos) {
    if (qs.length >= MINIMO_PROPORCAO) {
      Object.entries(proporcao).forEach(([d, alvo]) => {
        const n = qs.filter((q) => q.dificuldade === d).length;
        if (Math.abs(n / qs.length - alvo) > FOLGA) avisos.push(`${hab}: ${n} de ${qs.length} questões ${NOMES[d]} (alvo ~${Math.round(alvo * qs.length)})`);
      });
    }
    const me = qs.filter((q) => q.tipo === 'multipla_escolha');
    if (me.length >= MINIMO_LETRAS) {
      const media = me.length / 4, tol = Math.max(2, media * 0.3);
      LETRAS.forEach((l) => {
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
