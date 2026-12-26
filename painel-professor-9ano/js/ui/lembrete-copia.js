// Lembrete da cópia de segurança (Firebase N5): aparece na aba Turma 7 dias depois da última cópia baixada.
import { situacaoDaCopia, baixarCopia } from '../db/backup.js';
import { lerConfig } from '../db/schema.js';

export const haDias = (n) => (n === 0 ? 'hoje' : n === 1 ? 'ontem' : `${n} dias atrás`);
export const AVISO_COPIA = 'Cópia baixada. Guarde o arquivo fora deste computador.';

export async function htmlLembrete() {
  const { dias, lembrar } = await situacaoDaCopia();
  if (!lembrar) return '';
  return `<section class="cartao recebido recebido--calmo" id="lembrete-copia"><div><strong>${dias === null ? 'Você ainda não baixou uma cópia de segurança' : `Última cópia de segurança: há ${dias} dias`}</strong>
    <p>Baixe uma cópia${dias === null ? '' : ' nova'} e guarde fora deste computador, em um lugar só seu.</p></div><button class="botao" type="button" id="baixar-copia">Baixar cópia</button></section>`;
}

export async function copiarAgora() {
  await baixarCopia((await lerConfig()).turma_codigo);
  return AVISO_COPIA;
}

// Aviso verde no alto da aba, depois de copiar ou apagar.
export const htmlRecado = (texto) => (texto ? `<section class="cartao recebido aviso-verde" id="recado" role="status" tabindex="-1"><div><strong>${texto}</strong></div></section>` : '');
