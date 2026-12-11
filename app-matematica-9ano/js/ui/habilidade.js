// Página de uma habilidade: situação, medalha, lições, ficha-resumo e treino livre.

import { resumoHabilidade } from '../motor/resumos.js';
import { iniciarTreino, sessaoEmAndamento } from '../motor/sessao.js';
import { esc, toast, NOME_SITUACAO, NOME_BIMESTRE, htmlMedalha } from './comum.js';

export async function render(container, params, { navegar }) {
  const h = await resumoHabilidade(params[0]);
  if (!h) return navegar('mapa');
  const pct = h.percentual === null ? 'Ainda sem respostas' : `${h.percentual}% de acerto nas últimas 10`;
  const barra = h.percentual === null ? '' : `<div class="barra-progresso barra-progresso--dominio" aria-hidden="true">
    <span style="width:${h.percentual}%"></span></div>`;
  const podeTreinar = h.aberta && h.questoes > 0;
  container.innerHTML = `
    <div class="pilha grade-2">
      <section class="card pilha-sm">
        <span class="rotulo">${esc(h.codigo)} · ${NOME_BIMESTRE[h.bimestre]} ${htmlMedalha(h.medalha)}</span>
        <h1>${esc(h.titulo)}</h1>
        <p class="pequeno suave">${NOME_SITUACAO[h.situacao]} · ${pct}</p>${barra}
        <p class="pequeno suave">${h.questoes} questões${h.revisoes ? ` · ${h.revisoes} em revisão` : ''}</p>
        ${h.situacao === 'reforco' ? '<p class="pequeno">Dica: reveja a lição antes de treinar.</p>' : ''}
        ${podeTreinar ? '<button class="botao" id="treinar">Treinar esta habilidade</button>'
    : '<p class="pequeno suave">O treino abre quando a habilidade estiver liberada e tiver questões.</p>'}
      </section>
      <section class="card pilha-sm">
        <h2>Lições</h2>
        ${h.licoes.length ? `<ul class="lista-licoes" role="list">${h.licoes.map((l) => `
          <li><a class="botao botao--fantasma" href="#/licao/${l.id}">${esc(l.titulo)}</a></li>`).join('')}</ul>
          <a class="botao botao--secundario" href="#/ficha/${h.codigo}">Ficha-resumo</a>`
    : '<p class="pequeno suave">A lição desta habilidade ainda não foi publicada.</p>'}
      </section>
      <a class="botao botao--fantasma grade-2__inteiro" href="#/mapa">Voltar ao mapa</a>
    </div>`;
  container.querySelector('#treinar')?.addEventListener('click', async (e) => {
    e.target.disabled = true;
    if (await sessaoEmAndamento()) { toast('Termine a sessão em andamento antes de começar um treino.'); e.target.disabled = false; return; }
    const s = await iniciarTreino(h.codigo);
    if (!s) { toast('Não há questões disponíveis agora.'); e.target.disabled = false; return; }
    navegar('pratica');
  });
}
