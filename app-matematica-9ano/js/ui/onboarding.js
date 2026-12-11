// Abertura e cadastro (V6.9): céu com as 4 constelações apagadas e o nome do app; cadastro em 2 passos
// (1: o que é e o aviso de privacidade; 2: nome e aceite). Depois do cadastro, o tour de 3 telas (tour.js).
// Os campos de RA e código da turma estão desligados (ver cadastro.js).

import { cadastrar, turmaConfigurada } from '../motor/cadastro.js';
import { esc } from './comum.js';
import { abrirRestauracao } from './restaurar.js';
import { htmlCeuMini } from './ceu-mapa.js';

// Céu do ano todo, ainda apagado (11, 17, 17 e 14 habilidades por bimestre).
export const ceuApagado = () => htmlCeuMini([11, 17, 17, 14].map((n, i) => ({
  numero: i + 1, habilidades: Array.from({ length: n }, (_, k) => ({ codigo: `${i}-${k}`, aberta: false }))
})));

export async function render(container, params, { navegar }) {
  const turma = await turmaConfigurada();
  container.innerHTML = `
    <div class="pilha tela-ceu abertura">
      <div class="pilha-sm centro">
        ${ceuApagado()}
        <h1>Matemática 9º Ano</h1>
        <p>Seu ano de Matemática, estrela por estrela.</p>
        <p class="pequeno passo-cadastro" id="passo">Passo 1 de 2</p>
      </div>

      <div id="passo-1" class="pilha">
        <section class="card pilha-sm" aria-labelledby="titulo-aviso">
          <h2 id="titulo-aviso">Aviso de privacidade</h2>
          <p class="pequeno">Este app foi feito pelo seu professor para a prática de exercícios.
            Ele <strong>não coleta e-mail, telefone, fotos ou localização</strong>.</p>
          <p class="pequeno">Seu nome e seus acertos ficam salvos <strong>apenas neste celular</strong>.
            Uma vez por semana você exporta um arquivo e entrega ao professor, só para acompanhamento
            pedagógico. Não há ranking nem exposição pública.</p>
          <p class="pequeno">Depois do primeiro acesso, o app funciona sem internet. São 10 a 15 minutos por dia.</p>
        </section>
        <button class="botao" type="button" id="continuar">Continuar</button>
        <section class="card pilha-sm">
          <h2>Trocou de celular?</h2>
          <p class="pequeno suave">Se você já usava o app, recupere o seu progresso pelo último arquivo exportado.</p>
          <button class="botao botao--secundario" type="button" id="restaurar">Restaurar meu progresso</button>
        </section>
      </div>

      <form class="card pilha oculto" id="form-cadastro" novalidate>
        <h2>Como você se chama?</h2>
        <div class="campo">
          <label for="nome">Seu nome</label>
          <input id="nome" name="nome" autocomplete="name" required>
          <span class="erro-campo" data-erro="nome"></span>
        </div>
        <label class="caixa-check">
          <input type="checkbox" name="aceite">
          <span>Li o aviso de privacidade e meu responsável assinou o termo de autorização.</span>
        </label>
        <span class="erro-campo" data-erro="aceite"></span>
        <button class="botao" type="submit">Começar</button>
        <button class="botao botao--fantasma" type="button" id="voltar-passo">Voltar</button>
        ${turma.nome ? `<p class="pequeno suave centro">Turma: ${esc(turma.nome)}</p>` : ''}
      </form>
    </div>`;

  const form = container.querySelector('#form-cadastro');
  const passo1 = container.querySelector('#passo-1');
  const irPara = (n) => {
    passo1.classList.toggle('oculto', n !== 1);
    form.classList.toggle('oculto', n !== 2);
    container.querySelector('#passo').textContent = `Passo ${n} de 2`;
    if (n === 2) form.nome.focus();
  };
  container.querySelector('#continuar').addEventListener('click', () => irPara(2));
  container.querySelector('#voltar-passo').addEventListener('click', () => irPara(1));
  container.querySelector('#restaurar').addEventListener('click', () => abrirRestauracao(navegar));
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    const botao = form.querySelector('button[type="submit"]');
    botao.disabled = true;
    const r = await cadastrar({ nome: form.nome.value, aceite: form.aceite.checked });
    form.querySelectorAll('[data-erro]').forEach((el) => { el.textContent = r.erros[el.dataset.erro] || ''; });
    botao.disabled = false;
    if (r.valido) navegar('tour');
    else {
      const primeiro = Object.keys(r.erros)[0];
      const campo = form.querySelector(`[name="${primeiro}"]`);
      if (campo) campo.focus();
    }
  });
}
