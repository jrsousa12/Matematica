// Lição em telas (V6.5b): regras puras, sem tela nem banco.
// Tipos de tela: ideia (o antigo "texto"), exemplo, atencao, guiado e, no fim, o resumo montado da ficha.

// O número que muda vai entre [[ ]] no conteúdo; na tela ganha a cor do bimestre.
export const destacar = (texto) => String(texto ?? '').replace(/\[\[(.+?)\]\]/g, '<mark class="destaque">$1</mark>');

// Lista das telas: "texto" vira "ideia"; se a lição não tem exercício guiado, entra uma questão fácil
// do banco logo depois do primeiro exemplo; a última tela é o fim (resumo).
export function montarTelas(licao, guiadaDoBanco) {
  const telas = (licao.telas || []).map((t) => (t.tipo === 'texto' ? { ...t, tipo: 'ideia' } : { ...t }));
  const temGuiado = telas.some((t) => t.tipo === 'guiado');
  const i = telas.findIndex((t) => t.tipo === 'exemplo');
  if (!temGuiado && guiadaDoBanco && i >= 0) telas.splice(i + 1, 0, { tipo: 'guiado', questao: guiadaDoBanco });
  telas.push({ tipo: 'fim' });
  return telas;
}

// Passo final do exemplo ("Resposta: ...") ganha destaque próprio.
export const ehResposta = (passo) => /^Resposta:/i.test(passo);
