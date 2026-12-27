// Janela de tela cheia com o céu à noite, para ver uma peça grande (troféu e brasão). Fecha no botão, no Esc e ao trocar
// de tela; o foco volta para quem abriu. Estilo em css/trofeu.css.

export function abrirNoite(rotulo, html, aoFechar = () => {}) {
  const origem = document.activeElement;
  const el = document.createElement('div');
  el.className = 'janela-noite';
  el.setAttribute('role', 'dialog');
  el.setAttribute('aria-modal', 'true');
  el.setAttribute('aria-label', rotulo);
  el.innerHTML = `${html}<button type="button" class="botao" data-f>Fechar</button>`;
  const fechar = () => {
    document.removeEventListener('keydown', tecla);
    removeEventListener('hashchange', fechar);
    el.remove();
    aoFechar();
    origem?.focus({ preventScroll: true });
  };
  const tecla = (e) => { if (e.key === 'Escape') fechar(); };
  document.addEventListener('keydown', tecla);
  addEventListener('hashchange', fechar);
  document.body.appendChild(el);
  const botao = el.querySelector('[data-f]');
  botao.addEventListener('click', fechar);
  botao.focus({ preventScroll: true });
  return el;
}
