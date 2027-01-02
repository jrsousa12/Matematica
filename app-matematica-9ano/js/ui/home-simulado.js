// Cartão do mini-simulado da semana (Fase 4, parte 4c), em Praticar > Simulado e na Início.

import { iniciarMiniSimulado } from '../motor/sessao-simulado.js';
import { toast } from './comum.js';
import { iconeIlustrado } from './icones-ilustrados.js';
import { azulejo } from './desenhos-estudo.js';

const cartaoTopo = (icone, titulo) => `<div class="cartao-topo">${azulejo(icone)}<h2 class="rotulo">${titulo}</h2></div>`;

// r: resumoHome(); miniLivre: o mini desta semana ainda pode ser feito.
export function cardMini(r, miniLivre) {
  if (r.semLiberacao || !r.podeMissao || r.sessaoEmAndamento) return '';
  const titulo = 'Mini-simulado da semana';
  const aviso = (texto) => `<section class="card pilha-sm">${cartaoTopo(iconeIlustrado('alvo'), titulo)}<p class="pequeno suave">${texto}</p></section>`;
  if (!miniLivre) return aviso('Mini-simulado desta semana feito. Na segunda-feira tem outro.');
  if (!r.sessoesHoje) return aviso('10 questões das habilidades abertas, uma vez por semana. Fica disponível depois da missão de hoje.');
  return `<section class="card pilha-sm">${azulejo(iconeIlustrado('alvo'), 'cena')}
    <h2 class="rotulo">${titulo}</h2>
    <p class="pequeno">Das habilidades abertas, como numa prova: o resultado aparece no fim.</p>
    <div class="etiquetas"><span class="etiqueta">10 questões</span><span class="etiqueta">+20 XP</span><span class="etiqueta">+10 moedas</span></div>
    <button class="botao" data-simulado="mini">Fazer o mini-simulado</button></section>`;
}

// Início (P3c): o mini só aparece na fileira quando dá para fazê-lo agora; o resto fica em Praticar > Simulado.
export function cardMiniHoje(r, miniLivre) {
  return miniLivre && r.sessoesHoje ? cardMini(r, miniLivre) : '';
}

export function ligarSimulados(container, navegar) {
  container.querySelector('[data-simulado="mini"]')?.addEventListener('click', async (e) => {
    const botao = e.currentTarget; // depois do await, currentTarget vira null
    botao.disabled = true;
    if (await iniciarMiniSimulado()) navegar('pratica');
    else { toast('Não há questões disponíveis agora.'); botao.disabled = false; }
  });
}
