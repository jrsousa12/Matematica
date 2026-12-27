// O painel refaz a correção de cada resposta com o gabarito dele (decisão do professor, 26/12/2026): vale a correção do
// painel. Onde o celular disse "certa" e o gabarito diz "errada", a resposta fica marcada (celular_disse_certa).
// É pista, não prova: o app do aluno pode estar desatualizado. Função pura.
import { avaliarResposta } from '../compartilhado/motor/avaliar.js';
import { MIN_SITUACAO, pesoDoTipo, situacaoDe } from '../compartilhado/motor/dominio.js';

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

// Estas não entram no domínio no app (js/motor/sessao.js do app).
const FORA_DO_DOMINIO = ['diagnostica', 'chefao', 'desafio_bimestre'];

// Refaz o domínio com a mesma regra do app. contam: [{ r: resposta como veio, certa }] da habilidade.
function refazerDominio(d, contam) {
  const livres = [...contam].reverse().sort((a, b) => String(b.r.respondida_em).localeCompare(String(a.r.respondida_em)));
  // Da mais nova para a mais antiga, cada entrada das últimas casa com uma resposta só: a questão pode ter sido feita 2 vezes
  const ultimas = [...d.ultimas].reverse().map((u) => {
    const i = livres.findIndex(({ r }) => r.questao_id === u.questao_id && r.correta === u.correta);
    return i < 0 ? u : { ...u, correta: livres.splice(i, 1)[0].certa };
  }).reverse();
  const diferenca = contam.reduce((t, { r, certa }) => t + (Number(certa) - Number(r.correta)) * pesoDoTipo(r.tipo), 0);
  // Com menos de 5 respostas a situação vem da diagnóstica, e as respostas não a mudam
  const situacao = ultimas.length < MIN_SITUACAO ? d.situacao : situacaoDe({ total: d.total, ultimas: ultimas.map((u) => ({ ...u, peso: u.peso === 0.5 ? 0.5 : 1 })) });
  return { ...d, ultimas, acertos_total: Math.max(0, Math.min(d.total, d.acertos_total + diferenca)), situacao };
}

// Devolve o snapshot com "correta" e o domínio acertados. questoes: Map id -> questão.
export function reconferir(s, questoes) {
  const tipoSessao = new Map((s.sessoes ?? []).map((x) => [x.id, x.tipo]));
  const contam = new Map(); // habilidade -> respostas que entram no domínio
  const mudou = new Set();
  const respostas = s.respostas.map((r) => {
    const { celular_disse_certa: _marca, ...limpa } = r; // a marca é só do painel
    const certa = corrigir(questoes.get(r.questao_id), r) ?? r.correta;
    if (!FORA_DO_DOMINIO.includes(r.origem) && !FORA_DO_DOMINIO.includes(tipoSessao.get(r.sessao_id))) {
      contam.set(r.habilidade, [...(contam.get(r.habilidade) ?? []), { r, certa }]);
      if (certa !== r.correta) mudou.add(r.habilidade);
    }
    return certa === r.correta ? limpa : { ...limpa, correta: certa, ...(certa ? {} : { celular_disse_certa: true }) };
  });
  if (!mudou.size) return { ...s, respostas };
  return { ...s, respostas, dominio_habilidade: s.dominio_habilidade.map((d) => (mudou.has(d.habilidade) ? refazerDominio(d, contam.get(d.habilidade)) : d)) };
}
