// "Avisar erro nesta questão": o botão da correção e a janela com os motivos. Um único ouvinte, ligado na abertura do app.
import { MOTIVOS } from '../motor/avisos.js';
import { avisarErro, jaAvisou } from '../db/avisos-repo.js';
import { enviarDepois } from '../nuvem/envio.js';

const BANDEIRA = '<svg viewBox="0 0 24 24" width="18" height="18" aria-hidden="true"><path d="M5 21V4h11l-1.5 4L16 12H5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>';

export const htmlBotaoAviso = (q) => `<button type="button" class="botao botao--fantasma botao--compacto aviso-erro" data-avisar="${q.id}">${BANDEIRA} <span>Avisar erro nesta questão</span></button>`;

function marcarEnviado(botao) {
  botao.disabled = true;
  botao.classList.add('aviso-erro--enviado');
  botao.querySelector('span').textContent = 'Aviso enviado. Obrigado!';
}

function abrirJanela(botao) {
  const janela = document.createElement('dialog');
  janela.className = 'aviso-janela';
  janela.setAttribute('aria-labelledby', 'aviso-titulo');
  janela.innerHTML = `<div class="pilha-sm"><h2 id="aviso-titulo">O que parece errado?</h2>
    ${Object.entries(MOTIVOS).map(([id, texto]) => `<button type="button" class="botao botao--secundario aviso-motivo" data-motivo="${id}" aria-pressed="false">${texto}</button>`).join('')}
    <button type="button" class="botao" data-enviar disabled>Enviar ao professor</button>
    <button type="button" class="botao botao--fantasma" data-cancelar>Cancelar</button></div>`;
  document.body.appendChild(janela);
  let motivo = null;
  janela.addEventListener('close', () => janela.remove());
  janela.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.motivo) {
      motivo = b.dataset.motivo;
      janela.querySelectorAll('[data-motivo]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
      janela.querySelector('[data-enviar]').disabled = false;
    } else if (b.hasAttribute('data-enviar')) {
      b.disabled = true;
      await avisarErro(botao.dataset.avisar, motivo);
      marcarEnviado(botao);
      janela.close();
      enviarDepois();
    } else janela.close();
  });
  janela.showModal();
}

export function ligarAvisoErro() {
  document.addEventListener('click', async (e) => {
    const botao = e.target.closest?.('[data-avisar]');
    if (!botao || botao.disabled) return;
    if (await jaAvisou(botao.dataset.avisar)) marcarEnviado(botao);
    else abrirJanela(botao);
  });
  window.addEventListener('hashchange', () => document.querySelector('.aviso-janela')?.close());
}
