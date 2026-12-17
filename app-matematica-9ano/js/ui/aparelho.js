// Coisas do aparelho (Etapa 1 das funcionalidades): F1.1 "Instalar o app" e F1.3 tela cheia.
// Instalar: no Android/computador usa o pedido do navegador (beforeinstallprompt); no iPhone/iPad mostra o passo a passo.
// Some quando o app já está instalado. Na tela inicial, "Agora não" esconde o cartão por 7 dias; nas Configurações fica sempre.

const CHAVE_DISPENSA = chave('mat9_instalar_dispensa');
const DIAS_SEM_INSISTIR = 7;
let pedido = null; // evento guardado do navegador

export const jaInstalado = () => matchMedia('(display-mode: standalone)').matches || navigator.standalone === true;
const noIphone = () => /iphone|ipad|ipod/i.test(navigator.userAgent)
  || (navigator.platform === 'MacIntel' && navigator.maxTouchPoints > 1);

// Chamada no boot (js/app.js): guarda o pedido e tira os cartões quando o app é instalado.
import { chave } from '../util/ambiente.js';
export function captarPedidoDeInstalacao() {
  addEventListener('beforeinstallprompt', (ev) => {
    ev.preventDefault();
    pedido = ev;
    document.querySelectorAll('[data-instalar-botao]').forEach((b) => { b.hidden = false; });
    document.querySelectorAll('[data-instalar-ajuda]').forEach((p) => { p.hidden = true; });
  });
  document.addEventListener('fullscreenchange', () => {
    document.querySelectorAll('[data-tela-cheia]').forEach((b) => { b.textContent = textoTelaCheia(); });
  });
  addEventListener('appinstalled', () => {
    pedido = null;
    document.querySelectorAll('[data-instalar]').forEach((c) => c.remove());
  });
}

function dispensado() {
  try {
    return Date.now() - Number(localStorage.getItem(CHAVE_DISPENSA) || 0) < DIAS_SEM_INSISTIR * 86400000;
  } catch (e) {
    return false;
  }
}

function corpoInstalar() {
  if (noIphone()) {
    return `<p class="pequeno">No iPhone ou iPad, abra no Safari, toque em <strong>Compartilhar</strong>
      (o quadrado com a seta para cima) e depois em <strong>Adicionar à Tela de Início</strong>.</p>`;
  }
  return `<p class="pequeno">Fica com ícone na tela do celular, abre mais rápido e funciona sem internet.</p>
    <p class="pequeno suave" data-instalar-ajuda ${pedido ? 'hidden' : ''}>Se o botão não aparecer, use o menu do
      navegador e escolha <strong>Instalar app</strong> ou <strong>Adicionar à tela inicial</strong>.</p>
    <button type="button" class="botao botao--secundario botao--compacto" data-instalar-botao
      ${pedido ? '' : 'hidden'}>Instalar o app</button>`;
}

// Cartão da tela inicial: só se não estiver instalado e o aluno não tiver tocado em "Agora não" nos últimos 7 dias.
export function cartaoInstalarHome() {
  if (jaInstalado() || dispensado()) return '';
  return `<section class="card pilha-sm" data-instalar aria-label="Instalar o app">
    <strong>Instale o app no celular</strong>
    ${corpoInstalar()}
    <button type="button" class="botao botao--fantasma botao--compacto" data-instalar-dispensa>Agora não</button>
  </section>`;
}

// Cartões das Configurações: instalar (se ainda não instalado) e tela cheia (se o navegador deixar).
export function cartoesAparelho() {
  const instalar = jaInstalado() ? '' : `<section class="card pilha-sm" data-instalar>
    <h2>Instalar o app</h2>${corpoInstalar()}</section>`;
  const cheia = jaInstalado() || !document.fullscreenEnabled ? '' : `<section class="card pilha-sm">
    <h2>Tela cheia</h2>
    <p class="pequeno suave">Esconde a barra do navegador. Para sair, use o botão de novo ou o voltar do celular.</p>
    <button type="button" class="botao botao--secundario botao--compacto" data-tela-cheia>${textoTelaCheia()}</button>
  </section>`;
  return instalar + cheia;
}

const textoTelaCheia = () => (document.fullscreenElement ? 'Sair da tela cheia' : 'Entrar em tela cheia');

export function ligarAparelho(container) {
  container.querySelectorAll('[data-instalar-botao]').forEach((botao) => botao.addEventListener('click', async () => {
    if (!pedido) return;
    pedido.prompt();
    const { outcome } = await pedido.userChoice;
    if (outcome === 'accepted') container.querySelectorAll('[data-instalar]').forEach((c) => c.remove());
    pedido = null;
  }));
  container.querySelector('[data-instalar-dispensa]')?.addEventListener('click', () => {
    try { localStorage.setItem(CHAVE_DISPENSA, String(Date.now())); } catch (e) { /* sem armazenamento */ }
    container.querySelector('[data-instalar]')?.remove();
  });
  container.querySelector('[data-tela-cheia]')?.addEventListener('click', async () => {
    try {
      if (document.fullscreenElement) await document.exitFullscreen();
      else await document.documentElement.requestFullscreen();
    } catch (e) { /* o navegador recusou */ }
  });
}
