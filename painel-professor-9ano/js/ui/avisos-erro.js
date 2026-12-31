// Cartão "Avisos de erro" da aba Turma: o que os alunos marcaram como errado. "Resolvido" só guarda o aviso.
import { db } from '../db/schema.js';
import { lerBase } from '../db/teacher-repo.js';
import { agruparAvisos } from '../analytics/avisos.js';
import { MOTIVOS } from '../compartilhado/motor/avisos.js';
import { respostaCerta } from '../compartilhado/motor/avaliar.js';
import { carregarConteudo, carregarOlimpiadas } from '../conteudo/carregar.js';
import { isoLocal } from '../util/datas.js';
import { esc, pilula } from './comum.js';
import { htmlFigura } from './imagem-questao.js';

const lerResolvidos = async () => (await db.config.get('avisos_resolvidos'))?.value ?? {};

async function acharQuestao(id) {
  if (id.startsWith('olitef_') || id.startsWith('obmep_')) return (await carregarOlimpiadas()).find((q) => q.id === id);
  return (await carregarConteudo()).questoes.find((q) => q.id === id);
}

function htmlGrupo(g) {
  const motivos = Object.entries(g.motivos).map(([m, n]) => `${MOTIVOS[m]}${g.alunos.length > 1 ? ` (${n})` : ''}`).join(', ');
  return `<div class="aviso-linha${g.resolvido ? ' aviso-linha--ok' : ''}">
    <p><strong>${esc(g.questao_id)}</strong> · ${g.alunos.length} ${g.alunos.length === 1 ? 'aluno' : 'alunos'} · <span class="suave">${esc(motivos)}</span><br>
      <span class="suave">${g.alunos.map(esc).join(', ')}</span></p>
    <div class="botoes"><button class="botao" type="button" data-ver="${esc(g.questao_id)}" aria-expanded="false">Ver questão</button>
      <button class="botao" type="button" data-resolver="${esc(g.questao_id)}">${g.resolvido ? 'Reabrir' : 'Resolvido'}</button></div>
    <div class="mensagem" hidden></div></div>`;
}

// Entra no fim da aba; sem nenhum aviso, não aparece.
export async function montarAvisos(el) {
  const grupos = agruparAvisos(await lerBase(), await lerResolvidos());
  el.querySelector('#avisos-erro')?.remove();
  if (!grupos.length) return;
  const abertos = grupos.filter((g) => !g.resolvido).length;
  const secao = document.createElement('section');
  secao.id = 'avisos-erro';
  secao.className = 'cartao';
  secao.innerHTML = `<h2>Avisos de erro ${pilula(abertos ? `${abertos} para ver` : 'tudo visto', abertos ? 'amarelo' : 'verde')}</h2>
    ${grupos.map(htmlGrupo).join('')}
    <p class="suave">"Resolvido" só guarda o aviso, não muda a questão.</p>`;
  el.appendChild(secao);
  secao.addEventListener('click', async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    e.stopPropagation();
    if (b.dataset.resolver) {
      const resolvidos = await lerResolvidos(), id = b.dataset.resolver;
      if (grupos.find((g) => g.questao_id === id).resolvido) delete resolvidos[id];
      else resolvidos[id] = isoLocal();
      await db.config.put({ key: 'avisos_resolvidos', value: resolvidos });
      await montarAvisos(el);
      el.querySelector(`[data-resolver="${CSS.escape(id)}"]`).focus();
    } else {
      const caixa = b.closest('.aviso-linha').querySelector('.mensagem');
      caixa.hidden = !caixa.hidden;
      b.setAttribute('aria-expanded', String(!caixa.hidden));
      const q = await acharQuestao(b.dataset.ver);
      caixa.innerHTML = q ? `<p>${q.enunciado}</p>${htmlFigura(q)}<p><strong>Certa:</strong> ${esc(respostaCerta(q))}</p>` : '<p>Esta questão não está mais no banco.</p>';
    }
  });
}
