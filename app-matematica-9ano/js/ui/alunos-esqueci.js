// Celular compartilhado: "Esqueci a senha". O aluno mostra o código dele ao professor, digita o A-XXXX que o professor gerou
// no painel e cria outra senha. O progresso não muda, e o código só é gasto quando a senha nova é guardada.
import { esc } from './comum.js';
import { criarSenha } from './teclado-senha.js';
import { SEM_ESPACO } from './alunos-adicionar.js';
import { registrarAluno } from '../db/alunos-aparelho.js';
import { codigoDoAluno } from '../db/alunos-resumo.js';
import { primeiroNome } from '../motor/alunos-aparelho.js';
import { lerCodigoSenha } from '../motor/senha-esquecida.js';

export function novaSenha(container, aluno, { codigoUsado, aoVoltar, aoEntrar }) {
  criarSenha(container, { titulo: `Senha de ${primeiroNome(aluno.nome)}`, aoVoltar,
    aoCriar: async (senha) => {
      try { await registrarAluno({ n: aluno.n, nome: aluno.nome, senha, codigoUsado }); } catch { return SEM_ESPACO; }
      aoEntrar();
      return undefined;
    } });
}

export async function telaEsqueci(container, aluno, { aoVoltar, aoEntrar }) {
  let ra = null;
  let falhou = false;
  try { ra = await codigoDoAluno(aluno.n); } catch { falhou = true; }
  // Quem ainda não fez o cadastro não tem código nem progresso a proteger: escolhe outra senha direto.
  if (!ra && !falhou) { novaSenha(container, aluno, { aoVoltar, aoEntrar }); return; }

  container.innerHTML = `
    <div class="pilha tela-ceu esqueci">
      <h1 class="centro" tabindex="-1">Esqueci a senha</h1>
      ${falhou ? `<section class="card"><p>Não foi possível ler os dados de ${esc(primeiroNome(aluno.nome))} agora.
        Feche o app, abra de novo e tente outra vez.</p></section>` : `
      <section class="card pilha-sm">
        <p>Mostre este código ao professor:</p>
        <p class="esqueci__codigo" id="codigo-aluno">${esc(ra)}</p>
      </section>
      <form class="card pilha-sm" id="form-esqueci" novalidate>
        <div class="campo">
          <label for="codigo-senha">Código que o professor passou</label>
          <input id="codigo-senha" name="codigo" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="A-XXXX">
          <span class="erro-campo" id="erro-esqueci" role="alert"></span>
        </div>
        <button class="botao" type="submit">Criar senha nova</button>
      </form>`}
      <button type="button" class="botao botao--secundario botao--voltar" data-acao="voltar">Voltar</button>
      <p class="pequeno suave centro">Seu progresso continua guardado.</p>
    </div>`;
  container.querySelector('[data-acao="voltar"]').addEventListener('click', aoVoltar);
  container.querySelector('#form-esqueci')?.addEventListener('submit', (e) => {
    e.preventDefault();
    const lido = lerCodigoSenha(e.target.codigo.value, ra, aluno.usados);
    if (lido.valido) {
      novaSenha(container, aluno, { codigoUsado: lido.codigo, aoEntrar,
        aoVoltar: () => telaEsqueci(container, aluno, { aoVoltar, aoEntrar }) });
      return;
    }
    container.querySelector('#erro-esqueci').textContent = lido.usado
      ? 'Este código já foi usado. Peça outro ao professor.' : 'Código não confere. Veja se digitou tudo certo.';
    e.target.codigo.focus();
  });
  container.querySelector('h1').focus({ preventScroll: true });
}
