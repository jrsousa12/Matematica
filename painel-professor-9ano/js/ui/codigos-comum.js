// Peças que os três tipos de código (simulado, desafio e revisão) usam na tela Códigos.
import { esc } from './comum.js';

export const pct = (v) => (v === null || v === undefined ? '-' : `${v}%`);
export const cor = (v) => (v === null ? 'cinza' : v >= 70 ? 'verde' : v >= 50 ? 'amarelo' : 'vermelho');
export const fizeram = (n) => (n ? `${n} ${n === 1 ? 'aluno fez' : 'alunos fizeram'}` : 'ninguém fez ainda');

export const campoNome = (exemplo) => `<label>Nome<input name="nome" placeholder="Ex.: ${exemplo}" maxlength="60"></label>`;
export const campoBimestre = () => `<label>Bimestre<select name="bimestre">${[1, 2, 3, 4].map((b) => `<option value="${b}">${b}º bimestre</option>`).join('')}</select></label>`;
export const campoQuantidade = (rotulo, lista, padrao) => `<label>${rotulo}<select name="quantidade">${lista
  .map((q) => `<option value="${q}" ${q === padrao ? 'selected' : ''}>${q}</option>`).join('')}</select></label>`;
export const botaoGerar = '<button type="submit" class="botao botao--principal">Gerar código</button>';

// As habilidades ficam dobradas: no simulado e no desafio já vêm todas as do bimestre marcadas.
export const htmlEscolherHabs = (resumo, corpo, aberta = false) => `<details class="escolher-habs" ${aberta ? 'open' : ''}><summary><strong>Habilidades</strong>
  <span class="suave" data-resumo-habs>${resumo}</span></summary>${corpo}</details>`;

const caixa = (h, nome) => `<label class="opcao"><input type="checkbox" name="${nome}" value="${esc(h.codigo)}" ${h.questoes ? 'checked' : 'disabled'}>
  <span><strong>${esc(h.codigo)}</strong> ${esc(h.titulo)} <span class="suave">(${h.questoes ? `${h.questoes} questões` : 'sem questões ainda'})</span></span></label>`;

// Liga a lista de habilidades do bimestre a um formulário. Devolve escolhidas() e opcoes(); aoMudar roda a cada mudança.
export function ligarHabilidades(form, nome, opcoesDe, aoMudar = () => {}) {
  const opcoes = () => opcoesDe(Number(form.bimestre.value));
  const escolhidas = () => [...form.querySelectorAll(`input[name=${nome}]:checked`)].map((c) => c.value);
  const contar = () => {
    const n = escolhidas().length, total = opcoes().filter((h) => h.questoes).length;
    form.querySelector('[data-resumo-habs]').textContent = n === total ? `todas as ${total} do bimestre` : `${n} de ${total} do bimestre`;
    aoMudar();
  };
  const desenhar = () => { form.querySelector('.habilidades-grade').innerHTML = opcoes().map((h) => caixa(h, nome)).join(''); contar(); };
  form.addEventListener('change', (e) => { if (e.target.name === 'bimestre') desenhar(); else contar(); });
  desenhar();
  return { escolhidas, opcoes };
}

// Nenhuma habilidade marcada: avisa e abre a lista para o professor escolher.
export function pedirHabilidade(form, aviso, texto) {
  aviso.textContent = texto;
  form.querySelector('.escolher-habs').open = true;
}
