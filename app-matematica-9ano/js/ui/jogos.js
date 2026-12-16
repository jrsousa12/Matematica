// Tela "Jogos e laboratórios" (Etapa 8, F8.0): jogos rápidos em cima e os Laboratórios (Etapa 9) embaixo.
// Aberta por cartão na Início e pelo Perfil; a barra de baixo continua com 4 botões.
// Rota #/jogos lista; #/jogos/<id> abre um jogo pronto (cada jogo exporta abrir(container)).

import { LABS } from './labs-jogos.js';
import { obterJogos } from '../db/jogos-repo.js';
import { partidasPagasRestantes, PARTIDAS_PAGAS_POR_DIA, MOEDAS_POR_PARTIDA } from '../motor/jogo-rodada.js';
import { hoje } from '../util/datas.js';
import { ICONES } from './icones.js';
import { esc } from './comum.js';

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
  const corpo = `<strong>${esc(j.titulo)}</strong><span class="pequeno">${esc(j.desc)}</span>${pronto ? rec : '<span class="selo-breve pequeno">Em breve</span>'}`;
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
    ? `Cada partida terminada vale ${MOEDAS_POR_PARTIDA} moedas, até ${PARTIDAS_PAGAS_POR_DIA} por dia. Hoje ainda ${restam === 1 ? 'vale 1 partida' : `valem ${restam} partidas`}.`
    : 'Você já ganhou as moedas dos jogos hoje. Pode continuar jogando pelo recorde.';
  container.innerHTML = `<div class="pilha">
    <div class="linha linha--entre"><h1>Jogos e laboratórios</h1>
      <button type="button" class="botao botao--fantasma botao--compacto" id="jogos-voltar">Voltar</button></div>
    <section class="card pilha-sm" aria-labelledby="t-jogos">
      <h2 id="t-jogos">Jogos rápidos</h2>
      <p class="pequeno suave jogo-aviso" data-aviso-moedas>${ICONES.moeda} ${aviso} Jogos não valem XP nem mudam o seu domínio.</p>
      <div class="labs-grade">${JOGOS.map((j) => cartaoJogo(j, cfg.recordes[j.id])).join('')}</div>
    </section>
    <section class="card pilha-sm" aria-labelledby="t-labs">
      <h2 id="t-labs">Laboratórios interativos</h2>
      <p class="pequeno suave">Mexa nos números e veja a Matemática mudar na hora.</p>
      <div class="labs-grade">${LABS.map((l) => `<a class="lab-card" href="#/labs/${l.id}" data-lab="${l.id}">
        <span class="pequeno suave">${esc(l.cod)}</span><strong>${esc(l.titulo)}</strong>
        <span class="pequeno suave">${esc(l.sub)}</span></a>`).join('')}</div>
    </section>
  </div>`;
  // Volta para onde veio (Início ou Perfil); aberto direto pelo endereço, vai para a Início.
  container.querySelector('#jogos-voltar').addEventListener('click', () => {
    if (history.length > 1) history.back(); else location.hash = '#/home';
  });
}
