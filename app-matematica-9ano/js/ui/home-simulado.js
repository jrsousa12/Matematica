// Cartões dos simulados na tela inicial (Fase 4, parte 4c): mini-simulado da semana e simulado com código.

import { iniciarMiniSimulado, abrirSimuladoCodigo } from '../motor/sessao-simulado.js';
import { ehDesafio } from '../motor/sessao-desafio.js';
import { lerCodigoDesafio } from '../motor/desafio.js';
import { toast } from './comum.js';
import { iconeIlustrado } from './icones-ilustrados.js';
import { desenhoEstudo, azulejo } from './desenhos-estudo.js';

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

export function cardCodigo(r) {
  if (r.sessaoEmAndamento) return '';
  return `<section class="card pilha-sm">${cartaoTopo(desenhoEstudo('bilhete'), 'Simulado ou desafio com código')}
    <form class="pilha-sm" id="form-simulado" novalidate>
      <p class="pequeno suave">O professor passou um código? Digite aqui para começar.</p>
      <div class="campo campo-codigo">
        <label for="codigo-simulado">Código</label>
        <input id="codigo-simulado" name="codigo" autocomplete="off" autocapitalize="characters" placeholder="S-7QK2-M9PA">
        <span class="erro-campo" id="erro-simulado"></span>
      </div>
      <button class="botao botao--secundario" type="submit">Começar</button>
    </form></section>`;
}

export function ligarSimulados(container, navegar) {
  container.querySelector('[data-simulado="mini"]')?.addEventListener('click', async (e) => {
    const botao = e.currentTarget; // depois do await, currentTarget vira null
    botao.disabled = true;
    if (await iniciarMiniSimulado()) navegar('pratica');
    else { toast('Não há questões disponíveis agora.'); botao.disabled = false; }
  });
  container.querySelector('#form-simulado')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    const erro = container.querySelector('#erro-simulado');
    if (ehDesafio(e.target.codigo.value)) { // P6d: o código D- abre a tela do desafio
      const lido = lerCodigoDesafio(e.target.codigo.value);
      erro.textContent = lido.valido ? '' : 'Código não reconhecido. Confira as letras e os números com o professor.';
      if (lido.valido) navegar(`desafio/${lido.codigo}`);
      return;
    }
    const botao = e.target.querySelector('button');
    botao.disabled = true;
    const r = await abrirSimuladoCodigo(e.target.codigo.value);
    erro.textContent = r.erro ?? '';
    botao.disabled = false;
    if (r.erro) return;
    if (r.feito) { toast('Você já fez este simulado. Veja o seu resultado.'); navegar('resultado'); return; }
    if (r.aviso) toast(r.aviso, 7000);
    navegar('pratica');
  });
}
