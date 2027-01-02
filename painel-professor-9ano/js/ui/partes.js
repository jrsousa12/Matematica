// Partes de uma tela (ex.: Receber, Relatórios, Imprimir): uma fileira de botões e um pedaço da tela por vez.
// itens: { id: 'Nome do botão' }.
export const htmlPartes = (rotulo, itens, atual) => `<div class="segmentos partes nao-imprimir" role="group" aria-label="${rotulo}">${Object.entries(itens)
  .map(([id, nome]) => `<button type="button" data-parte="${id}" aria-pressed="${id === atual}">${nome}</button>`).join('')}</div>`;

// aba: quando informada, a parte escolhida vai para o endereço, e recarregar a página volta a ela.
export function ligarPartes(el, aoTrocar, aba = '') {
  const fileira = el.querySelector('.partes');
  fileira.addEventListener('click', (e) => {
    const botao = e.target.closest('[data-parte]');
    if (!botao || botao.getAttribute('aria-pressed') === 'true') return;
    fileira.querySelectorAll('[data-parte]').forEach((b) => b.setAttribute('aria-pressed', String(b === botao)));
    if (aba) history.replaceState(history.state, '', `#/${aba}?parte=${botao.dataset.parte}`);
    aoTrocar(botao.dataset.parte);
  });
}
