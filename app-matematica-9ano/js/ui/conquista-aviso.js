// Conquista ganha fora de uma sessão (lição lida, jogo, laboratório, carta do baú): janela "Nova conquista!".
// No fim da sessão quem mostra é o Resultado.

import { anotarFeito, conferirConquistas } from '../db/conquistas-repo.js';
import { infoBadge } from '../motor/gamification.js';
import { abrirModal } from './comum.js';
import { tocarSe } from './som.js';

// campo e id: o que o aluno acabou de fazer (ver anotarFeito); sem eles, só confere. Um extra: se falhar, o app segue.
export async function avisarConquistas(campo, id) {
  try {
    if (campo && !await anotarFeito(campo, id)) return 0;
    const novas = await conferirConquistas();
    if (!novas.length) return 0;
    const { blocoConquistasNovas } = await import('./conquistas.js'); // desenhos pesados: só quando há conquista
    const { el, fechar } = abrirModal(`${blocoConquistasNovas(novas.map(infoBadge))}
      <button type="button" class="botao" data-f>Continuar</button>`);
    el.querySelector('[data-f]').onclick = fechar;
    tocarSe(null, 'missao');
    return novas.length;
  } catch (e) {
    return 0;
  }
}
