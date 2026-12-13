// Bloco do treino relâmpago na tela de resultado (F5.4): acertos, recorde e aviso de recorde novo.

export function blocoRelampago(r) {
  if (!r.relampago) return '';
  const { acertos, recorde, novoRecorde } = r.relampago;
  return `<section class="card card--destaque centro pilha-sm recompensa" data-som="${novoRecorde ? 'nivel' : 'moedas'}"${novoRecorde ? ' data-festa' : ''}>
    <h2>${novoRecorde ? 'Novo recorde!' : 'Seu recorde'}</h2>
    <p><strong>${recorde}</strong> ${recorde === 1 ? 'acerto' : 'acertos'} em 60 segundos</p>
    ${novoRecorde ? '' : `<p class="pequeno suave">Nesta rodada: ${acertos}. Tente de novo para passar.</p>`}</section>`;
}
