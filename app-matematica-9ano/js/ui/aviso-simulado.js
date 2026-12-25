// Bolinha que brilha na aba Praticar e no cartão Simulado enquanto há simulado a fazer (js/motor/aviso-simulado.js).

import { temSimuladoAFazer } from '../motor/aviso-simulado.js';
import { miniDaSemanaDisponivel } from '../motor/sessao-simulado.js';
import { desafiosAbertos } from '../motor/sessao-desafio.js';
import { obterSessaoAtual, listarSessoes } from '../db/progress-repo.js';
import { hoje } from '../util/datas.js';

export const HTML_BOLINHA = '<span class="bolinha-aviso" role="img" aria-label="simulado a fazer"></span>';

export async function simuladoPendente() {
  const [sessaoAtual, miniLivre, sessoes, desafios] = await Promise.all([
    obterSessaoAtual(), miniDaSemanaDisponivel(), listarSessoes(), desafiosAbertos()]);
  const dia = hoje();
  const missoesHoje = sessoes.filter((s) => s.tipo === 'missao' && String(s.data).slice(0, 10) === dia).length;
  return temSimuladoAFazer({ sessaoAtual, miniLivre, missoesHoje, desafiosAbertos: desafios.length });
}

// Acende ou apaga a bolinha da aba Praticar, na barra de baixo.
export async function marcarAbaDoSimulado() {
  const aba = document.querySelector('.barra-inferior a[data-aba="praticar"]');
  const pendente = await simuladoPendente();
  const bolinha = aba.querySelector('.bolinha-aviso');
  if (pendente && !bolinha) aba.insertAdjacentHTML('beforeend', HTML_BOLINHA);
  else if (!pendente) bolinha?.remove();
}
