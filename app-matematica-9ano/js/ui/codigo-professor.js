// Cartão "Código do professor" das Configurações: recebe o código T-XXXX (motor/trilha-adaptada.js).
// Aparece igual para todos e, depois de aceito, só diz "Código aplicado": nenhum rótulo sobre o aluno.
import { grupo } from './ajuste-peca.js';
import { lerCodigoTrilha } from '../motor/trilha-adaptada.js';
import { definirTrilhaAdaptada } from '../db/hab-repo.js';

export const cartaoCodigoProfessor = () => grupo('codigo', 'Código do professor', `
    <p class="pequeno suave">Só se o professor passou um código que começa com T.</p>
    <form id="form-codigo-professor" class="pilha-sm" novalidate>
      <div class="campo campo-codigo">
        <label class="sr" for="codigo-professor">Código</label>
        <input id="codigo-professor" name="codigo" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="T-XXXX">
      </div>
      <p class="pequeno" id="aviso-codigo-professor" role="status"></p>
      <button class="botao botao--secundario botao--compacto" type="submit">Usar código</button>
    </form>`);

export function ligarCodigoProfessor(container) {
  container.querySelector('#form-codigo-professor').addEventListener('submit', async (e) => {
    e.preventDefault();
    const campo = e.target.codigo;
    const aviso = container.querySelector('#aviso-codigo-professor');
    const lido = lerCodigoTrilha(campo.value);
    if (!lido.valido) { aviso.textContent = 'Código não confere. Veja se digitou tudo certo.'; return; }
    await definirTrilhaAdaptada(lido.ligar);
    campo.value = '';
    aviso.textContent = 'Código aplicado.';
  });
}
