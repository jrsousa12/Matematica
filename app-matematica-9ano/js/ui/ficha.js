// Ficha-resumo de uma habilidade (V6.5c): cara de ficha de estudo (título, tópicos, exemplo, "cuidado com"),
// uma por lição, na cor do bimestre, e o botão "Salvar como imagem" (desenhada no aparelho, ficha-imagem.js).
// Lição provisória sem ficha mostra a ficha montada dos textos e dos exemplos (js/motor/ficha.js).

import { listarLicoesHab, listarHabilidades } from '../db/hab-repo.js';
import { dadosFicha } from '../motor/ficha.js';
import { salvarFichaComoImagem } from './ficha-imagem.js';
import { corpoFicha } from './ficha-corpo.js';
import { imprimirFicha } from './ficha-imprimir.js';
import { esc, toast } from './comum.js';
import { contarMissao } from '../db/missoes-repo.js';
import { mostrarBausPendentes } from './bau.js';

function cartao(l, d) {
  return `<section class="card folha-licao pilha-sm ficha-estudo">
    <h2>${esc(d.titulo)}</h2>
    ${corpoFicha(d)}
    <a class="botao botao--fantasma botao--compacto" href="#/licao/${esc(l.id)}">Reabrir a lição</a></section>`;
}

export async function render(container, params, { navegar }) {
  const codigo = params[0];
  const hab = (await listarHabilidades()).find((h) => h.codigo === codigo);
  const licoes = (await listarLicoesHab()).filter((l) => l.habilidade === codigo).sort((a, b) => a.id.localeCompare(b.id));
  if (!hab || !licoes.length) return navegar('mapa');
  const dados = licoes.map(dadosFicha);
  contarMissao({ tipo: 'estudo' }).then(mostrarBausPendentes).catch(() => {}); // missões do dia (P5b)
  const bim = hab.bimestre || 1;
  container.innerHTML = `<div class="pilha" style="--licao-bim: var(--bim-${bim}); --licao-bim-texto: var(--bim-${bim}-texto)">
    <div class="pilha-sm"><span class="rotulo">Ficha-resumo · ${esc(codigo)}</span><h1>${esc(hab.titulo)}</h1></div>
    <div class="linha"><button class="botao" id="salvar-imagem">Salvar como imagem</button>
      <button class="botao botao--secundario" id="imprimir-ficha">Imprimir a ficha</button></div>
    ${licoes.map((l, i) => cartao(l, dados[i])).join('')}
    <a class="botao botao--secundario botao--voltar" href="#/habilidade/${esc(codigo)}">Voltar à habilidade</a></div>`;
  container.querySelector('#imprimir-ficha').addEventListener('click', () => imprimirFicha({ codigo, habilidade: hab.titulo, dados }));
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
