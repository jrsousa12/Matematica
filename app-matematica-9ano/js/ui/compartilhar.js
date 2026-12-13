// Botão "Compartilhar" da tela de resultado (F7.3): abre o menu de compartilhar do celular (WhatsApp, etc.)
// e, onde não existe, copia o texto. O texto vem de motor/compartilhar.js.

import { textoResultado } from '../motor/compartilhar.js';
import { toast } from './comum.js';

export const botaoCompartilhar = (r) => (textoResultado(r)
  ? '<button class="botao botao--fantasma" id="compartilhar" type="button">Compartilhar o resultado</button>' : '');

export function ligarCompartilhar(container, r) {
  const texto = textoResultado(r);
  container.querySelector('#compartilhar')?.addEventListener('click', async () => {
    try {
      if (navigator.share) { await navigator.share({ text: texto }); return; }
      await navigator.clipboard.writeText(texto);
      toast('Texto copiado. Cole onde quiser.');
    } catch (erro) {
      if (erro?.name !== 'AbortError') toast('Não foi possível compartilhar agora.');
    }
  });
}
