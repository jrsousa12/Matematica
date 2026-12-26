// Curiosidade do dia (F4.5): o astronauta entra voando na Início e conta um fato de Matemática num balão,
// uma vez por dia (prévia B aprovada em 26/12/2026). Fechou, só volta no dia seguinte. Sem texto, nada aparece.

import { carregarCuriosidades } from '../util/extras.js';
import { escolherCurioso } from '../motor/curiosidade.js';
import { curiosidadeVista, marcarCuriosidadeVista } from '../db/preferencias.js';
import { carregarPose, htmlMascote } from './mascote.js';
import { hoje } from '../util/datas.js';
import { esc } from './comum.js';

export async function textoCuriosidade(r) {
  const c = escolherCurioso(await carregarCuriosidades(), { dia: hoje(), habilidade: r.habilidade?.codigo, bimestre: r.habilidade?.bimestre });
  return c ? c.texto : null;
}

// Outra janela já está na frente (baú, story aberto ou folha da trilha): a curiosidade espera a próxima visita.
const ocupada = () => Boolean(document.querySelector('.bau-tela, .sv, dialog[open], .folha'));

// Abre o aviso dentro da tela dada (ele sai junto se o aluno mudar de tela). r = resumoHome(); tocou() diz se o aluno
// já tocou em algo: aí ele está indo para outro lugar e o aviso não aparece no meio do caminho.
export async function mostrarCuriosidade(raiz, r, tocou = () => false) {
  const dia = hoje();
  if (curiosidadeVista(dia)) return;
  const texto = await textoCuriosidade(r);
  if (!texto) return;
  const svg = htmlMascote(await carregarPose('apontando'), 'mascote--respira');
  if (!raiz.isConnected || tocou() || ocupada()) return;
  const nome = String(r.nome || '').trim().split(/\s+/)[0];
  const janela = document.createElement('dialog');
  janela.className = 'curiosa';
  janela.setAttribute('aria-labelledby', 'curiosa-titulo');
  janela.innerHTML = `<div class="curiosa__balao">
      <button type="button" class="curiosa__x" data-curiosa-fechar aria-label="Fechar"><svg viewBox="0 0 24 24" width="14" height="14" aria-hidden="true" stroke="currentColor" stroke-width="3.5" stroke-linecap="round"><path d="M5 5l14 14M19 5L5 19"/></svg></button>
      <small>Curiosidade do dia</small>
      <h2 id="curiosa-titulo">${nome ? `${esc(nome)}, você sabia?` : 'Você sabia?'}</h2>
      <p>${esc(texto)}</p>
      <button type="button" class="botao botao--primario" data-curiosa-fechar>Que legal!</button>
    </div>${svg ? `<span class="curiosa__astro" aria-hidden="true">${svg}</span>` : ''}`;
  const fechar = () => { marcarCuriosidadeVista(dia); janela.remove(); };
  janela.addEventListener('click', (e) => { if (e.target.closest('[data-curiosa-fechar]')) fechar(); });
  janela.addEventListener('cancel', fechar); // Esc ou o Voltar do Android
  raiz.append(janela);
  janela.showModal();
}
