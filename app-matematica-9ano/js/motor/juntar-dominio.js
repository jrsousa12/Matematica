// Domínio de cada habilidade com as respostas dos dois celulares (Firebase N4). Funções puras.
import { ORDEM_MEDALHA, ULTIMAS, dominioVazio, pesoDoTipo, situacaoDe } from './dominio.js';

const SEM_DOMINIO = ['diagnostica', 'chefao', 'desafio_bimestre']; // sessões que não mudam o domínio (motor/sessao.js)

function melhorMedalha(a, b) {
  const [x, y] = [a, b].map((d) => ORDEM_MEDALHA.indexOf(d.medalha ?? null));
  if (x !== y) return x > y ? a : b;
  return (a.medalha_em ?? '') <= (b.medalha_em ?? '') ? a : b;
}

export function juntarDominios(daqui, deLa, respostas, sessoes) {
  const tipos = new Map(sessoes.map((s) => [s.id, s.tipo]));
  const porHabilidade = new Map();
  for (const r of respostas) {
    if (!r.habilidade || SEM_DOMINIO.includes(tipos.get(r.sessao_id) ?? r.origem)) continue;
    if (!porHabilidade.has(r.habilidade)) porHabilidade.set(r.habilidade, []);
    porHabilidade.get(r.habilidade).push(r);
  }
  const [a, b] = [daqui, deLa].map((l) => new Map(l.map((d) => [d.habilidade, d])));
  return [...new Set([...a.keys(), ...b.keys()])].map((h) => {
    const [x, y] = [a.get(h) ?? dominioVazio(h), b.get(h) ?? dominioVazio(h)];
    const lista = (porHabilidade.get(h) ?? []).sort((p, q) => Date.parse(p.respondida_em) - Date.parse(q.respondida_em) || p.id.localeCompare(q.id));
    const total = lista.reduce((t, r) => t + pesoDoTipo(r.tipo), 0);
    const maior = x.total >= y.total ? x : y;
    // Sem as respostas de antes (não acontece no uso normal), vale o registro que viu mais respostas.
    const base = total > maior.total ? { ...maior, total, acertos_total: lista.reduce((t, r) => t + (r.correta ? pesoDoTipo(r.tipo) : 0), 0),
      ultimas: lista.slice(-ULTIMAS).map((r) => ({ questao_id: r.questao_id, correta: Boolean(r.correta), peso: pesoDoTipo(r.tipo) })) } : { ...maior };
    const { medalha, medalha_em } = melhorMedalha(x, y);
    const junto = { ...base, medalha: medalha ?? null, medalha_em: medalha_em ?? null, inicio: x.inicio ?? y.inicio ?? null,
      ultima_atualizacao: [x.ultima_atualizacao, y.ultima_atualizacao].filter(Boolean).sort().at(-1) ?? null };
    return { ...junto, situacao: situacaoDe(junto) };
  });
}
