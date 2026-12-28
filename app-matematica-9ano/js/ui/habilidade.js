// Página de uma habilidade (V6.6): estrela grande na cor do bimestre com o domínio em anel (0 a 100%),
// medalha, "Últimas 10: 7 certas" e três caminhos claros: Aprender (lição), Lembrar (ficha) e Treinar.

import { resumoHabilidade } from '../motor/resumos.js';
import { estadoEstrela } from '../motor/ceu.js';
import { iniciarTreino, sessaoEmAndamento } from '../motor/sessao.js';
import { iniciarRelampago } from '../motor/sessao-relampago.js';
import { resumoMetaTreino } from '../motor/resumo-meta.js';
import { htmlMeta, ligarMeta } from './meta-treino.js';
import { esc, toast, NOME_SITUACAO, NOME_BIMESTRE, htmlMedalha } from './comum.js';
import { ICONES } from './icones.js';
import { iconeIlustrado } from './icones-ilustrados.js';
import { azulejo } from './desenhos-estudo.js';
import { htmlCaminhos } from './explicar.js';
import { abertasDaHabilidade } from '../db/abertas-repo.js';
import { simboloHabilidade } from './simbolos-habilidade.js';

const VOLTA = 2 * Math.PI * 52;

function anel(h) {
  const pct = h.percentual ?? 0;
  return `<div class="anel-caixa"><svg class="anel-dominio estrela--${estadoEstrela(h)}" viewBox="0 0 120 120" aria-hidden="true">
    <circle class="anel-dominio__fundo" cx="60" cy="60" r="52"/>
    <circle class="anel-dominio__cheio" cx="60" cy="60" r="52" stroke-dasharray="${((pct / 100) * VOLTA).toFixed(1)} ${VOLTA.toFixed(1)}" transform="rotate(-90 60 60)"/>
    </svg>${simboloHabilidade(h.codigo)}</div>`;
}

// Barra do banco (F3.6): cobertura de questões acertadas de primeira, diferente do anel de domínio.
function barraBanco(b) {
  if (!b.total) return '';
  const texto = b.completo ? 'Banco completo' : `Banco de questões: ${b.acertadas} de ${b.total} acertadas de primeira`;
  return `<div class="banco" role="group" aria-label="${texto}">
    <p class="pequeno banco__texto">${b.completo ? `<span aria-hidden="true">${ICONES.certo || ''}</span> ` : ''}${texto}</p>
    <div class="banco__barra" role="progressbar" aria-valuemin="0" aria-valuemax="100" aria-valuenow="${b.percentual}">
      <span class="banco__cheio${b.completo ? ' banco__cheio--completo' : ''}" style="width:${b.percentual}%"></span></div></div>`;
}

function caminho(rotulo, detalhe, icone, attrs, classe = 'botao--secundario') {
  return `<${attrs.startsWith('href') ? 'a' : 'button'} class="botao ${classe} caminho" ${attrs}>
    ${azulejo(iconeIlustrado(icone))}<span>${rotulo}</span><small>${detalhe}</small>
  </${attrs.startsWith('href') ? 'a' : 'button'}>`;
}

export async function render(container, params, { navegar }) {
  const [h, meta, abertas] = await Promise.all([resumoHabilidade(params[0]), resumoMetaTreino(), abertasDaHabilidade(params[0])]);
  if (!h) return navegar('mapa');
  const podeTreinar = h.aberta && h.questoes > 0;
  const dominio = h.percentual === null ? 'Ainda sem respostas' : `${h.percentual}% de domínio`;
  const ultimas = h.ultimas ? `Últimas ${h.ultimas}: ${h.certasUltimas} ${h.certasUltimas === 1 ? 'certa' : 'certas'}` : '';
  const primeira = h.licoes[0];
  container.innerHTML = `
    <div class="pilha grade-2" style="--bim: var(--bim-${h.bimestre}, var(--cor-primaria))">
      <section class="card pilha-sm hab-cab">
        <div class="hab-cab__topo">${anel(h)}
          <div class="pilha-sm">
            <h1>${esc(h.titulo)}</h1>
            <span class="etiqueta">${esc(h.codigo)} · ${NOME_BIMESTRE[h.bimestre]} ${htmlMedalha(h.medalha)}</span>
          </div>
        </div>
        <p class="hab-cab__dominio"><strong>${dominio}</strong> · ${NOME_SITUACAO[h.situacao]}</p>
        ${barraBanco(h.banco)}
        ${ultimas ? `<p class="pequeno suave">${ultimas}${h.revisoes ? ` · ${h.revisoes} em revisão` : ''}</p>` : ''}
        ${h.situacao === 'reforco' ? '<p class="pequeno">Dica: reveja a lição antes de treinar.</p>' : ''}
      </section>
      <section class="card pilha-sm">
        <h2>Seus caminhos</h2>
        <div class="caminhos">
          ${primeira ? caminho('Aprender', 'Lição', 'licoes', `href="#/licao/${esc(primeira.id)}"`)
    : caminho('Aprender', 'Lição em breve', 'licoes', 'disabled')}
          ${primeira ? caminho('Lembrar', 'Ficha-resumo', 'colinhas', `href="#/ficha/${esc(h.codigo)}"`)
    : caminho('Lembrar', 'Ficha em breve', 'colinhas', 'disabled')}
          ${caminho('Treinar', podeTreinar ? `${h.questoes} questões` : 'Ainda fechado', 'alvo', `id="treinar" ${podeTreinar ? '' : 'disabled'}`, '')}
          ${caminho('Relâmpago', podeTreinar ? '60 segundos' : 'Ainda fechado', 'raio', `id="relampago" ${podeTreinar ? '' : 'disabled'}`)}
          ${htmlCaminhos(abertas, h.aberta)}
        </div>
        ${podeTreinar ? htmlMeta(meta) : ''}
        ${h.licoes.length > 1 ? `<h3 class="rotulo">Todas as lições</h3><ul class="lista-licoes" role="list">${h.licoes.map((l) => `
          <li><a class="estudar-licao" href="#/licao/${esc(l.id)}">${esc(l.titulo)}</a></li>`).join('')}</ul>` : ''}
        ${podeTreinar ? '' : '<p class="pequeno suave">O treino abre quando a habilidade estiver liberada e tiver questões.</p>'}
      </section>
      <a class="botao botao--secundario botao--voltar grade-2__inteiro" href="#/mapa">Voltar ao mapa</a>
    </div>`;
  container.querySelector('#treinar:not([disabled])')?.addEventListener('click', async (e) => {
    const b = e.currentTarget;
    b.disabled = true;
    if (await sessaoEmAndamento()) { toast('Termine a sessão em andamento antes de começar um treino.'); b.disabled = false; return; }
    const s = await iniciarTreino(h.codigo);
    if (!s) { toast('Não há questões disponíveis agora.'); b.disabled = false; return; }
    navegar('pratica');
  });
  ligarMeta(container, () => render(container, params, { navegar }));
  container.querySelector('#relampago:not([disabled])')?.addEventListener('click', async (e) => {
    const b = e.currentTarget;
    b.disabled = true;
    if (await sessaoEmAndamento()) { toast('Termine a sessão em andamento antes de começar um treino.'); b.disabled = false; return; }
    if (!(await iniciarRelampago(h.codigo))) { toast('Poucas questões rápidas nesta habilidade para o relâmpago.'); b.disabled = false; return; }
    navegar('pratica');
  });
}
