// Celular compartilhado: a senha de 4 números (quatro bolinhas e um teclado na tela; o teclado do computador também serve).
// pedirSenha: entrar com a senha. criarSenha: escolher uma senha nova, digitada duas vezes.
import { esc } from './comum.js';
import { senhaValida } from '../motor/alunos-aparelho.js';

const TECLAS = ['1', '2', '3', '4', '5', '6', '7', '8', '9', '', '0', 'apagar'];
const TAMANHO = 4;

// aoEsquecer: só quem passa mostra o botão "Esqueci a senha".
// aoCompletar(senha): devolve um texto de erro (limpa e deixa tentar de novo) ou nada, quando a tela vai mudar.
export function pedirSenha(container, { titulo, texto = '4 números', rodape = '', voltar = 'Voltar', aoEsquecer, aoCompletar, aoVoltar }) {
  container.innerHTML = `
    <div class="pilha tela-ceu senha">
      <h1 class="centro" id="senha-titulo" tabindex="-1">${esc(titulo)}</h1>
      <p class="pequeno centro" id="senha-texto">${esc(texto)}</p>
      <div class="senha__pontos" aria-hidden="true">${'<i></i>'.repeat(TAMANHO)}</div>
      <p class="sr" role="status" id="senha-conta"></p>
      <p class="senha__erro" role="alert" id="senha-erro"></p>
      <div class="senha__teclas">${TECLAS.map((t) => (t === '' ? '<span></span>'
    : `<button type="button" class="tecla ${t === 'apagar' ? 'tecla--apagar' : ''}" data-senha="${t}">${t === 'apagar' ? 'Apagar' : t}</button>`)).join('')}</div>
      <button type="button" class="botao ${voltar === 'Voltar' ? 'botao--secundario botao--voltar' : 'botao--fantasma'}" data-acao="voltar">${esc(voltar)}</button>
      ${aoEsquecer ? '<button type="button" class="botao botao--fantasma" data-acao="esqueci">Esqueci a senha</button>' : ''}
      ${rodape ? `<p class="pequeno suave centro">${esc(rodape)}</p>` : ''}
    </div>`;
  const tela = container.querySelector('.senha');
  const pontos = [...tela.querySelectorAll('.senha__pontos i')];
  const erro = tela.querySelector('#senha-erro');
  let digitos = '';
  let ocupado = false;

  const mostrar = () => {
    pontos.forEach((p, i) => p.classList.toggle('on', i < digitos.length));
    tela.querySelector('#senha-conta').textContent = digitos ? `${digitos.length} de ${TAMANHO} números` : '';
  };
  async function tocar(t) {
    if (ocupado) return;
    erro.textContent = '';
    digitos = t === 'apagar' ? digitos.slice(0, -1) : digitos + t;
    mostrar();
    if (!senhaValida(digitos)) return;
    ocupado = true;
    const aviso = await aoCompletar(digitos);
    ocupado = false;
    if (!aviso) return;
    digitos = '';
    mostrar();
    erro.textContent = aviso;
  }
  function tecla(e) {
    if (!tela.isConnected) { document.removeEventListener('keydown', tecla); return; }
    if (/^[0-9]$/.test(e.key)) tocar(e.key);
    else if (e.key === 'Backspace') tocar('apagar');
  }
  document.addEventListener('keydown', tecla);
  tela.addEventListener('click', (e) => {
    const t = e.target.closest('[data-senha]')?.dataset.senha;
    if (t) tocar(t);
    else if (e.target.closest('[data-acao="voltar"]') && !ocupado) aoVoltar();
    else if (e.target.closest('[data-acao="esqueci"]') && !ocupado) aoEsquecer();
  });
  tela.querySelector('#senha-titulo').focus({ preventScroll: true });
}

// aoCriar(senha) recebe a senha já repetida certo; devolve um texto de erro ou nada, como em pedirSenha.
export function criarSenha(container, { titulo, rodape, aoCriar, aoVoltar }) {
  const primeira = () => pedirSenha(container, {
    titulo, rodape, texto: 'Escolha 4 números fáceis de lembrar', aoVoltar, aoCompletar: (senha) => { repetir(senha); }
  });
  const repetir = (senha) => pedirSenha(container, {
    titulo, rodape, texto: 'Digite os mesmos 4 números de novo', aoVoltar: primeira,
    aoCompletar: (outra) => (outra === senha ? aoCriar(senha) : 'Não ficou igual. Tente de novo ou volte para escolher outra.')
  });
  primeira();
}
