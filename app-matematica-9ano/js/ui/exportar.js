// Janela "Exportar progresso": enviar, baixar ou copiar o arquivo do aluno. Usada no Perfil e em "Sair deste celular".
import * as snap from '../export/snapshot.js';
import { esc, abrirModal, toast } from './comum.js';

export async function abrirExportacao(aoConcluir) {
  const snapshot = await snap.gerarSnapshot();
  const nome = snap.nomeArquivo(snapshot);
  const compartilhavel = snap.podeCompartilhar(snapshot);
  let registrado = false;
  const registrar = async (meio) => {
    if (registrado) return;
    registrado = true;
    await snap.confirmarExportacao(snapshot, meio);
  };

  const { el, fechar } = abrirModal(`
    <h2>Exportar progresso</h2>
    <p class="pequeno">Arquivo: <strong>${esc(nome)}</strong></p>
    <p class="pequeno suave">Entregue este arquivo ao professor (por exemplo, pelo WhatsApp da turma
      ou pelo cabo USB na sexta-feira).</p>
    ${compartilhavel ? '<button class="botao" data-acao="compartilhar">Enviar arquivo</button>' : ''}
    <button class="botao ${compartilhavel ? 'botao--secundario' : ''}" data-acao="baixar">Baixar arquivo</button>
    <button class="botao botao--fantasma" data-acao="mostrar">Não baixou? Mostrar o texto do arquivo</button>
    <div class="campo oculto" id="area-json">
      <label for="json-exportado">Copie o texto abaixo e envie ao professor</label>
      <textarea id="json-exportado" readonly>${esc(snap.serializar(snapshot))}</textarea>
      <button class="botao" data-acao="copiar">Copiar JSON</button>
    </div>
    <button class="botao botao--fantasma" data-acao="fechar">Fechar</button>`, { aoFechar: aoConcluir });

  el.addEventListener('click', async (e) => {
    const acao = e.target.closest('[data-acao]')?.dataset.acao;
    if (!acao) return;
    if (acao === 'fechar') fechar();
    if (acao === 'baixar') {
      if (snap.baixar(snapshot)) {
        await registrar('download');
        toast('Download iniciado. Confira a pasta Downloads.');
      } else {
        el.querySelector('#area-json').classList.remove('oculto');
        toast('Não foi possível baixar. Use o botão Copiar JSON.');
      }
    }
    if (acao === 'compartilhar') {
      try {
        await snap.compartilhar(snapshot);
        await registrar('compartilhar');
        toast('Arquivo enviado.');
      } catch (erro) {
        if (erro && erro.name !== 'AbortError') el.querySelector('#area-json').classList.remove('oculto');
      }
    }
    if (acao === 'mostrar') el.querySelector('#area-json').classList.remove('oculto');
    if (acao === 'copiar') {
      const area = el.querySelector('#json-exportado');
      const ok = await snap.copiarTexto(area.value, area);
      if (ok) await registrar('copiar');
      toast(ok ? 'Texto copiado. Cole na conversa com o professor.' : 'Selecione o texto e copie manualmente.');
    }
  });
}
