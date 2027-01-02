// Cartão que abre e fecha: a linha de tocar traz o título e um resumo do que há dentro. Os textos já chegam prontos (escapados).
export const htmlDobra = (id, titulo, resumo, corpo) => `<details class="cartao dobra" id="${id}"><summary><h2>${titulo}</h2><small>${resumo}</small></summary>
  <div class="dobra__corpo">${corpo}</div></details>`;

export function criarDobra(...dados) {
  const molde = document.createElement('template');
  molde.innerHTML = htmlDobra(...dados);
  return molde.content.firstElementChild;
}

export const resumir = (el, id, texto) => { el.querySelector(`#${id} > summary small`).textContent = texto; };
