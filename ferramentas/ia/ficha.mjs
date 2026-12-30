// Ficha de revisão de um lote (Markdown legível no celular). fichaDoLote(dados) -> string.
import { linhasImagem, resumoImagens, linhaResumo } from '../imagens/ficha-imagens.mjs';
import { NOME_TIPO as nomeTipo, COMO_MULTIPLA, linhasTipoNovo } from '../conteudo/descrever-tipos.mjs';

function bloco(q, avisos, limpar, codigo, imagens) {
  const l = [`### ${q.id}${codigo ? ` (código ${codigo})` : ''} · ${nomeTipo[q.tipo]} · ${q.dificuldade}${q.contextualizada ? ' · contextualizada' : ''}`, '', limpar(q.enunciado), ''];
  if (q.imagem) l.push(...linhasImagem(q, imagens.info[q.id], imagens.conferencia[q.id], imagens.caminho), '');
  if (COMO_MULTIPLA.includes(q.tipo)) {
    q.alternativas.forEach((a, i) => {
      const letra = 'ABCDE'[i];
      l.push(`- ${letra}${letra === q.correta ? ' (certa)' : ''}: ${limpar(a)}${letra === q.correta ? '' : `  \n  _erro:_ ${limpar(q.explicacao_alternativas[letra])}`}`);
    });
  } else if (q.tipo === 'numerica') {
    l.push(`- Resposta: ${q.resposta}${q.forma ? ` (${q.forma})` : ''}`);
    (q.erros_previstos ?? []).forEach((e) => l.push(`- Erro previsto ${e.resposta}: ${limpar(e.motivo)}`));
  } else if (q.tipo === 'verdadeiro_falso') l.push(`- Gabarito: ${q.correta ? 'verdadeiro' : 'falso'}`);
  else linhasTipoNovo(q, limpar).forEach((x) => l.push(`- ${x}`));
  l.push('', `_Acerto:_ ${limpar(q.explicacao_acerto)}`, `_Erro:_ ${limpar(q.explicacao_erro)}`);
  (avisos ?? []).forEach((a) => l.push(`> AVISO: ${a}`));
  return l.join('\n');
}

export function fichaDoLote({ lote, habilidade, data, origem = 'Gerado por IA (Gemini)', total, avisosExtracao, aceitas, recusadas, avisos, avisosLote, limpar, codigos = {}, imagens = { info: {}, conferencia: {}, caminho: '' } }) {
  const cont = (campo) => Object.entries(aceitas.reduce((o, q) => ({ ...o, [q[campo]]: (o[q[campo]] ?? 0) + 1 }), {})).map(([k, v]) => `${k} ${v}`).join(', ') || 'nenhuma';
  const letras = Object.entries(aceitas.filter((q) => q.tipo === 'multipla_escolha').reduce((o, q) => ({ ...o, [q.correta]: (o[q.correta] ?? 0) + 1 }), {})).sort().map(([k, v]) => `${k} ${v}`).join(', ') || 'nenhuma';
  const l = [
    `# Lote ${lote}: revisão (${habilidade}, ${data})`, '',
    `${origem}. **${aceitas.length} aceitas e ${recusadas.length} recusadas** de ${total}. Nada disto está no app: só entra depois que você aprovar.`,
    'Responda, por exemplo: "aprovado" ou "aprovado menos 9N1.11_q055 e q060".', '',
    ...(aceitas.some((q) => q.imagem) ? [linhaResumo(resumoImagens(aceitas, imagens.conferencia))] : []), `- Tipos: ${cont('tipo')}`, `- Dificuldades: ${cont('dificuldade')}`, `- Letra certa (múltipla escolha): ${letras}`, ''];
  [...(avisosExtracao ?? []), ...avisosLote].forEach((a) => l.push(`> AVISO: ${a}`));
  if (recusadas.length) {
    l.push('', '## Recusadas pelos conferidores (não estão no rascunho)', '');
    recusadas.forEach((r) => l.push(`- #${r.pos}${r.codigo ? ` (código ${r.codigo})` : ''} (${r.q.tipo ?? '?'}): ${r.problemas.join('; ')}`));
  }
  l.push('', '## Questões aceitas', '');
  aceitas.forEach((q) => { l.push(bloco(q, avisos[q.id], limpar, codigos[q.id], imagens), ''); });
  return l.join('\n');
}
