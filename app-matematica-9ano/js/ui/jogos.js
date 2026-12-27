// Tela "Jogos e laboratórios" (Etapa 8, F8.0): jogos rápidos em cima e os Laboratórios (Etapa 9) embaixo.
// Aberta por cartão na Início e pelo Perfil; a barra de baixo continua com 4 botões.
// Duas abas (ideia 10, 26/12/2026): Jogos e Laboratórios, cartões só com o desenho e o nome.
// Rota #/jogos lista os jogos; #/jogos/labs, os laboratórios; #/jogos/<id> abre um jogo pronto (cada jogo exporta abrir(container)).

import { LABS } from './labs-jogos.js';
import { obterJogos } from '../db/jogos-repo.js';
import { partidasPagasRestantes, PARTIDAS_PAGAS_POR_DIA, MOEDAS_POR_PARTIDA } from '../motor/jogo-rodada.js';
import { hoje } from '../util/datas.js';
import { ICONES } from './icones.js';
import { esc } from './comum.js';
import { miniatura } from './miniaturas.js';

// Ordem combinada com o professor (16/12/2026). `carregar` entra quando o jogo ficar pronto.
export const JOGOS = [
  { id: 'decida', cod: 'F8.3', titulo: 'Decida rápido', desc: 'Racional ou irracional? É função? Responda num toque.', carregar: () => import('./jogo-decida.js') },
  { id: 'memoria', cod: 'F8.1', titulo: 'Jogo da memória', desc: 'Ache os pares: expressão e valor, equação e raiz.', carregar: () => import('./jogo-memoria.js') },
  { id: 'mitos', cod: 'F8.5', titulo: 'Mito ou verdade', desc: 'Erros comuns de álgebra: é verdade ou é mito?', arquivo: 'jogos-mitos.json', carregar: () => import('./jogo-decida.js') },
  { id: 'classifique', cod: 'F8.7', titulo: 'Classifique', desc: 'Ponha cada número ou figura na caixa certa.', carregar: () => import('./jogo-classifique.js') },
  { id: 'pistas', cod: 'F8.6', titulo: 'Qual é?', desc: 'Até 3 pistas para adivinhar o número ou a figura.', carregar: () => import('./jogo-pistas.js') },
  { id: 'reta', cod: 'F8.8', titulo: 'Ordenar na reta', desc: 'Frações, raízes e decimais na ordem certa.', carregar: () => import('./jogo-reta.js') }
];

function cartaoJogo(j, recorde) {
  const pronto = Boolean(j.carregar);
  const rec = recorde ? `<span class="pequeno suave">Recorde: ${recorde.pontos}</span>` : '';
  const corpo = `${miniatura(j.id)}<span class="lab-card__texto"><strong>${esc(j.titulo)}</strong>${pronto ? `${rec}<span class="ver" aria-hidden="true">Jogar</span>` : '<span class="selo-breve pequeno">Em breve</span>'}</span>`;
  return pronto
    ? `<a class="lab-card" href="#/jogos/${j.id}" data-jogo="${j.id}">${corpo}</a>`
    : `<div class="lab-card lab-card--breve" data-jogo="${j.id}" aria-disabled="true">${corpo}</div>`;
}

export async function render(container, params) {
  const jogo = JOGOS.find((j) => j.id === params[0] && j.carregar);
  if (jogo) {
    const modulo = await jogo.carregar();
    modulo.abrir(container, jogo);
    return;
  }
  const cfg = await obterJogos();
  const restam = partidasPagasRestantes(cfg, hoje());
  const aviso = restam
    ? `${MOEDAS_POR_PARTIDA} moedas por partida, até ${PARTIDAS_PAGAS_POR_DIA} por dia. Hoje ainda ${restam === 1 ? 'vale 1 partida' : `valem ${restam} partidas`}.`
    : 'Você já ganhou as moedas dos jogos hoje. Pode continuar jogando pelo recorde.';
  const paineis = {
    jogos: () => `<p class="pequeno suave jogo-aviso" data-aviso-moedas>${ICONES.moeda} ${aviso}</p>
      <div class="labs-grade">${JOGOS.map((j) => cartaoJogo(j, cfg.recordes[j.id])).join('')}</div>`,
    labs: () => `<div class="labs-grade">${LABS.map((l) => `<a class="lab-card" href="#/labs/${l.id}" data-lab="${l.id}">${miniatura(l.id)}
      <span class="lab-card__texto"><strong>${esc(l.titulo)}</strong><span class="ver" aria-hidden="true">Abrir</span></span></a>`).join('')}</div>`
  };
  const abas = [['jogos', `Jogos (${JOGOS.length})`], ['labs', `Laboratórios (${LABS.length})`]];
  container.innerHTML = `<div class="pilha">
    <h1 class="sr">Jogos e laboratórios</h1>
    <div class="jogos-abas" role="tablist">${abas.map(([id, nome]) => `<button type="button" role="tab" id="t-${id}" aria-controls="painel-jogos" data-aba="${id}">${nome}</button>`).join('')}</div>
    <section class="card pilha-sm" id="painel-jogos" role="tabpanel"></section>
  </div>`;
  const painel = container.querySelector('#painel-jogos');
  const mostrar = (aba) => {
    painel.innerHTML = paineis[aba]();
    painel.setAttribute('aria-labelledby', `t-${aba}`);
    container.querySelectorAll('[data-aba]').forEach((b) => b.setAttribute('aria-selected', String(b.dataset.aba === aba)));
  };
  container.querySelectorAll('[data-aba]').forEach((b) => b.addEventListener('click', () => {
    // A aba fica no endereço (sem entrar no histórico) para o Voltar de um laboratório cair nela
    history.replaceState(null, '', b.dataset.aba === 'labs' ? '#/jogos/labs' : '#/jogos');
    mostrar(b.dataset.aba);
  }));
  mostrar(params[0] === 'labs' ? 'labs' : 'jogos');
}
