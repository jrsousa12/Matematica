// Aviso de correção de atividade aberta (F10.4). Fica fora da tela Explicar para a abertura não precisar dela.
import { CORRIGIU } from '../nuvem/correcoes.js';
import { toast } from './comum.js';

// Chegou correção com o app aberto: avisa e mostra, sem tirar o aluno de um texto pela metade.
export function avisarCorrecoes(renderizar) {
  window.addEventListener(CORRIGIU, () => {
    toast('O professor corrigiu a sua atividade.');
    if (/^#\/(explicar|habilidade)\//.test(location.hash) && !document.getElementById('ab-texto')) renderizar();
  });
}
