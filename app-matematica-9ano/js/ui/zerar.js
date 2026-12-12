// Cartão "Zerar progresso" das Configurações (F1.4): o aluno apaga o próprio progresso, depois de ser avisado
// para exportar e de digitar ZERAR. Não mexe no professor: o painel só perde o aluno quando ele entrega um arquivo novo.
import { zerarProgresso } from '../db/zerar.js';
import { abrirModal } from './comum.js';

export const cartaoZerar = () => `<section class="card pilha-sm">
    <h2>Zerar progresso</h2>
    <p class="pequeno suave">Apaga tudo o que você fez neste celular (pontos, moedas, medalhas e habilidades) e volta ao cadastro.
      Não dá para desfazer.</p>
    <button type="button" class="botao botao--secundario botao--compacto" data-acao="zerar">Zerar meu progresso</button>
  </section>`;

export function ligarZerar(container) {
  container.querySelector('[data-acao="zerar"]')?.addEventListener('click', abrirConfirmacao);
}

function abrirConfirmacao() {
  const { el, fechar } = abrirModal(`
    <h2>Zerar o progresso?</h2>
    <p class="pequeno"><strong>Exporte antes.</strong> Com o arquivo exportado você consegue voltar depois
      (Perfil, "Já uso o app em outro celular"). Sem ele, tudo se perde.</p>
    <a class="botao botao--secundario" href="#/perfil/exportar" data-acao="exportar">Exportar agora</a>
    <div class="campo">
      <label for="palavra-zerar">Para confirmar, digite ZERAR</label>
      <input type="text" id="palavra-zerar" autocomplete="off" autocapitalize="characters" spellcheck="false">
    </div>
    <p class="erro-campo" id="erro-zerar" role="alert"></p>
    <button class="botao" data-acao="confirmar" disabled>Apagar tudo</button>
    <button class="botao botao--fantasma" data-acao="fechar">Cancelar</button>`);
  const campo = el.querySelector('#palavra-zerar');
  const botao = el.querySelector('[data-acao="confirmar"]');
  campo.addEventListener('input', () => { botao.disabled = campo.value.trim().toUpperCase() !== 'ZERAR'; });
  el.addEventListener('click', async (e) => {
    const acao = e.target.closest('[data-acao]')?.dataset.acao;
    if (acao === 'fechar' || acao === 'exportar') fechar();
    if (acao !== 'confirmar' || botao.disabled) return;
    botao.disabled = true;
    try {
      await zerarProgresso();
    } catch (falha) {
      botao.disabled = false;
      el.querySelector('#erro-zerar').textContent = 'Não foi possível zerar. Tente de novo.';
      return;
    }
    location.hash = '#/';
    location.reload();
  });
}
