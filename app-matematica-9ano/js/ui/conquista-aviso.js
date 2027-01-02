// Conquista ganha fora de uma sessão (lição lida, jogo, laboratório, carta do baú): janela "Nova conquista!".
// No fim da sessão quem mostra é o Resultado.

import { anotarFeito, conferirConquistas } from '../db/conquistas-repo.js';
import { infoBadge } from '../motor/gamification.js';
import { abrirModal, esc } from './comum.js';
import { tocarSe } from './som.js';

// Sem internet para ler os desenhos: o aviso sai só com os nomes (a conquista já foi gravada e não seria avisada de novo).
const semDesenho = (badges) => `<h2>Nova conquista!</h2>${badges.map((b) => `<p data-nova="${b.id}"><strong>${esc(b.titulo)}</strong><br>${esc(b.descricao)}</p>`).join('')}`;

// campo e id: o que o aluno acabou de fazer (ver anotarFeito); sem eles, só confere. Um extra: se falhar, o app segue.
export async function avisarConquistas(campo, id) {
  try {
    if (campo && !await anotarFeito(campo, id)) return 0;
    const novas = await conferirConquistas();
    if (!novas.length) return 0;
    // desenhos pesados: só quando há conquista
    const bloco = await import('./conquistas.js').then((m) => m.blocoConquistasNovas, () => semDesenho);
    const { el, fechar } = abrirModal(`${bloco(novas.map(infoBadge))}
      <button type="button" class="botao" data-f>Continuar</button>`);
    el.querySelector('[data-f]').onclick = fechar;
    tocarSe(null, 'missao');
    return novas.length;
  } catch (e) {
    return 0;
  }
}
