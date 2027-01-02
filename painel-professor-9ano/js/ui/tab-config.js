// Aba Configurações: código da turma, metas, limites de risco e PIN. Os cartões de dados (cópia,
// limpar e apagar a turma) ficam em cartoes-dados.js.

import { semReceber } from '../nuvem/receber.js';
import { esquecerNuvem } from '../db/turma-repo.js';
import { db, lerConfig } from '../db/schema.js';
import { esc } from './comum.js';
import { htmlCopia, htmlApagar, ligarDados } from './cartoes-dados.js';
import { htmlDobra, resumir } from './dobra.js';
import { htmlRecado } from './lembrete-copia.js';
import { cartaoAparencia } from './aparencia.js';
import { temPin, definirPin, removerPin } from '../util/pin.js';

const NUMEROS = [
  ['meta_sessoes_semana', 'Meta de sessões por semana', 1, 14],
  ['dias_sem_estudar', 'Dias sem estudar para pedir sua ajuda', 1, 60],
  ['risco_acerto_minimo', 'Acerto mínimo na semana (%)', 1, 100],
  ['risco_dias_sem_exportar', 'Dias sem enviar para acompanhar', 1, 60]
];

// Confere o formulário e devolve { valores } ou { erro }.
export function lerFormulario(form) {
  const turma_codigo = form.turma_codigo.value.trim();
  const turma_nome = form.turma_nome.value.trim();
  if (!turma_codigo) return { erro: 'Informe o código da turma.' };
  if (!turma_nome) return { erro: 'Informe o nome da turma.' };
  const valores = { turma_codigo, turma_nome };
  for (const [chave, rotulo, min, max] of NUMEROS) {
    const n = Number(form[chave].value);
    if (!Number.isInteger(n) || n < min || n > max) return { erro: `${rotulo}: use um número inteiro de ${min} a ${max}.` };
    valores[chave] = n;
  }
  return { valores };
}

const campo = (nome, rotulo, valor, extra = '') =>
  `<label>${rotulo}<input name="${nome}" value="${esc(valor)}" ${extra}></label>`;

const fraseDoPin = () => (temPin() ? 'Ligado: pede o PIN ao abrir' : 'Desligado: o painel abre direto');

export async function renderizar(el, recado = '') {
  const config = await lerConfig();
  const numeros = NUMEROS.map(([k, r, min, max]) => campo(k, r, config[k], `type="number" min="${min}" max="${max}" step="1"`)).join('');
  el.innerHTML = `<h1>Configurações</h1>${htmlRecado(recado)}
    ${htmlDobra('cartao-turma', 'Turma e metas', esc(`${config.turma_nome} · ${config.turma_codigo}`), `<form class="filtros" id="form-config" novalidate>
        ${campo('turma_codigo', 'Código da turma', config.turma_codigo)}
        ${campo('turma_nome', 'Nome da turma', config.turma_nome)}
        ${numeros}
        <button type="submit" class="botao">Salvar</button>
      </form>
      <p class="suave">Arquivos de alunos com código de turma diferente deste são recusados na importação.</p>
      <p class="suave" id="aviso-config" role="status"></p>`)}
    ${await htmlCopia()}
    ${htmlDobra('cartao-pin', 'PIN do painel', fraseDoPin(), `<p class="suave">Salvo só neste aparelho (hash SHA-256), nunca vai para o Git.</p>
      <div class="filtros"><label>Novo PIN (4 a 8 dígitos)<input id="novo-pin" type="password" inputmode="numeric" maxlength="8"></label>
      <button type="button" class="botao" id="salvar-pin">Salvar PIN</button>
      ${temPin() ? '<button type="button" class="botao botao--secundario" id="remover-pin">Remover PIN</button>' : ''}</div>
      <p id="aviso-pin" class="suave" role="status"></p>`)}
    ${htmlApagar()}`;
  el.querySelector('#cartao-copia').after(cartaoAparencia());

  const avisoConfig = el.querySelector('#aviso-config');

  el.querySelector('#form-config').addEventListener('submit', async (e) => {
    e.preventDefault();
    const { valores, erro } = lerFormulario(e.target);
    if (erro) { avisoConfig.textContent = erro; return; }
    await semReceber(async () => { // receber no meio da troca misturaria as duas turmas
      if (valores.turma_codigo !== (await lerConfig()).turma_codigo) await esquecerNuvem();
      await db.config.bulkPut(Object.entries(valores).map(([key, value]) => ({ key, value })));
    });
    document.getElementById('topo-turma').textContent = `${valores.turma_nome} · ${valores.turma_codigo}`;
    resumir(el, 'cartao-turma', `${valores.turma_nome} · ${valores.turma_codigo}`);
    avisoConfig.textContent = 'Configurações salvas.';
  });

  const avisarPin = (texto) => { el.querySelector('#aviso-pin').textContent = texto; resumir(el, 'cartao-pin', fraseDoPin()); };
  el.querySelector('#salvar-pin').addEventListener('click', async () => {
    try { await definirPin(el.querySelector('#novo-pin').value); avisarPin('PIN salvo neste aparelho.'); } catch (erro) { avisarPin(erro.message); }
  });
  el.querySelector('#remover-pin')?.addEventListener('click', () => { removerPin(); avisarPin('PIN removido.'); });

  ligarDados(el, async (frase) => { await renderizar(el, esc(frase)); el.querySelector('#recado')?.focus(); });
}
