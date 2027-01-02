// Quadro "Medalhas da turma" (P5e): quantos alunos têm cada medalha de constância e de superação.

import { contarMedalhas } from '../analytics/medalhas.js';
import { esc } from './comum.js';

export function htmlQuadroMedalhas(itens, nomeTurma = 'Turma') {
  const q = contarMedalhas(itens);
  return `<section class="cartao quadro-medalhas"><h2>Medalhas da turma</h2>
    <div class="tabela-rolagem"><table class="tabela tabela--cartoes"><thead><tr><th>Turma</th>${q.colunas.map((c) => `<th>${esc(c.titulo)}</th>`).join('')}</tr></thead>
    <tbody><tr><td>${esc(nomeTurma)} (${q.total} aluno${q.total === 1 ? '' : 's'})</td>${q.colunas.map((c) => `<td data-medalha="${c.id}" data-rotulo="${esc(c.titulo)}">${c.alunos}</td>`).join('')}</tr></tbody></table></div>
    <p class="suave">Só conta quantos alunos têm cada medalha. Não ordena nem compara alunos.</p></section>`;
}
