// Regras do conjunto (equilíbrio por habilidade) e das lições do formato 2027. Desequilíbrio é AVISO (o professor decide).
// conferirConjunto(questoes) -> lista de avisos; conferirLicao(licao, ctx) -> lista de problemas (FALHA).
import { LETRAS, problemasDoTipo } from './regras-questao.mjs';

// Proporção de dificuldade por habilidade (decisão 6 do plano da Fase 1): ~1/3 fáceis, 2/5 médias, 1/4 difíceis.
export const PROPORCAO = { facil: 1 / 3, media: 2 / 5, dificil: 1 / 4 };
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

const palavras = (t) => String(t).replace(/<[^>]+>/g, ' ').trim().split(/\s+/).filter(Boolean).length;
const texto = (v) => typeof v === 'string' && v.trim() !== '';

// Lição: { id, habilidade, titulo, provisoria?, telas: [...], ficha: [3 a 6 textos] }. O arquivo licoes/<habilidade>.json é uma lista:
// a habilidade pode ter várias lições provisórias (as antigas b01...b10), mas só uma definitiva (conferido em conferirLicoes).
// Telas: { tipo: "texto", texto, figura? } | { tipo: "exemplo", titulo, enunciado, passos[] } | { tipo: "guiado", questao, dica }.
// Lição provisória (convertida das 10 atuais) pode ficar sem guiado e sem ficha até a Fase 7.
export function conferirLicao(l, ctx) {
  const p = [];
  if (!ctx.habilidades.has(l.habilidade)) p.push(`habilidade "${l.habilidade}" não está na matriz nem no indice.json`);
  if (l.habilidadeDoArquivo && l.habilidade !== l.habilidadeDoArquivo) p.push(`está no arquivo ${l.arquivo}, mas a habilidade é ${l.habilidade}`);
  if (!texto(l.id)) p.push('sem "id"');
  if (!texto(l.titulo)) p.push('sem "titulo"');
  if (!Array.isArray(l.telas) || !l.telas.length) return [...p, 'sem "telas"'];
  l.telas.forEach((t, i) => {
    const onde = `tela ${i + 1}`;
    if (t.tipo === 'texto') {
      if (!texto(t.texto)) p.push(`${onde}: sem "texto"`);
      else if (palavras(t.texto) > 40) p.push(`${onde}: ${palavras(t.texto)} palavras (máximo 40)`);
      if (t.figura !== undefined && ctx.validarFigura) ctx.validarFigura(t.figura).forEach((e) => p.push(`${onde}: figura: ${e}`));
    } else if (t.tipo === 'exemplo') {
      if (!texto(t.enunciado) || !Array.isArray(t.passos) || !t.passos.length) p.push(`${onde}: exemplo precisa de "enunciado" e "passos"`);
    } else if (t.tipo === 'guiado') {
      if (!t.questao) p.push(`${onde}: guiado sem "questao"`);
      else problemasDoTipo(t.questao).forEach((e) => p.push(`${onde}: ${e}`));
      if (!texto(t.dica)) p.push(`${onde}: guiado sem "dica"`);
    } else p.push(`${onde}: tipo "${t.tipo}" não existe (texto, exemplo ou guiado)`);
  });
  if (!l.provisoria) {
    if (!l.telas.some((t) => t.tipo === 'guiado')) p.push('falta a tela "guiado" (só a lição provisória pode ficar sem)');
    if (!Array.isArray(l.ficha) || l.ficha.length < 3 || l.ficha.length > 6 || !l.ficha.every(texto)) p.push('"ficha" precisa de 3 a 6 itens');
  }
  return p;
}

// Conjunto das lições: IDs únicos e no máximo uma lição definitiva (não provisória) por habilidade.
export function conferirLicoes(licoes) {
  const p = [], ids = new Set(), definitivas = new Set();
  for (const l of licoes) {
    if (l.id && ids.has(l.id)) p.push(`lição ${l.id}: ID repetido`);
    ids.add(l.id);
    if (!l.provisoria) {
      if (definitivas.has(l.habilidade)) p.push(`${l.habilidade}: mais de uma lição definitiva (só as provisórias podem ser várias)`);
      definitivas.add(l.habilidade);
    }
  }
  return p;
}
