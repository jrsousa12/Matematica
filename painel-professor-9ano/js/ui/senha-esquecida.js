// Senha esquecida (celular compartilhado): o professor digita o código do aluno e recebe o A-XXXX que deixa criar outra senha.
// Fica na aba Configurações e na ficha do aluno (já preenchido). Não consulta o banco: vale para quem nunca exportou.
import { criarCodigoSenha, limparRa, MAX_SORTEIO_SENHA, raValido } from '../compartilhado/motor/senha-esquecida.js';
import { esc } from './comum.js';

const COMO_USAR = 'Entregue só a este aluno. No celular: "Quem vai estudar?", o nome dele, "Esqueci a senha". Vale uma vez.';

export const htmlSenhaAluno = (ra) => `<section class="nao-imprimir" id="senha-aluno"><h3>Senha esquecida (celular compartilhado)</h3>
    <p class="suave">Só para quem divide o celular com outro aluno. O progresso não muda.</p>
    <p><button type="button" class="botao botao--secundario" data-senha-ra="${esc(ra)}">Gerar código da senha</button>
      <output class="codigo-senha" aria-live="polite"></output></p></section>`;

export function mostrarCodigoSenha(ra, saida, sorteio = Math.floor(Math.random() * (MAX_SORTEIO_SENHA + 1))) {
  saida.innerHTML = raValido(ra)
    ? `<strong>${criarCodigoSenha(ra, sorteio)}</strong> <span class="suave">para o aluno ${esc(limparRa(ra))}. ${COMO_USAR}</span>`
    : 'Digite o código que aparece no celular do aluno, com 6 letras e números.';
}

export function cartaoSenhaEsquecida() {
  const cartao = document.createElement('section');
  cartao.className = 'cartao';
  cartao.id = 'cartao-senha-esquecida';
  cartao.innerHTML = `<h2>Senha esquecida (celular compartilhado)</h2>
    <p class="suave">Digite o código que aparece no celular do aluno, em "Esqueci a senha". Vale mesmo para quem ainda não exportou.</p>
    <form class="filtros" novalidate>
      <label>Código do aluno<input name="ra" autocomplete="off" autocapitalize="characters" spellcheck="false" maxlength="20"></label>
      <button type="submit" class="botao">Gerar código</button>
    </form>
    <p><output class="codigo-senha" aria-live="polite"></output></p>`;
  cartao.querySelector('form').addEventListener('submit', (e) => {
    e.preventDefault();
    mostrarCodigoSenha(e.target.ra.value, cartao.querySelector('output'));
  });
  return cartao;
}
