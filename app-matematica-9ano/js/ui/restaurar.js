// Troca de celular: o aluno abre o último arquivo exportado (ou cola o texto) e volta de onde parou.

import { lerExportacao, paraBanco } from '../export/restaurar-2.js';
import { listarHabilidades, restaurarProgresso } from '../db/hab-repo.js';
import { abrirModal, esc } from './comum.js';
import { gravarVisual, IDS_VISUAIS } from '../db/preferencias.js';
import { aplicarVisual } from './visual.js';

export function abrirRestauracao(navegar) {
  const { el, fechar } = abrirModal(`
    <h2>Já uso o app em outro celular</h2>
    <p class="pequeno suave">Abra o último arquivo que você exportou (ele termina em .json) ou cole o texto dele.
      Você volta de onde parou na data da exportação.</p>
    <div class="campo">
      <label for="arquivo-progresso">Arquivo de progresso</label>
      <input type="file" id="arquivo-progresso" accept=".json,application/json">
    </div>
    <div class="campo">
      <label for="texto-progresso">Ou cole o texto aqui</label>
      <textarea id="texto-progresso" rows="4" spellcheck="false"></textarea>
    </div>
    <p class="erro-campo" id="erro-restaurar" role="alert"></p>
    <button class="botao" data-acao="restaurar">Restaurar meu progresso</button>
    <button class="botao botao--fantasma" data-acao="fechar">Cancelar</button>`);

  const erro = (msg) => { el.querySelector('#erro-restaurar').innerHTML = esc(msg); };
  el.querySelector('#arquivo-progresso').addEventListener('change', async (e) => {
    const arquivo = e.target.files[0];
    if (arquivo) el.querySelector('#texto-progresso').value = await arquivo.text();
  });
  el.addEventListener('click', async (e) => {
    const acao = e.target.closest('[data-acao]')?.dataset.acao;
    if (acao === 'fechar') fechar();
    if (acao !== 'restaurar') return;
    const lido = lerExportacao(el.querySelector('#texto-progresso').value);
    if (!lido.ok) return erro(lido.erro);
    e.target.disabled = true;
    try {
      await restaurarProgresso(paraBanco(lido.snapshot, await listarHabilidades()));
    } catch (falha) {
      e.target.disabled = false;
      return erro('Não foi possível restaurar. Tente de novo.');
    }
    const visual = lido.snapshot.preferencias?.visual; // troca de celular: o celular novo abre com o visual de antes
    if (IDS_VISUAIS.includes(visual)) { gravarVisual(visual, IDS_VISUAIS); aplicarVisual(); } // no principal, abre na Constelação (P1e)
    fechar();
    navegar('home');
  });
}
