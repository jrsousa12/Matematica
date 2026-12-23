// Celular compartilhado no Perfil: "Trocar de aluno" e "Sair deste celular" (só com 2 ou mais) e "Adicionar outro aluno".
import { lerAlunos, sairDoAluno, sincronizarNome } from '../db/alunos-aparelho.js';
import { precisaEscolher } from '../motor/alunos-aparelho.js';
import { MAX_ALUNOS } from '../util/aluno-ativo.js';

export function htmlAlunos() {
  const lista = lerAlunos();
  const varios = precisaEscolher(lista);
  return `<section class="card pilha-sm" id="cartao-alunos">
    <h2>${varios ? 'Alunos neste celular' : 'Alguém mais usa este celular?'}</h2>
    <p class="pequeno suave">${varios ? `${lista.length} de ${MAX_ALUNOS} alunos. Cada um entra com a própria senha.`
    : 'Um irmão ou colega pode estudar aqui, com progresso e senha próprios.'}</p>
    <div class="pilha-sm">
      ${varios ? '<button type="button" class="botao botao--secundario" id="trocar-aluno">Trocar de aluno</button>' : ''}
      ${lista.length < MAX_ALUNOS ? `<a class="botao ${varios ? 'botao--fantasma' : 'botao--secundario'}" href="#/adicionar-aluno">Adicionar outro aluno</a>` : ''}
      ${varios ? '<a class="botao botao--fantasma perfil-sair" href="#/sair-do-celular">Sair deste celular</a>' : ''}
    </div>
  </section>`;
}

export function ligarAlunos(container, nome) {
  container.querySelector('#trocar-aluno')?.addEventListener('click', () => { sincronizarNome(nome); sairDoAluno(); });
}
