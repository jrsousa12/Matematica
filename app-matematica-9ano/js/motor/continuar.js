// Bloco "Continuar" da Início (P3b): qual texto e qual botão aparecem, conforme o momento do aluno. Regra pura.

const ROTULO_SESSAO = { missao: 'Missão', treino: 'Treino livre', diagnostica: 'Diagnóstica', desafio: 'Desafio',
  mini_simulado: 'Mini-simulado', simulado_codigo: 'Simulado', chefao: 'Chefão', desafio_bimestre: 'Desafio', ferias: 'Missão de férias', revisao: 'Revisão' };

// Tempo aproximado da missão: 8 questões levam uns 10 minutos.
export const minutosDe = (total) => Math.round((total * 10) / 8);

// r = resumoHome(). Devolve { rotulo, titulo?, texto, botao: { texto, acao | href } | null }.
export function planoContinuar(r) {
  const s = r.sessaoEmAndamento;
  if (s && s.tipo !== 'desafio') {
    return { rotulo: `${s.extra ? 'Missão extra' : ROTULO_SESSAO[s.tipo] || 'Sessão'} em andamento`, titulo: 'Continue de onde parou',
      texto: `${s.itens.length} de ${s.plano.length} questões respondidas.`,
      botao: { texto: 'Continuar de onde parou', acao: 'continuar' } };
  }
  if (r.semLiberacao) {
    return { rotulo: 'Missão do dia', titulo: 'Aguardando liberação',
      texto: 'O professor ainda não abriu nenhuma habilidade. Se ele passou um código, digite no Mapa.',
      botao: { texto: 'Abrir o mapa', href: '#/mapa' } };
  }
  if (!r.podeMissao) {
    return { rotulo: 'Missão do dia', titulo: 'Questões em breve',
      texto: 'As habilidades abertas ainda não têm questões. Volte em alguns dias.', botao: null };
  }
  if (r.sessoesHoje > 0) {
    return { rotulo: 'Missão de hoje feita', texto: 'Quer praticar mais? Uma nova prática também vale XP.',
      botao: { texto: 'Nova prática', acao: 'missao' } };
  }
  const total = r.tamanhoMissao ?? 8;
  const nRevisao = Math.min(total < 8 ? 1 : 3, r.revisaoPendente);
  const revisao = nRevisao ? ` ${nRevisao === 1 ? 'Uma delas é' : `${nRevisao} delas são`} revisão.` : '';
  return { rotulo: 'Missão do dia', texto: `${total} questões, cerca de ${minutosDe(total)} minutos.${revisao}`,
    botao: { texto: r.habilidade ? `Continuar: ${r.habilidade.titulo}` : 'Começar a missão', acao: 'missao' } };
}
