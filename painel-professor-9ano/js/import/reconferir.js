// O painel refaz a correção de cada resposta com o gabarito dele (decisão do professor, 26/12/2026): vale a correção do
// painel. Onde o celular disse "certa" e o gabarito diz "errada", a resposta fica marcada (celular_disse_certa).
// É pista, não prova: o app do aluno pode estar desatualizado. Função pura.
import { avaliarResposta } from '../compartilhado/motor/avaliar.js';
import { situacaoDoDominio } from './conversor-1-para-2.js';

// O registro guarda listas como texto ("a | b | c"; nos pares, "a = b"). true, false ou null (não dá para saber).
export function corrigir(questao, r) {
  if (!questao || questao.tipo !== r.tipo || typeof r.resposta !== 'string') return null;
  const partes = r.resposta.split(' | ');
  if (r.tipo === 'ligar_pares') {
    const certa = questao.correta.map((p) => p.join(' = '));
    return partes.length === certa.length && certa.every((p) => partes.includes(p));
  }
  const a = avaliarResposta(questao, ['ordenar', 'calculo_guiado'].includes(r.tipo) ? partes : r.resposta);
  return a.lida ? a.correta : null;
}

// Devolve o snapshot com "correta" e o domínio acertados. questoes: Map id -> questão.
export function reconferir(s, questoes) {
  const mudou = new Map(); // habilidade -> { diferenca, porQuestao: Map id -> correta }
  const respostas = s.respostas.map((r) => {
    const { celular_disse_certa: _marca, ...limpa } = r; // a marca é só do painel
    const certa = corrigir(questoes.get(r.questao_id), r);
    if (certa === null || certa === r.correta) return limpa;
    const m = mudou.get(r.habilidade) ?? { diferenca: 0, porQuestao: new Map() };
    m.diferenca += certa ? 1 : -1;
    m.porQuestao.set(r.questao_id, certa);
    mudou.set(r.habilidade, m);
    return { ...limpa, correta: certa, ...(certa ? {} : { celular_disse_certa: true }) };
  });
  if (!mudou.size) return { ...s, respostas };
  const dominio = s.dominio_habilidade.map((d) => {
    const m = mudou.get(d.habilidade);
    if (!m) return d;
    const ultimas = d.ultimas.map((u) => ({ ...u, correta: m.porQuestao.get(u.questao_id) ?? u.correta }));
    return { ...d, ultimas, acertos_total: Math.max(0, Math.min(d.total, d.acertos_total + m.diferenca)), situacao: situacaoDoDominio(ultimas, d.total) };
  });
  return { ...s, respostas, dominio_habilidade: dominio };
}
