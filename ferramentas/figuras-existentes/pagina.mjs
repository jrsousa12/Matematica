// Página de revisão das figuras (vira artefato para o professor): cada cartão mostra antes, depois, a figura e as alternativas,
// com o botão Tirar e a resposta pronta para copiar ("aprovado menos ..."). Função pura; o comando é ferramentas/pagina-figuras.mjs.
import { desenhar } from '../../app-matematica-9ano/js/figuras/figuras.js';
import { NOME_TIPO } from '../conteudo/descrever-tipos.mjs';

const DIF = { facil: 'fácil', media: 'média', dificil: 'difícil' };

const respostas = (q) => {
  if (q.tipo === 'numerica') return `<p class="gab">Resposta: ${q.resposta}</p>`;
  if (q.tipo === 'verdadeiro_falso') return `<p class="gab">Resposta: ${q.correta ? 'verdadeiro' : 'falso'}</p>`;
  return `<ul class="alts">${q.alternativas.map((a, i) => { const l = 'ABCDE'[i], certa = l === q.correta; return `<li${certa ? ' class="certa"' : ''}>${l}) ${a}${certa ? ' (certa)' : ''}</li>`; }).join('')}</ul>`;
};

export function cartao(q, antes) {
  const troca = antes.figura;   // já tinha figura: mostra a de hoje, menor, no lugar do enunciado antigo
  return `<article class="cartao" data-id="${q.id}"><div class="topo"><span class="etq">${q.id} · ${NOME_TIPO[q.tipo]} · ${DIF[q.dificuldade]}</span>`
    + `<button class="tirar" type="button" aria-pressed="false">Tirar</button></div>${troca ? '' : `<p class="antes"><span>Antes:</span> ${antes.enunciado}</p>`}`
    + `<p class="enun">${q.enunciado}</p><div class="fig">${desenhar(q.figura).svg}</div>${respostas(q)}`
    + `${troca ? `<details class="hoje"><summary>Ver a figura de hoje</summary><div class="fig">${desenhar(troca).svg}</div></details>` : ''}</article>`;
}

// grupos = [{ habilidade, novas, antes, comVisual, total }]
export function paginaDasFiguras({ titulo, grupos, estilo, toque }) {
  const n = grupos.reduce((s, g) => s + g.novas.length, 0), nomes = grupos.map((g) => g.habilidade);
  const troca = grupos.every((g) => g.novas.every((q) => g.antes.find((a) => a.id === q.id).figura));
  const intro = troca ? `${n} figuras que mostravam a resposta dão lugar a outras que ajudam sem entregar. O enunciado, o gabarito, as alternativas e as explicações não mudam.`
    : `${n} questões ganham figura. O gabarito, as alternativas e as explicações não mudam; só o enunciado.`;
  const saida = troca ? 'Toque em “Tirar” no que não quiser: a questão fica com a figura de hoje até eu refazer. Depois copie a resposta no fim da tela.' : 'Toque em “Tirar” no que não quiser e copie a resposta no fim da tela.';
  const secoes = grupos.map((g) => {
    const depois = g.comVisual + g.novas.filter((q) => !g.antes.find((a) => a.id === q.id).figura).length;
    return `<section class="band" id="h${g.habilidade}"><h2>${g.habilidade}</h2><p class="mut">${troca ? `${g.novas.length} ${g.novas.length === 1 ? 'troca' : 'trocas'}. A quantidade de questões com figura não muda: ${depois} de ${g.total}.` : `Com figura: de ${g.comVisual} para ${depois} das ${g.total} questões. A meta é ${Math.ceil(g.total / 2)}, então dá para tirar até ${Math.max(0, depois - Math.ceil(g.total / 2))} sem sair dela.`}</p>`
      + `<div class="grade">\n${g.novas.map((q) => cartao(q, g.antes.find((a) => a.id === q.id))).join('\n')}\n</div></section>`;
  });
  return `<!DOCTYPE html>
<html lang="pt-BR">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>${titulo}</title>
<meta name="claude:search" content="Revisão de ${n} questões de matemática do 9º ano ${troca ? 'que trocam de' : 'que ganham'} figura (${nomes.join(' e ')}): enunciado antes e depois, figura, resposta e botão para tirar.">
<meta name="claude:viewport-fit-sides" content="cover">
<link rel="preconnect" href="https://fonts.googleapis.com">
<link href="https://fonts.googleapis.com/css2?family=Lexend:wght@400;600&family=Lilita+One&display=swap" rel="stylesheet">
<style>
${estilo}</style>
</head>
<body data-chave="revisao-${nomes.join('-')}-${n}">
<div class="band"><h1>${titulo}</h1><p class="mut">${intro} ${saida}</p>
<nav>${grupos.map((g) => `<a href="#h${g.habilidade}">${g.habilidade} <span>${g.novas.length}</span></a>`).join('')}</nav></div>
${secoes.join('\n')}
<div class="barra" role="region" aria-label="Sua resposta">
  <p>Sua resposta: <b id="resposta">aprovado</b></p>
  <button class="copiar" id="copiar" type="button">Copiar resposta</button>
</div>
<script>
${toque}</script>
</body>
</html>
`;
}
