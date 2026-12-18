// Ficha para imprimir (F10.1): escolhe 4 questões da habilidade e monta o texto das questões e do gabarito.
// Funções puras. A tela (js/ui/ficha-imprimir.js) só põe o resultado na página e chama a impressão.

import { respostaCerta } from './avaliar.js';
import { urlImagem } from './imagem.js';

export const QUESTOES_NA_FICHA = 4;
const ORDEM = ['facil', 'media', 'media', 'dificil'];

// Uma fácil, duas médias e uma difícil (se faltar, completa com as outras), sem figura de molde (a questão com imagem entra, decisão C da Fase 6) e sem questão de diagnóstica.
// Sempre as mesmas para a mesma habilidade (ordem do ID), para a folha de um colega ser igual.
export function escolherQuestoesFolha(questoes, habilidade, n = QUESTOES_NA_FICHA) {
  const pool = questoes.filter((q) => q.habilidade === habilidade && q.ativa !== false && q.uso !== 'diagnostica' && !q.figura)
    .sort((a, b) => a.id.localeCompare(b.id));
  const escolhidas = [];
  for (const dif of ORDEM.slice(0, n)) {
    const q = pool.find((x) => x.dificuldade === dif && !escolhidas.includes(x));
    if (q) escolhidas.push(q);
  }
  for (const q of pool) if (escolhidas.length < n && !escolhidas.includes(q)) escolhidas.push(q);
  return escolhidas;
}

const LETRAS = ['A', 'B', 'C', 'D', 'E'];

export function htmlQuestaoImpressa(q, numero) {
  let corpo = '';
  if (['multipla_escolha', 'lacuna', 'predicao'].includes(q.tipo)) {
    corpo = `<ol class="folha__alternativas" type="A">${q.alternativas.map((a) => `<li>${a}</li>`).join('')}</ol>`;
  } else if (q.tipo === 'analise_erro') {
    corpo = `<ol class="folha__alternativas">${(q.linhas || []).map((l) => `<li>${l}</li>`).join('')}</ol><p class="folha__linha">Linha com o erro: ______</p>`;
  } else if (q.tipo === 'ordenar') {
    corpo = `<ul class="folha__alternativas">${(q.itens ?? q.correta).map((a) => `<li>${a}</li>`).join('')}</ul><p class="folha__linha">Ordem certa: ______________________</p>`;
  } else if (q.tipo === 'ligar_pares') {
    corpo = `<p>${(q.esquerda ?? q.correta.map((p) => p[0])).join(' &nbsp;|&nbsp; ')}</p><p>${(q.direita ?? q.correta.map((p) => p[1])).join(' &nbsp;|&nbsp; ')}</p><p class="folha__linha">Pares: ______________________</p>`;
  } else if (q.tipo === 'calculo_guiado') {
    corpo = `<ol class="folha__alternativas">${(q.passos || []).map((p) => `<li>${p} ____________</li>`).join('')}</ol>`;
  } else if (q.tipo === 'verdadeiro_falso') {
    corpo = '<p class="folha__vf">(&nbsp;&nbsp;) Verdadeiro &nbsp;&nbsp;&nbsp; (&nbsp;&nbsp;) Falso</p>';
  } else {
    corpo = '<p class="folha__linha">Resposta: ______________________</p>';
  }
  const url = urlImagem(q);
  const imagem = url ? `<img class="folha__imagem" src="${url}" alt="${String(q.imagem.descricao).replace(/"/g, '&quot;')}">` : '';
  return `<li class="folha__questao">${imagem}<div>${q.enunciado}</div>${corpo}</li>`;
}

// "1) C", "2) 3/4", "3) Falso": a resposta certa de cada questão, na ordem da folha.
export function linhasGabarito(questoes) {
  return questoes.map((q, i) => `${i + 1}) ${['multipla_escolha', 'lacuna', 'predicao'].includes(q.tipo) ? LETRAS[LETRAS.indexOf(respostaCerta(q))] : respostaCerta(q)}`);
}
