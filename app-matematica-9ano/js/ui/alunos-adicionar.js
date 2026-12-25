// Celular compartilhado: "Adicionar outro aluno" (rota adicionar-aluno e tela "Quem vai estudar?").
// Nome do aluno novo; se for o segundo do aparelho, o primeiro cria a senha dele; depois, a senha do novo.
// Nada é gravado antes do fim: quem desiste no meio deixa o aparelho como estava.
import { esc } from './comum.js';
import { criarSenha } from './teclado-senha.js';
import { abrirComo, lerAlunos, gravarAlunos, registrarAluno } from '../db/alunos-aparelho.js';
import { obterPerfil } from '../db/progress-repo.js';
import { nomeRepetido, primeiroNome, proximoNumero } from '../motor/alunos-aparelho.js';
import { MAX_ALUNOS, NUMERO_ATIVO } from '../util/aluno-ativo.js';

export const SEM_ESPACO = 'Não foi possível guardar neste celular. Libere espaço e tente de novo.';
const RODAPE = 'A senha evita que um faça a missão no lugar do outro. Esqueceu? Fale com o professor.';

// atual: quem já usa o app e ainda não está na lista (só no primeiro "Adicionar").
async function gravar(atual, novo) {
  const antes = lerAlunos();
  try {
    if (atual) await registrarAluno(atual);
    await registrarAluno(novo);
    abrirComo(novo.n);
    return undefined;
  } catch {
    try { gravarAlunos(antes); } catch { /* sem espaço: a lista antiga continua lá */ }
    return SEM_ESPACO;
  }
}

export async function telaAdicionar(container, { aoVoltar }) {
  const lista = lerAlunos();
  const n = proximoNumero(lista.length ? lista : [{ n: NUMERO_ATIVO }]);
  if (!n) {
    container.innerHTML = `<div class="pilha tela-ceu"><section class="card pilha-sm"><h1>Celular cheio</h1>
      <p>Este celular já tem ${MAX_ALUNOS} alunos, que é o máximo.</p>
      <button type="button" class="botao" data-acao="voltar">Voltar</button></section></div>`;
    container.querySelector('[data-acao="voltar"]').addEventListener('click', aoVoltar);
    return;
  }
  const atual = lista.length ? null : { n: NUMERO_ATIVO, nome: (await obterPerfil()).nome };
  const nomes = atual ? [atual] : lista;

  const pedirNome = (valor = '') => {
    container.innerHTML = `
      <div class="pilha tela-ceu">
        <form class="card pilha" id="form-aluno" novalidate>
          <h1>Outro aluno neste celular</h1>
          <p class="pequeno">Cada um tem progresso, moedas, cartas e relatório próprios.
            Ao abrir, o app pergunta quem vai estudar.</p>
          <div class="campo">
            <label for="nome-aluno">Nome de quem vai entrar agora</label>
            <input id="nome-aluno" name="nome" autocomplete="off" value="${esc(valor)}" required>
            <span class="erro-campo" id="erro-aluno" role="alert"></span>
          </div>
          <button class="botao" type="submit">Continuar</button>
          <button class="botao botao--secundario botao--voltar" type="button" data-acao="voltar">Voltar</button>
        </form>
      </div>`;
    const form = container.querySelector('#form-aluno');
    form.nome.focus();
    form.querySelector('[data-acao="voltar"]').addEventListener('click', aoVoltar);
    form.addEventListener('submit', (e) => {
      e.preventDefault();
      const nome = form.nome.value.trim().replace(/\s+/g, ' ');
      const erro = nome.length < 3 ? 'Digite o nome (pelo menos 3 letras).'
        : nomeRepetido(nomes, nome) ? 'Já existe um aluno com este nome aqui. Escreva também o sobrenome.' : '';
      form.querySelector('#erro-aluno').textContent = erro;
      if (!erro) pedirSenhas({ n, nome });
      else form.nome.focus();
    });
  };
  const pedirSenhas = (novo) => {
    const doNovo = (deAtual, aoVoltarDaqui) => criarSenha(container, {
      titulo: `Senha de ${primeiroNome(novo.nome)}`, rodape: RODAPE, aoVoltar: aoVoltarDaqui,
      aoCriar: (senha) => gravar(deAtual, { ...novo, senha })
    });
    if (!atual) { doNovo(null, () => pedirNome(novo.nome)); return; }
    const doAtual = () => criarSenha(container, {
      titulo: `Primeiro, a senha de ${primeiroNome(atual.nome)}`, rodape: RODAPE, aoVoltar: () => pedirNome(novo.nome),
      aoCriar: (senha) => { doNovo({ ...atual, senha }, doAtual); }
    });
    doAtual();
  };
  pedirNome();
}

export const render = (container, params, { navegar }) => telaAdicionar(container, { aoVoltar: () => navegar('perfil') });
