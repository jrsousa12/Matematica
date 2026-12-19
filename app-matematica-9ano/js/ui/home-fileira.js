// Início (P3c): avisos fixos e a fileira "Para hoje". Recebem os cartões já montados (texto vazio = não existe).

const so = (lista) => lista.filter(Boolean);

// Avisos que pedem ação: ficam parados acima da fileira, para não passarem despercebidos.
export function htmlAvisos(cartoes) {
  const l = so(cartoes);
  return l.length ? `<div class="pilha avisos-home" aria-label="Avisos">${l.join('')}</div>` : '';
}

// No celular os cartões andam para o lado (com encaixe); no tablet e no computador viram grade.
// A fileira recebe o foco, então as setas do teclado também a rolam.
export function htmlFileira(cartoes) {
  const l = so(cartoes);
  if (!l.length) return '';
  return `<section class="para-hoje pilha-sm" aria-label="Para hoje">
    <h2 class="rotulo">Para hoje</h2>
    <div class="fileira" tabindex="0" role="region" aria-label="Cartões de hoje, role para o lado">${
  l.map((c) => `<div class="fileira__item">${c}</div>`).join('')}</div>
    ${l.length > 1 ? `<p class="fileira__dica pequeno suave" aria-hidden="true">${l.length} cartões, deslize para o lado</p>` : ''}
  </section>`;
}
