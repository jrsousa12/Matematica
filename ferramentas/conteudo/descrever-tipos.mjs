// Texto das fichas de revisão (lote e conteúdo 2027) para os tipos novos da Etapa 6.
// Lacuna e predição aparecem como a múltipla escolha (quem chama usa COMO_MULTIPLA); os outros, por linhasTipoNovo.

export const NOME_TIPO = {
  multipla_escolha: 'múltipla escolha', numerica: 'numérica', verdadeiro_falso: 'verdadeiro ou falso',
  lacuna: 'lacuna', predicao: 'predição', analise_erro: 'análise do erro', ordenar: 'ordenar',
  ligar_pares: 'ligar pares', calculo_guiado: 'cálculo guiado',
};
export const COMO_MULTIPLA = ['multipla_escolha', 'lacuna', 'predicao'];

// Linhas (sem o "- " do começo) com o gabarito de análise do erro, ordenar, ligar pares e cálculo guiado.
export function linhasTipoNovo(q, limpar) {
  if (q.tipo === 'analise_erro') {
    return q.linhas.map((l, i) => {
      const n = i + 1, m = q.explicacao_alternativas?.[n];
      return `Linha ${n}: ${limpar(l)}${n === q.correta ? '  **(o erro está aqui)**' : m ? ` (por que está certa: ${limpar(m)})` : ''}`;
    });
  }
  if (q.tipo === 'ordenar') return [`Ordem certa: ${q.correta.map(limpar).join(' → ')}`];
  if (q.tipo === 'ligar_pares') return q.correta.map(([e, d]) => `Par: ${limpar(e)} ↔ ${limpar(d)}`);
  if (q.tipo === 'calculo_guiado') {
    return q.passos.flatMap((p, i) => [
      `Passo ${i + 1}: ${limpar(p)} → **${q.correta[i]}**${q.formas?.[i] ? ` (forma pedida: ${q.formas[i]})` : ''}`,
      ...(q.erros_previstos?.[i] ?? []).map((e) => `  Erro previsto ${e.resposta}: ${limpar(e.motivo)}`),
    ]);
  }
  return [];
}
