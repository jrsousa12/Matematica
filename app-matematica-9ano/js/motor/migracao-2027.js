// Passagem dos dados de 2026 (10 blocos) para o ano por habilidades: marca em cada resposta e sessão antiga
// a habilidade correspondente, pelo encaixe validado (o mesmo do conversor 1.0 -> 2.0 do painel).
// Funções puras, sem banco. Nada é apagado: bloco_id continua lá enquanto as telas antigas existirem.

const PADRAO_ID = /^b(\d+)_q\d+$/;

// questoes: [{ id, habilidade }] do conteúdo 2027. Devolve a habilidade de cada questão e, para cada bloco
// antigo, a habilidade mais frequente entre as questões dele (usada quando a questão não é achada).
export function mapaHabilidades(questoes) {
  const questao = new Map();
  const contagem = new Map();
  for (const q of questoes) {
    questao.set(q.id, q.habilidade);
    const m = PADRAO_ID.exec(q.id);
    if (!m) continue;
    const bloco = Number(m[1]);
    const porHab = contagem.get(bloco) ?? new Map();
    porHab.set(q.habilidade, (porHab.get(q.habilidade) ?? 0) + 1);
    contagem.set(bloco, porHab);
  }
  const bloco = new Map();
  for (const [b, porHab] of contagem) bloco.set(b, [...porHab].sort((x, y) => y[1] - x[1])[0][0]);
  return { questao, bloco };
}

export function habilidadeDe(questaoId, blocoId, mapa) {
  return mapa.questao.get(questaoId) ?? mapa.bloco.get(blocoId) ?? null;
}

// Devolve só as respostas que ainda não têm habilidade e passaram a ter (para gravar de volta).
export function marcarRespostas(respostas, mapa) {
  return respostas
    .filter((r) => !r.habilidade)
    .map((r) => ({ ...r, habilidade: habilidadeDe(r.questao_id, r.bloco_id, mapa) }))
    .filter((r) => r.habilidade);
}

// Idem para sessões: a lista das habilidades das questões da sessão.
export function marcarSessoes(sessoes, mapa) {
  return sessoes
    .filter((s) => !Array.isArray(s.habilidades))
    .map((s) => ({
      ...s,
      habilidades: [...new Set((s.questoes_ids ?? []).map((id) => habilidadeDe(id, s.bloco_id, mapa)).filter(Boolean))]
    }));
}
