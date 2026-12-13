// Ficha para imprimir (F10.1): botão "Imprimir a ficha" na ficha-resumo. A página impressa tem o cabeçalho
// (nome e data para escrever), o resumo, 4 questões e, em outra folha, o gabarito. O resto do app some na impressão
// (css/telas.css, @media print). Sem biblioteca: usa o imprimir do navegador, que também salva em PDF.

import { listarQuestoesHab } from '../db/hab-repo.js';
import { escolherQuestoesFolha, htmlQuestaoImpressa, linhasGabarito } from '../motor/folha-impressa.js';
import { corpoFicha } from './ficha-corpo.js';
import { esc } from './comum.js';

export async function imprimirFicha({ codigo, habilidade, dados }) {
  const questoes = escolherQuestoesFolha(await listarQuestoesHab(), codigo);
  const folha = document.createElement('div');
  folha.id = 'folha-impressa';
  folha.innerHTML = `<header class="folha__cab"><h1>${esc(habilidade)}</h1>
      <p>Habilidade ${esc(codigo)} · Nome: ______________________________ Data: ___/___/_____</p></header>
    ${dados.map((d) => `<section class="folha__resumo"><h2>${esc(d.titulo)}</h2>${corpoFicha(d)}</section>`).join('')}
    ${questoes.length ? `<section><h2>Exercícios</h2><ol class="folha__questoes">${questoes.map((q, i) => htmlQuestaoImpressa(q, i + 1)).join('')}</ol></section>
    <section class="folha__gabarito"><h2>Gabarito</h2><p>${linhasGabarito(questoes).join(' &nbsp; ')}</p></section>` : ''}`;
  document.body.appendChild(folha);
  const limpar = () => { folha.remove(); window.removeEventListener('afterprint', limpar); };
  window.addEventListener('afterprint', limpar);
  window.print();
}
