// Projeção da revisão na sala: uma questão por vez, em letra grande; a resposta só aparece quando o professor manda.
import { respostaCerta, LETRAS } from '../compartilhado/motor/avaliar.js';
import { ordemInicial, colunasPares } from '../compartilhado/motor/embaralhar.js';
import { htmlFigura } from './imagem-questao.js';
import { esc } from './comum.js';

// O que o aluno vê para escolher, por tipo. certa = posição da alternativa certa (-1: não é de escolha).
function escolhas(q, mostrar) {
  const lista = (itens, certa = -1) => `<ol class="proj-opcoes">${itens.map((t, i) => `<li class="${mostrar && i === certa ? 'certa' : ''}">${t}</li>`).join('')}</ol>`;
  if (['multipla_escolha', 'lacuna', 'predicao'].includes(q.tipo)) {
    return lista(q.alternativas.map((a, i) => `<b>${LETRAS[i]})</b> ${a}`), LETRAS.indexOf(q.correta));
  }
  if (q.tipo === 'verdadeiro_falso') return lista(['Verdadeiro', 'Falso'], q.correta ? 0 : 1);
  if (q.tipo === 'analise_erro') return lista(q.linhas.map((l, i) => `<b>${i + 1}.</b> ${l}`), Number(q.correta) - 1);
  if (q.tipo === 'ordenar') return `<p class="suave">Coloquem em ordem:</p>${lista(ordemInicial(q).map(esc))}`;
  if (q.tipo === 'ligar_pares') {
    const c = colunasPares(q);
    return `<div class="proj-pares">${lista(c.esquerda.map(esc))}${lista(c.direita.map(esc))}</div>`;
  }
  if (q.tipo === 'calculo_guiado') return lista(q.passos.map((p, i) => `<b>${i + 1}.</b> ${p}`));
  return '';
}

// Desenha em `el` e cuida dos botões. itens: questoesDaRevisao(); titulos: Map código → título.
export function projetar(el, itens, titulos) {
  let n = 0;
  let mostrar = false;
  const desenhar = () => {
    const { questao: q, habilidade } = itens[n];
    const porque = (q.explicacao_acerto ?? '').replace(/^(Correto|Certo|Isso)!\s*/, '');
    el.innerHTML = `<div class="projecao">
      <p class="suave">${esc(titulos.get(habilidade) ?? habilidade)} · questão ${n + 1} de ${itens.length}</p>
      ${htmlFigura(q)}<div class="proj-enunciado">${q.enunciado}</div>${escolhas(q, mostrar)}
      ${mostrar ? `<div class="proj-resposta" role="status"><p><strong>Resposta: ${esc(respostaCerta(q))}</strong></p><p>${porque}</p></div>` : ''}
      <div class="proj-botoes">
        <button type="button" class="botao" data-proj="ver">${mostrar ? 'Esconder resposta' : 'Mostrar resposta'}</button>
        <button type="button" class="botao" data-proj="-1" ${n === 0 ? 'disabled' : ''}>Anterior</button>
        <button type="button" class="botao" data-proj="1" ${n === itens.length - 1 ? 'disabled' : ''}>Próxima</button>
        <button type="button" class="botao" data-proj="cheia">Tela cheia</button>
      </div></div>`;
  };
  el.onclick = (e) => {
    const acao = e.target.closest('[data-proj]')?.dataset.proj;
    if (!acao) return;
    if (acao === 'cheia') { // nem todo navegador deixa; sem tela cheia a projeção continua igual
      (document.fullscreenElement ? document.exitFullscreen() : el.requestFullscreen?.())?.catch(() => {});
      return;
    }
    if (acao === 'ver') mostrar = !mostrar;
    else { n += Number(acao); mostrar = false; }
    desenhar();
  };
  desenhar();
}
