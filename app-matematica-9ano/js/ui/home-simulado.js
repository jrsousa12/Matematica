// Cartões dos simulados na tela inicial (Fase 4, parte 4c): mini-simulado da semana e simulado com código.

import { iniciarMiniSimulado, abrirSimuladoCodigo } from '../motor/sessao-simulado.js';
import { ehDesafio } from '../motor/sessao-desafio.js';
import { lerCodigoDesafio } from '../motor/desafio.js';
import { toast } from './comum.js';
import { ICONES } from './icones.js';

const atalho = (icone, corpo) => `<section class="card atalho"><span class="atalho__icone">${ICONES[icone]}</span>
  <div class="atalho__corpo pilha-sm">${corpo}</div></section>`;

// r: resumoHome(); miniLivre: o mini desta semana ainda pode ser feito.
export function cardMini(r, miniLivre) {
  if (r.semLiberacao || !r.podeMissao || r.sessaoEmAndamento) return '';
  const titulo = '<span class="rotulo">Mini-simulado da semana</span>';
  if (!miniLivre) return atalho('alvo', `${titulo}<p class="pequeno suave">Mini-simulado desta semana feito. Na segunda-feira tem outro.</p>`);
  if (!r.sessoesHoje) {
    return atalho('alvo', `${titulo}<p class="pequeno suave">10 questões das habilidades abertas, uma vez por semana.
      Fica disponível depois da missão de hoje.</p>`);
  }
  return atalho('alvo', `${titulo}<p class="pequeno">10 questões das habilidades abertas, como numa prova: o resultado
    aparece no fim. Concluiu, ganha +20 XP e +10 moedas.</p>
    <button class="botao botao--secundario" data-simulado="mini">Fazer o mini-simulado</button>`);
}

// Início (P3c): o mini só aparece na fileira quando dá para fazê-lo agora; o resto fica em Praticar > Simulado.
export function cardMiniHoje(r, miniLivre) {
  return miniLivre && r.sessoesHoje ? cardMini(r, miniLivre) : '';
}

export function cardCodigo(r) {
  if (r.sessaoEmAndamento) return '';
  return atalho('lapis', `<span class="rotulo">Simulado ou desafio com código</span>
    <form class="pilha-sm" id="form-simulado" novalidate>
      <p class="pequeno">O professor passou um código (por exemplo S-7QK2-M9PA ou D-7QK2-M9PA)? Digite aqui para começar.</p>
      <div class="campo">
        <label for="codigo-simulado">Código</label>
        <input id="codigo-simulado" name="codigo" autocomplete="off" autocapitalize="characters" placeholder="S-XXXX-XXXX ou D-XXXX-XXXX">
        <span class="erro-campo" id="erro-simulado"></span>
      </div>
      <button class="botao botao--secundario" type="submit">Começar</button>
    </form>`);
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
