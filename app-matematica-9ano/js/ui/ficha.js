// Ficha-resumo de uma habilidade (V6.5c): cara de ficha de estudo (título, tópicos, exemplo, "cuidado com"),
// uma por lição, na cor do bimestre, e o botão "Salvar como imagem" (desenhada no aparelho, ficha-imagem.js).
// Lição provisória sem ficha mostra a ficha montada dos textos e dos exemplos (js/motor/ficha.js).

import { listarLicoesHab, listarHabilidades } from '../db/hab-repo.js';
import { dadosFicha } from '../motor/ficha.js';
import { destacar } from '../motor/licao.js';
import { salvarFichaComoImagem } from './ficha-imagem.js';
import { ICONES } from './icones.js';
import { esc, toast } from './comum.js';

function cartao(l, d) {
  const exemplos = d.exemplos.map((e) => `<div class="ficha-exemplo">
      <span class="rotulo">Exemplo</span><p>${e.enunciado}</p>
      ${e.resposta ? `<p class="ficha-exemplo__resposta">Resposta: ${e.resposta}</p>` : ''}</div>`).join('');
  return `<section class="card folha-licao pilha-sm ficha-estudo">
    <h2>${esc(d.titulo)}</h2>
    <ul class="resumo-licao">${d.topicos.map((t) => `<li>${destacar(t)}</li>`).join('')}</ul>
    ${exemplos}
    ${d.cuidado ? `<div class="atencao__caixa atencao__caixa--erro"><span aria-hidden="true">${ICONES.cuidado}</span>
      <p><strong>Cuidado com</strong><br>${destacar(d.cuidado)}</p></div>` : ''}
    <a class="botao botao--fantasma botao--compacto" href="#/licao/${esc(l.id)}">Reabrir a lição</a></section>`;
}

export async function render(container, params, { navegar }) {
  const codigo = params[0];
  const hab = (await listarHabilidades()).find((h) => h.codigo === codigo);
  const licoes = (await listarLicoesHab()).filter((l) => l.habilidade === codigo).sort((a, b) => a.id.localeCompare(b.id));
  if (!hab || !licoes.length) return navegar('mapa');
  const dados = licoes.map(dadosFicha);
  const bim = hab.bimestre || 1;
  container.innerHTML = `<div class="pilha" style="--licao-bim: var(--bim-${bim}); --licao-bim-texto: var(--bim-${bim}-texto)">
    <div class="pilha-sm"><span class="rotulo">Ficha-resumo · ${esc(codigo)}</span><h1>${esc(hab.titulo)}</h1></div>
    <button class="botao" id="salvar-imagem">Salvar como imagem</button>
    ${licoes.map((l, i) => cartao(l, dados[i])).join('')}
    <a class="botao botao--fantasma" href="#/habilidade/${esc(codigo)}">Voltar à habilidade</a></div>`;
  const botao = container.querySelector('#salvar-imagem');
  botao.addEventListener('click', async () => {
    botao.disabled = true;
    try {
      await salvarFichaComoImagem({ codigo, habilidade: hab.titulo, bimestre: bim, licoes: dados });
      toast('Imagem salva. Procure em Downloads ou na galeria.');
    } catch (e) {
      toast('Não deu para salvar a imagem neste aparelho.');
    }
    botao.disabled = false;
  });
}
