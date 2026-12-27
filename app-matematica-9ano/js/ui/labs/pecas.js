// Peças comuns dos laboratórios: linha com − e +, escolha entre opções e arrastar com o dedo. Nenhuma redesenha o palco:
// quem usa troca só os números, para o dedo e o foco do teclado continuarem no lugar.

// Uma linha "rótulo − valor +"; o valor entra em [data-valor] e o toque sai por ligarPassos. html: rótulo com desenho
export const htmlPasso = (chave, rotulo, html = rotulo) => `<div class="lab-passo" data-linha="${chave}"><span>${html}</span>
  <button type="button" data-passo="${chave}-" aria-label="Diminuir: ${rotulo}">−</button><b data-valor="${chave}"></b><button type="button" data-passo="${chave}+" aria-label="Aumentar: ${rotulo}">+</button></div>`;

// aoPasso(chave, 1 ou -1)
export function ligarPassos(raiz, aoPasso) {
  raiz.querySelectorAll('[data-passo]').forEach((b) => b.addEventListener('click', () => aoPasso(b.dataset.passo.slice(0, -1), b.dataset.passo.endsWith('+') ? 1 : -1)));
}

// Escreve o valor e desliga o botão que já chegou ao limite
export function porValor(raiz, chave, texto, noMinimo, noMaximo) {
  raiz.querySelector(`[data-valor="${chave}"]`).textContent = texto;
  raiz.querySelector(`[data-passo="${chave}-"]`).disabled = noMinimo;
  raiz.querySelector(`[data-passo="${chave}+"]`).disabled = noMaximo;
}

// Botões lado a lado, um marcado. opcoes: [[valor, rótulo]]
export const htmlEscolha = (nome, titulo, opcoes) => `<div class="lab-escolha" role="group" aria-label="${titulo}" data-escolha="${nome}">${opcoes.map(([v, r]) =>
  `<button type="button" data-opcao="${v}">${r}</button>`).join('')}</div>`;

export function marcarEscolha(raiz, nome, valor) {
  raiz.querySelectorAll(`[data-escolha="${nome}"] [data-opcao]`).forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.opcao === String(valor))));
}

export function ligarEscolha(raiz, nome, aoEscolher) {
  raiz.querySelectorAll(`[data-escolha="${nome}"] [data-opcao]`).forEach((b) => b.addEventListener('click', () => aoEscolher(b.dataset.opcao)));
}

// Arrastar num desenho: aoPonto(x, y, comeco) recebe o ponto nas medidas do viewBox; o dedo pode sair do desenho sem soltar.
// vale(x, y), se houver, diz se o toque começou num lugar que se arrasta
export function arrastar(svg, aoPonto, vale = () => true) {
  let ativo = false;
  const ponto = (e) => {
    const r = svg.getBoundingClientRect(); const v = svg.viewBox.baseVal;
    return [((e.clientX - r.left) / r.width) * v.width, ((e.clientY - r.top) / r.height) * v.height];
  };
  svg.addEventListener('pointerdown', (e) => {
    ativo = vale(...ponto(e));
    if (ativo) { svg.setPointerCapture(e.pointerId); aoPonto(...ponto(e), true); }
  });
  svg.addEventListener('pointermove', (e) => { if (ativo) aoPonto(...ponto(e), false); });
  ['pointerup', 'pointercancel'].forEach((ev) => svg.addEventListener(ev, () => { ativo = false; }));
}
