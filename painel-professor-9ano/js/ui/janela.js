// Janela (dialog) das abas Turma e Configurações: uma só na página, com aviso no rodapé e botões ligados por nome.
import { esc } from './comum.js';

// semFechar: enquanto apaga, para a janela não sumir no meio.
export function abrir(titulo, corpo, { semFechar = false } = {}) {
  let j = document.getElementById('janela-turma');
  if (!j) {
    j = document.createElement('dialog');
    j.id = 'janela-turma';
    j.className = 'modal';
    j.setAttribute('aria-labelledby', 'janela-turma-titulo');
    document.body.append(j);
  }
  j.innerHTML = `<header class="modal__topo nao-imprimir"><h2 id="janela-turma-titulo">${esc(titulo)}</h2>${semFechar ? '' : '<button class="botao" type="button" data-fechar>Fechar</button>'}</header>
    ${corpo}<p class="suave nao-imprimir" id="janela-aviso" role="status"></p>`;
  j.onclick = null;
  j.oninput = null;
  j.oncancel = semFechar ? (e) => e.preventDefault() : null;
  if (!j.open) j.showModal();
  return j;
}

const dizer = (j, texto) => { j.querySelector('#janela-aviso').textContent = texto; };

// Liga os cliques comuns. acoes: { nome: async (botao) => frase de erro ou null }; null (deu certo) fecha a janela.
export function ligar(j, acoes = {}) {
  j.onclick = async (e) => {
    const b = e.target.closest('button');
    if (e.target === j || b?.hasAttribute('data-fechar')) { j.close(); return; }
    if (b?.hasAttribute('data-imprimir')) { window.print(); return; }
    const acao = acoes[b?.dataset.faz];
    if (!acao) return;
    b.disabled = true;
    const erro = await acao(b);
    b.disabled = false;
    if (erro) dizer(j, erro); else if (erro === null) j.close();
  };
}
