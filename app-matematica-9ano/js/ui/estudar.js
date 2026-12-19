// Aba Estudar (repaginação P2a): blocos Colinhas, Glossário, Tabelas e Extras.
// A busca "O que você quer rever?" e o bloco Lições entram na P2c.
import { bloco, dupla } from './blocos-aba.js';

export async function render(container) {
  container.innerHTML = `<div class="pilha aba-blocos" id="t-estudar">
    ${dupla(bloco({ href: '#/colinhas', icone: 'nota', cor: 'amarelo', titulo: 'Colinhas', texto: 'Fichas curtas das habilidades' }),
    bloco({ href: '#/glossario', icone: 'letras', cor: 'roxo', titulo: 'Glossário', texto: 'Termos do ano' }))}
    ${dupla(bloco({ href: '#/tabelas', icone: 'tabela', cor: 'verde', titulo: 'Tabelas', texto: 'Para consultar' }),
    bloco({ href: '#/extras', icone: 'mais', cor: 'laranja', titulo: 'Extras', texto: 'Materiais para ler mais' }))}
  </div>`;
}
