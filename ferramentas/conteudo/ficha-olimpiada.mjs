// Uma questão de olimpíada em Markdown, como o professor e o Gemini leem (usada por olimpiadas.mjs e receber-olimpiada.mjs).
import { linhasDaResolucao } from './regras-resolucao.mjs';
import { textoSimples } from './regras-texto.mjs';
import { desenhar, validar } from '../../app-matematica-9ano/js/figuras/figuras.js';

const DIFICULDADE = { facil: 'fácil', media: 'média', dificil: 'difícil' };

// Questão com defeito também entra na ficha: campo que falta fica em branco e figura inválida vira aviso.
const descricao = (figura) => (validar(figura).length ? 'com defeito, não dá para desenhar.' : desenhar(figura).descricao);

export function blocoDaQuestao(q, rotulo) {
  const md = [`### ${q.id} · ${DIFICULDADE[q.dificuldade] ?? q.dificuldade}${rotulo ? ` · ${rotulo}` : ''}`, '', textoSimples(q.enunciado ?? ''), ''];
  if (q.figura) md.push(`Figura: ${descricao(q.figura)}`, '');
  (q.alternativas ?? []).forEach((a, i) => { const l = 'ABCDE'[i]; md.push(`- ${l}) ${textoSimples(a)}${l === q.correta ? ' **(certa)**' : ` (${textoSimples(q.explicacao_alternativas?.[l] ?? '')})`}`); });
  md.push('', `Acertou: ${textoSimples(q.explicacao_acerto ?? '')}`, '', `Errou: ${textoSimples(q.explicacao_erro ?? '')}`, '', ...linhasDaResolucao(q.resolucao).map((l) => `- ${l}`), '');
  return md;
}
