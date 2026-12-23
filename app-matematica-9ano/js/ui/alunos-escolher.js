// Celular compartilhado: "Quem vai estudar?", ao abrir o app com 2 ou mais alunos no aparelho.
// Roda antes de abrir o banco (js/app.js): escolher outro aluno grava quem é e recarrega o app no banco dele.
import { esc, plural } from './comum.js';
import { abrirComo, conferirSenha, jaEntrou, lerAlunos, marcarEntrada, registrarAluno } from '../db/alunos-aparelho.js';
import { sequenciaDoAluno } from '../db/alunos-resumo.js';
import { precisaEscolher, primeiroNome } from '../motor/alunos-aparelho.js';
import { MAX_ALUNOS, NUMERO_ATIVO } from '../util/aluno-ativo.js';
import { criarSenha, pedirSenha } from './teclado-senha.js';
import { SEM_ESPACO, telaAdicionar } from './alunos-adicionar.js';

const legenda = (dias) => (dias === null ? 'ainda não começou'
  : dias ? `sequência de ${plural(dias, 'dia', 'dias')}` : 'sem sequência agora');

async function telaEscolher(container, aoEntrar) {
  const alunos = await Promise.all(lerAlunos().map(async (a) => ({ ...a, dias: await sequenciaDoAluno(a.n) })));
  container.innerHTML = `
    <div class="pilha tela-ceu escolher">
      <h1 class="centro" tabindex="-1">Quem vai estudar?</h1>
      ${alunos.map((a) => `<button type="button" class="card escolher__aluno" data-aluno="${a.n}">
        <span class="escolher__letra escolher__letra--${a.n}" aria-hidden="true">${esc([...a.nome][0].toUpperCase())}</span>
        <span><strong>${esc(a.nome)}</strong><small>${legenda(a.dias)}</small></span></button>`).join('')}
      ${alunos.length < MAX_ALUNOS ? '<button type="button" class="botao botao--fantasma escolher__adicionar" data-acao="adicionar">Adicionar outro aluno</button>' : ''}
      <p class="pequeno suave centro">Cada um tem moedas, cartas e relatório próprios.</p>
    </div>`;
  const voltar = () => telaEscolher(container, aoEntrar);
  container.querySelectorAll('[data-aluno]').forEach((b) => b.addEventListener('click', () => {
    const aluno = alunos.find((a) => a.n === Number(b.dataset.aluno));
    const entrar = () => (aluno.n === NUMERO_ATIVO ? aoEntrar() : abrirComo(aluno.n));
    const titulo = `Senha de ${primeiroNome(aluno.nome)}`;
    // Sem senha guardada (o professor apagou): o aluno escolhe uma nova.
    if (!aluno.senha) {
      criarSenha(container, { titulo, aoVoltar: voltar,
        aoCriar: async (senha) => {
          try { await registrarAluno({ n: aluno.n, nome: aluno.nome, senha }); } catch { return SEM_ESPACO; }
          entrar();
          return undefined;
        } });
      return;
    }
    pedirSenha(container, { titulo, rodape: 'Esqueceu a senha? Fale com o professor.', aoVoltar: voltar,
      aoCompletar: async (senha) => { if (!(await conferirSenha(aluno.n, senha))) return 'Senha errada. Tente de novo.'; entrar(); return undefined; } });
  }));
  container.querySelector('[data-acao="adicionar"]')?.addEventListener('click', () => telaAdicionar(container, { aoVoltar: voltar }));
  container.querySelector('h1').focus({ preventScroll: true });
}

// Só termina quando o aluno deste banco entra; com um aluno só, ou se ele já entrou nesta visita, segue direto.
export function escolherAluno(container) {
  if (!precisaEscolher(lerAlunos()) || jaEntrou()) return Promise.resolve();
  return new Promise((seguir) => {
    telaEscolher(container, () => { marcarEntrada(NUMERO_ATIVO); container.innerHTML = '<p class="carregando">Carregando...</p>'; seguir(); });
  });
}
