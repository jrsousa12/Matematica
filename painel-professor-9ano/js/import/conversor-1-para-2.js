// Converte uma exportação 1.0 (app de 10 blocos) para o formato 2.0 (habilidades), sem mudar o original.
// Regras em materiais/schema-2.0.md, seção 9. Função pura: o mapa das questões vem de quem chama.

const PADRAO_ID = /^b(\d+)_q\d+$/;

// questoes: [{ id, habilidade }] do conteudo-2027. Devolve a habilidade de cada questão e, para cada
// bloco antigo, a habilidade mais frequente entre as questões dele (usada quando a questão não é achada).
export function mapaDoConteudo(questoes) {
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

// Regra do planejamento 2027: abaixo de 50% nas últimas 10, reforço; 80% ou mais com 20 respondidas, dominada.
export function situacaoDoDominio(ultimas, total) {
  if (!ultimas.length) return 'pratica';
  const pct = ultimas.filter((u) => u.correta).length / ultimas.length;
  if (pct < 0.5) return 'reforco';
  if (pct >= 0.8 && total >= 20) return 'dominada';
  return 'pratica';
}

export function dominioPorHabilidade(respostas) {
  const porHab = new Map();
  const ordenadas = [...respostas].sort((a, b) => String(a.respondida_em).localeCompare(String(b.respondida_em)));
  for (const r of ordenadas) {
    if (!porHab.has(r.habilidade)) porHab.set(r.habilidade, []);
    porHab.get(r.habilidade).push(r);
  }
  return [...porHab].map(([habilidade, lista]) => {
    const ultimas = lista.slice(-10).map((r) => ({ questao_id: r.questao_id, correta: r.correta }));
    return {
      habilidade, ultimas, total: lista.length, acertos_total: lista.filter((r) => r.correta).length,
      situacao: situacaoDoDominio(ultimas, lista.length), medalha: null, medalha_em: null
    };
  });
}

export function converter1para2(s, mapa) {
  const hab = (questaoId, blocoId) => mapa.questao.get(questaoId) ?? mapa.bloco.get(blocoId) ?? null;
  const tipoSessao = new Map(s.sessoes.map((x) => [x.id, x.tipo]));
  const respostas = s.respostas.map(({ bloco_id: blocoId, ...r }) => ({
    ...r,
    habilidade: hab(r.questao_id, blocoId),
    tipo: 'multipla_escolha',
    origem: tipoSessao.get(r.sessao_id) === 'desafio' ? 'desafio' : 'missao',
    resposta: r.resposta ?? null
  }));
  const sessoes = s.sessoes.map(({ bloco_id: blocoId, ...x }) => ({
    ...x,
    content_version: s.content_version ?? null,
    habilidades: [...new Set((x.questoes_ids ?? []).map((id) => hab(id, blocoId)).filter(Boolean))]
  }));
  const { bloco_atual: blocoAtual, blocos_concluidos: _concluidos, ...progresso } = s.progresso;
  const { dominio_bloco: _dominio, ...resto } = s;
  return {
    ...resto,
    schema_version: '2.0',
    convertido_de: '1.0',
    perfil: { ...s.perfil, criado_em: s.perfil.criado_em ?? null },
    progresso: { ...progresso, habilidade_atual: mapa.bloco.get(blocoAtual) ?? null },
    liberacao: { origem: null, calendario_versao: null, codigos: [], habilidades: [] },
    preferencias: { letra_grande: false, alto_contraste: false, leitura_voz: false, trilha_adaptada: false },
    sessoes,
    respostas,
    resumo_respostas: [],
    dominio_habilidade: dominioPorHabilidade(respostas),
    revisao: []
  };
}
