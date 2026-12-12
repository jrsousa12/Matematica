// Aba Questões (F2.6, modo professor): o professor escolhe uma habilidade e percorre as questões com a resposta certa
// e as explicações à mostra, para usar em sala. Só leitura: não grava nada. O conteúdo vem de js/data/2027/.

import { carregarConteudo } from '../conteudo/carregar.js';
import { esc } from './comum.js';

const LETRAS = ['A', 'B', 'C', 'D'];
const DIFICULDADE = { facil: 'Fácil', media: 'Média', dificil: 'Difícil' };

// O texto da questão já traz HTML próprio do conteúdo (frações em <span class="frac">); só a figura vira descrição.
function htmlFigura(q) {
  return q.figura?.descricao ? `<p class="questao-figura suave">Figura: ${esc(q.figura.descricao)}</p>` : '';
}

function htmlAlternativas(q) {
  if (q.tipo === 'multipla_escolha') {
    return `<ul class="alternativas alternativas--grande">${q.alternativas.map((alt, i) => {
      const letra = LETRAS[i];
      const certa = letra === q.correta;
      const motivo = !certa && q.explicacao_alternativas?.[letra];
      return `<li class="${certa ? 'certa' : ''}"><strong>${letra})</strong> ${alt}${certa ? ' <span class="selo-certa">resposta certa</span>' : ''}
        ${motivo ? `<div class="motivo">${motivo}</div>` : ''}</li>`;
    }).join('')}</ul>`;
  }
  if (q.tipo === 'verdadeiro_falso') {
    return `<p class="resposta-grande">Resposta certa: <strong>${q.correta ? 'Verdadeiro' : 'Falso'}</strong></p>`;
  }
  const erros = (q.erros_previstos ?? []).map((e) => `<li><strong>${esc(e.resposta)}</strong>: ${esc(e.motivo)}</li>`).join('');
  return `<p class="resposta-grande">Resposta certa: <strong>${esc(q.resposta)}</strong></p>
    ${erros ? `<p class="suave">Erros previstos:</p><ul class="alternativas">${erros}</ul>` : ''}`;
}

function htmlQuestao(q, posicao, total) {
  return `<article class="questao-professor">
    <p class="suave">Questão ${posicao} de ${total} · ${esc(q.id)} · ${esc(DIFICULDADE[q.dificuldade] ?? q.dificuldade ?? '')}</p>
    <p class="enunciado-grande">${q.enunciado}</p>${htmlFigura(q)}
    ${htmlAlternativas(q)}
    <div class="explicacao"><p><strong>Se acertar:</strong> ${q.explicacao_acerto ?? ''}</p>
      <p><strong>Se errar:</strong> ${q.explicacao_erro ?? ''}</p></div></article>`;
}

export async function renderizar(el) {
  const conteudo = await carregarConteudo();
  const porHab = new Map();
  for (const q of conteudo.questoes) if (q.ativa !== false) (porHab.get(q.habilidade) ?? porHab.set(q.habilidade, []).get(q.habilidade)).push(q);
  const habilidades = conteudo.habilidades.filter((h) => porHab.has(h.codigo));
  el.innerHTML = `<h1>Questões</h1>
    <section class="cartao"><p class="suave">Modo professor: veja cada questão com a resposta certa e as explicações. Não grava nada e não aparece para os alunos.</p>
      <div class="filtros"><label>Habilidade<select id="sel-habilidade">${habilidades.map((h) =>
        `<option value="${esc(h.codigo)}">${esc(h.codigo)} · ${esc(h.titulo)} (${porHab.get(h.codigo).length})</option>`).join('')}</select></label></div>
      <div class="navegacao-questoes"><button type="button" class="botao" id="q-anterior">Anterior</button>
        <button type="button" class="botao" id="q-proxima">Próxima</button></div>
      <div id="questao-atual" aria-live="polite"></div></section>`;
  if (!habilidades.length) { el.querySelector('#questao-atual').textContent = 'Nenhuma questão publicada.'; return; }
  const sel = el.querySelector('#sel-habilidade');
  let indice = 0;
  const desenhar = () => {
    const lista = porHab.get(sel.value);
    indice = Math.max(0, Math.min(indice, lista.length - 1));
    el.querySelector('#questao-atual').innerHTML = htmlQuestao(lista[indice], indice + 1, lista.length);
    el.querySelector('#q-anterior').disabled = indice === 0;
    el.querySelector('#q-proxima').disabled = indice === lista.length - 1;
  };
  sel.addEventListener('change', () => { indice = 0; desenhar(); });
  el.querySelector('#q-anterior').addEventListener('click', () => { indice--; desenhar(); });
  el.querySelector('#q-proxima').addEventListener('click', () => { indice++; desenhar(); });
  desenhar();
}
