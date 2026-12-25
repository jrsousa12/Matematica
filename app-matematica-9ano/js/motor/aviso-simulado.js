// Bolinha do Simulado (pedido do professor, 25/12/2026): há simulado a fazer agora? Regra pura.
// Acesa: simulado ou desafio em andamento; mini da semana liberado (depois da missão do dia);
// ou desafio digitado que ainda pode ser tentado. Com outra sessão aberta não dá para começar: apagada.

export const SESSOES_DE_SIMULADO = ['mini_simulado', 'simulado_codigo', 'desafio_bimestre'];

export function temSimuladoAFazer({ sessaoAtual, miniLivre, missoesHoje, desafiosAbertos }) {
  if (sessaoAtual) return SESSOES_DE_SIMULADO.includes(sessaoAtual.tipo);
  return Boolean(miniLivre && missoesHoje > 0) || desafiosAbertos > 0;
}
