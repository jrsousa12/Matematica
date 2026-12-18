// Imagem da questão (Fase 6, passo 6.1e): a moldura na questão, o toque para ampliar em tela cheia e a caixa com
// a descrição quando o arquivo não está no aparelho (sem internet e bimestre ainda não baixado).
// Um só par de ouvintes no document serve a questão, o Anterior, o caderno, o resultado do simulado e a lição.

import { urlImagem, falaImagem } from '../motor/imagem.js';
import { esc } from './comum.js';

// HTML da imagem. O texto escondido com data-falar é o que o alto-falante lê antes do enunciado.
export function htmlImagem(q) {
  const url = urlImagem(q);
  if (!url) return '';
  const d = esc(q.imagem.descricao);
  return `<figure class="figura figura--imagem" data-imagem-questao>
    <span class="sr" data-falar>${esc(falaImagem(q))}</span>
    <button type="button" class="imagem-toque" data-ampliar="${esc(url)}" data-descricao="${d}" aria-label="Ampliar a imagem. ${d}">
      <img class="imagem-questao" src="${esc(url)}" alt="${d}" loading="lazy" decoding="async">
    </button></figure>`;
}

// A imagem não veio: no lugar fica a descrição, numa caixa.
function trocarPorDescricao(img) {
  const fig = img.closest('[data-imagem-questao]');
  if (!fig || fig.dataset.semImagem) return;
  fig.dataset.semImagem = '1';
  fig.querySelector('.imagem-toque')?.replaceWith(Object.assign(document.createElement('p'), {
    className: 'imagem-falta pequeno', textContent: `Imagem: ${img.alt}`
  }));
}

// Fecha a imagem. Se foi o aluno que fechou (toque ou Esc), desfaz também a entrada que a abertura pôs no histórico;
// se foi o botão voltar do celular, essa entrada já saiu.
function fecharAmpliada() {
  const aberta = document.getElementById('imagem-ampliada');
  if (!aberta) return;
  aberta.remove();
  document.removeEventListener('keydown', teclaAmpliada, true);
  window.removeEventListener('popstate', fecharAmpliada);
  if (history.state?.imagemAmpliada) history.back();
}

function teclaAmpliada(e) {
  if (e.key !== 'Escape') return;
  e.preventDefault();
  fecharAmpliada();
}

export function ampliar(url, descricao) {
  fecharAmpliada();
  const caixa = document.createElement('div');
  caixa.id = 'imagem-ampliada';
  caixa.className = 'imagem-ampliada';
  caixa.setAttribute('role', 'dialog');
  caixa.setAttribute('aria-modal', 'true');
  caixa.setAttribute('aria-label', 'Imagem ampliada');
  caixa.innerHTML = `<button type="button" class="botao botao--compacto imagem-ampliada__fechar" data-fechar-imagem aria-label="Fechar a imagem">Fechar</button>
    <img src="${esc(url)}" alt="${esc(descricao)}">`;
  document.body.append(caixa);
  caixa.querySelector('[data-fechar-imagem]').focus();
  document.addEventListener('keydown', teclaAmpliada, true);
  history.pushState({ ...history.state, imagemAmpliada: true }, '');
  window.addEventListener('popstate', fecharAmpliada); // o botão voltar do celular fecha a imagem
}

let ligado = false;
export function ligarImagens() {
  if (ligado) return;
  ligado = true;
  document.addEventListener('error', (e) => { if (e.target?.classList?.contains('imagem-questao')) trocarPorDescricao(e.target); }, true);
  document.addEventListener('click', (e) => {
    const abrir = e.target.closest?.('[data-ampliar]');
    if (abrir) { ampliar(abrir.dataset.ampliar, abrir.dataset.descricao); return; }
    if (e.target.closest?.('[data-fechar-imagem]') || e.target.id === 'imagem-ampliada') fecharAmpliada();
  });
}
