// Abertura e cadastro (V6.9, P4c): céu com as 4 constelações apagadas e o nome do app; cadastro em 3 passos
// (1: o que é e o aviso de privacidade; 2: nome e aceite; 3: pele, cabelo e céu do astronauta). O perfil só é criado
// no passo 3. Depois do cadastro, o tour de 3 telas contado pelo astronauta (tour.js).
// Os campos de RA e código da turma estão desligados (ver cadastro.js).

import { cadastrar, turmaConfigurada, validarCadastro } from '../motor/cadastro.js';
import { lerCeu, gravarCeu } from '../db/preferencias.js';
import { aplicarCeu } from './ceu-dia.js';
import { htmlEscolhaAparencia, ligarAparencia } from './aparencia.js';
import { esc } from './comum.js';
import { abrirRestauracao } from './restaurar.js';
import { render as abrirLigar } from './ligar.js';
import { situacaoDoEnvio } from '../nuvem/envio.js';
import { lerAlunos, sairDoAluno, sincronizarNome } from '../db/alunos-aparelho.js';
import { NUMERO_ATIVO } from '../util/aluno-ativo.js';
import { htmlCeuMini } from './ceu-mapa.js';

// Céu do ano todo, ainda apagado (11, 17, 17 e 14 habilidades por bimestre).
export const ceuApagado = () => htmlCeuMini([11, 17, 17, 14].map((n, i) => ({
  numero: i + 1, habilidades: Array.from({ length: n }, (_, k) => ({ codigo: `${i}-${k}`, aberta: false }))
})));

// Com a nuvem, o código do professor é o caminho principal, e o arquivo fica como opção (N4).
const htmlTrocou = (comNuvem) => (comNuvem ? `<section class="card pilha-sm">
          <h2>Já usa o app em outro celular?</h2>
          <p class="pequeno suave">Peça um código novo ao professor. Ele traz o seu progresso para cá.</p>
          <button class="botao botao--secundario" type="button" id="tenho-codigo">Tenho um código</button>
          <details class="ligar__outras"><summary>Tenho o arquivo exportado</summary>
            <button class="botao botao--secundario" type="button" id="restaurar">Restaurar pelo arquivo</button></details>
        </section>` : `<section class="card pilha-sm">
          <h2>Trocou de celular?</h2>
          <p class="pequeno suave">Se você já usava o app, recupere o seu progresso pelo último arquivo exportado.</p>
          <button class="botao botao--secundario" type="button" id="restaurar">Restaurar meu progresso</button>
        </section>`);

const avisoDosDados = (comNuvem) => (comNuvem ? `Seu nome fica salvo <strong>apenas neste celular</strong>. Com o código do professor,
            os seus acertos vão para ele pela internet, sem o seu nome. Sem código, você exporta um arquivo e entrega a ele.`
  : `Seu nome e seus acertos ficam salvos <strong>apenas neste celular</strong>.
            Uma vez por semana você exporta um arquivo e entrega ao professor, só para acompanhamento
            pedagógico.`);

export async function render(container, params, { navegar, passo = 1 }) {
  const nuvem = await situacaoDoEnvio();
  // aoCadastrar: o código era de quem nunca usou a nuvem; segue o cadastro de sempre, já ligado.
  const pelaNuvem = () => abrirLigar(container, [], { navegar, novo: { aoVoltar: () => render(container, params, { navegar }), aoCadastrar: () => render(container, params, { navegar, passo: 2 }) } });
  if (nuvem.estado === 'ligado' && passo === 1 && !nuvem.recebido) { await pelaNuvem(); return; } // a internet caiu, ou faltou o nome
  const turma = await turmaConfigurada();
  const daLista = lerAlunos().find((a) => a.n === NUMERO_ATIVO); // celular compartilhado: o nome já foi digitado
  container.innerHTML = `
    <div class="pilha tela-ceu abertura">
      <div class="pilha-sm centro">
        ${ceuApagado()}
        <h1>Matemática 9º Ano</h1>
        <p>Seu ano de Matemática, estrela por estrela.</p>
        <p class="pequeno passo-cadastro" id="passo">Passo 1 de 3</p>
      </div>

      <div id="passo-1" class="pilha">
        <section class="card pilha-sm" aria-labelledby="titulo-aviso">
          <h2 id="titulo-aviso">Aviso de privacidade</h2>
          <p class="pequeno">Este app foi feito pelo seu professor para a prática de exercícios.
            Ele <strong>não coleta e-mail, telefone, fotos ou localização</strong>.</p>
          <p class="pequeno">${avisoDosDados(nuvem.estado !== 'sem_nuvem')} Não há ranking nem exposição pública.</p>
          <p class="pequeno">Depois do primeiro acesso, o app funciona sem internet. São 10 a 15 minutos por dia.</p>
        </section>
        <button class="botao" type="button" id="continuar">Continuar</button>
        ${htmlTrocou(nuvem.estado !== 'sem_nuvem' && nuvem.estado !== 'ligado')}
        ${daLista ? '<button class="botao botao--fantasma" type="button" id="trocar-aluno">Trocar de aluno</button>' : ''}
      </div>

      <form class="card pilha oculto" id="form-cadastro" novalidate>
        <h2>Como você se chama?</h2>
        <div class="campo">
          <label for="nome">Seu nome</label>
          <input id="nome" name="nome" autocomplete="name" value="${esc(daLista?.nome)}" required>
          <span class="erro-campo" data-erro="nome"></span>
        </div>
        <label class="caixa-check">
          <input type="checkbox" name="aceite">
          <span>Li o aviso de privacidade e meu responsável assinou o termo de autorização.</span>
        </label>
        <span class="erro-campo" data-erro="aceite"></span>
        <button class="botao" type="submit">Continuar</button>
        <button class="botao botao--secundario botao--voltar" type="button" id="voltar-passo">Voltar</button>
        ${turma.nome ? `<p class="pequeno suave centro">Turma: ${esc(turma.nome)}</p>` : ''}
      </form>

      <section class="pilha oculto" id="passo-3" aria-labelledby="titulo-aparencia-cad">
        <h2 id="titulo-aparencia-cad" class="centro">Monte o seu astronauta</h2>
        <div class="apar__astro" data-apar-previa></div>
        <div class="card pilha">
          ${htmlEscolhaAparencia('-cad')}
          <div class="apar__grupo"><b id="apar-ceu">Céu</b>
            <div class="opcoes-letra" role="group" aria-labelledby="apar-ceu">
              <button type="button" class="botao botao--secundario botao--compacto" data-ceu-cad="escuro">Céu escuro</button>
              <button type="button" class="botao botao--secundario botao--compacto" data-ceu-cad="dia-noite">Dia e noite</button>
            </div>
            <p class="pequeno suave">Você pode mudar tudo isso depois, em Configurações.</p>
          </div>
        </div>
        <button class="botao" type="button" id="comecar">Começar</button>
        <button class="botao botao--secundario botao--voltar" type="button" id="voltar-passo-2">Voltar</button>
      </section>
    </div>`;

  const form = container.querySelector('#form-cadastro');
  const passo1 = container.querySelector('#passo-1');
  const passo3 = container.querySelector('#passo-3');
  const irPara = (n) => {
    passo1.classList.toggle('oculto', n !== 1);
    form.classList.toggle('oculto', n !== 2);
    passo3.classList.toggle('oculto', n !== 3);
    container.querySelector('#passo').textContent = `Passo ${n} de 3`;
    if (n === 2) form.nome.focus();
  };
  const marcarCeu = () => container.querySelectorAll('[data-ceu-cad]')
    .forEach((b) => b.setAttribute('aria-pressed', String(b.dataset.ceuCad === lerCeu())));
  marcarCeu();
  ligarAparencia(passo3, passo3.querySelector('[data-apar-previa]'));
  container.querySelectorAll('[data-ceu-cad]').forEach((botao) => botao.addEventListener('click', () => {
    aplicarCeu(gravarCeu(botao.dataset.ceuCad));
    marcarCeu();
  }));
  if (passo !== 1) irPara(passo);
  container.querySelector('#tenho-codigo')?.addEventListener('click', pelaNuvem);
  container.querySelector('#continuar').addEventListener('click', () => irPara(2));
  container.querySelector('#voltar-passo').addEventListener('click', () => irPara(1));
  container.querySelector('#voltar-passo-2').addEventListener('click', () => irPara(2));
  container.querySelector('#restaurar').addEventListener('click', () => abrirRestauracao(navegar));
  container.querySelector('#trocar-aluno')?.addEventListener('click', sairDoAluno);
  const entrada = () => ({ nome: form.nome.value, aceite: form.aceite.checked });
  const mostrarErros = (erros) => {
    form.querySelectorAll('[data-erro]').forEach((el) => { el.textContent = erros[el.dataset.erro] || ''; });
    const primeiro = Object.keys(erros)[0];
    if (primeiro) form.querySelector(`[name="${primeiro}"]`)?.focus();
  };
  // Passo 2 só confere o nome e o aceite; quem cria o perfil é o "Começar" do passo 3.
  form.addEventListener('submit', (e) => {
    e.preventDefault();
    const r = validarCadastro(entrada(), turma.codigo);
    mostrarErros(r.erros);
    if (r.valido) irPara(3);
  });
  const comecar = container.querySelector('#comecar');
  comecar.addEventListener('click', async () => {
    comecar.disabled = true;
    const r = await cadastrar(entrada());
    comecar.disabled = false;
    if (r.valido) { sincronizarNome(r.dados.nome); navegar('tour'); }
    else { irPara(2); mostrarErros(r.erros); }
  });
}
