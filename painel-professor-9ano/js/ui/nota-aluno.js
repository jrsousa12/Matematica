// Anotações do professor na ficha do aluno. Ficam só neste computador e na cópia de segurança; nunca vão para o aluno.
import { db } from '../db/schema.js';
import { esc } from './comum.js';

export const htmlNota = (item) => `<div class="nota-aluno nao-imprimir"><label for="nota-texto">Minhas anotações</label>
  <textarea id="nota-texto" rows="3" maxlength="2000" placeholder="Ex.: senta na frente; conversar sobre frações.">${esc(item.nota ?? '')}</textarea>
  <div class="barra-acao"><button type="button" class="botao" data-nota="${esc(item.aluno.ra)}">Salvar anotação</button>
  <span class="suave" role="status"></span></div></div>`;

export async function salvarNota(botao, item) {
  const caixa = botao.closest('.nota-aluno');
  const texto = caixa.querySelector('textarea').value.trim();
  if (texto) await db.notas.put({ ra: item.aluno.ra, texto, atualizada_em: new Date().toISOString() });
  else await db.notas.delete(item.aluno.ra);
  item.nota = texto;
  caixa.querySelector('[role="status"]').textContent = texto ? 'Anotação salva.' : 'Anotação apagada.';
}
