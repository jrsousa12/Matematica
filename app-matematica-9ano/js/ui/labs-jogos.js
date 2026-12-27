// Lista dos 12 laboratórios (F9.1 a F9.12) e a lógica dos que ainda não foram reformados. Os reformados têm `carregar` e ficam em
// js/ui/labs/. Quem tem controle deslizante ou campo troca só o resultado: redesenhar tudo solta o dedo e tira o campo do lugar.

import { svgPlano, svgFuncao, svgBarras, svgQuemE } from './labs-svg.js';

export const LABS = [
  { id: 'pizza', cod: 'F9.1', titulo: 'Pizza das frações', sub: 'Frações e equivalência',
    habilidade: '9N1.8', licao: 'Frações equivalentes', carregar: () => import('./labs/pizza.js') },
  { id: 'porcentagem', cod: 'F9.2', titulo: 'Loja da porcentagem', sub: 'Descontos, acréscimos e juros',
    habilidade: '9N2.3', licao: 'Porcentagem básica', carregar: () => import('./labs/porcentagem.js') },
  { id: 'mercadinho', cod: 'F9.3', titulo: 'Mercadinho', sub: 'Orçamento e as quatro operações',
    habilidade: '9N2.1', licao: 'Problemas com as quatro operações', carregar: () => import('./labs/mercadinho.js') },
  { id: 'medidas', cod: 'F9.4', titulo: 'Lab de medidas', sub: 'Conversões e notação científica',
    habilidade: '9M2.1', licao: 'Medidas e conversão de unidades', carregar: () => import('./labs/medidas.js') },
  { id: 'cartesiano', cod: 'F9.5', titulo: 'Plano cartesiano', sub: 'Coordenadas (x, y)' },
  { id: 'equacao', cod: 'F9.6', titulo: 'Equação passo a passo', sub: 'Balança do 1º grau',
    habilidade: '9A1.1', licao: 'Resolver equação do 1º grau', carregar: () => import('./labs/equacao.js') },
  { id: 'espaco', cod: 'F9.7', titulo: 'Espaço amostral', sub: 'Probabilidade no 9º ano' },
  { id: 'sorte', cod: 'F9.8', titulo: 'Simulador de sorte', sub: 'Cara ou coroa na prática' },
  { id: 'funcao', cod: 'F9.9', titulo: 'Gráfico de função', sub: 'Reta (ax+b) e parábola' },
  { id: 'queme', cod: 'F9.10', titulo: 'Quem é este?', sub: 'Pedaço ampliado' },
  { id: 'sequencia', cod: 'F9.11', titulo: 'Sequência e Compare', sub: 'Pitágoras e funções' },
  { id: 'barras', cod: 'F9.12', titulo: 'Barras e reta numérica', sub: 'Estatística e leitura' }
];

// controles: [id, rótulo, mínimo, máximo, valor]; saida(valores) devolve o HTML do resultado
function comControles(el, controles, saida) {
  el.innerHTML = `<div class="pilha-sm centro"><div data-saida></div><div class="linha linha--centro">${controles.map(([id, rotulo, min, max, v]) =>
    `<label class="pequeno">${rotulo} <input type="range" min="${min}" max="${max}" value="${v}" id="${id}"></label>`).join('')}</div></div>`;
  const campos = controles.map(([id]) => el.querySelector(`#${id}`));
  const mostrar = () => { el.querySelector('[data-saida]').innerHTML = saida(campos.map((c) => +c.value)); };
  campos.forEach((c) => { c.oninput = mostrar; });
  mostrar();
}

export function montarLab(id, el) {
  if (id === 'cartesiano') {
    return comControles(el, [['px', 'x', -4, 4, 2], ['py', 'y', -4, 4, 1]], ([x, y]) => `${svgPlano(x, y)}
      <p>Ponto <strong>(${x}, ${y})</strong></p>`);
  }
  if (id === 'espaco') {
    const eventos = ['Cara-Cara', 'Cara-Coroa', 'Coroa-Cara', 'Coroa-Coroa'];
    const marcados = new Set();
    const draw = () => {
      el.innerHTML = `<div class="pilha-sm"><p class="pequeno">Lançando 2 moedas: marque os resultados com pelo menos 1 Cara (${marcados.size}/4 marcados).</p>
        <div class="linha">${eventos.map((ev, i) => `<button type="button" class="botao botao--compacto ${marcados.has(i) ? '' : 'botao--fantasma'}" data-ev="${i}">${ev}</button>`).join('')}</div>
        <p class="pequeno suave">Probabilidade teórica de 1+ Cara: 3/4 (75%).</p></div>`;
      el.querySelectorAll('[data-ev]').forEach((b) => { b.onclick = () => { const i = +b.dataset.ev; marcados.has(i) ? marcados.delete(i) : marcados.add(i); draw(); }; });
    };
    return draw();
  }
  if (id === 'sorte') {
    let caras = 0, coroas = 0;
    const draw = () => {
      const tot = caras + coroas;
      el.innerHTML = `<div class="pilha-sm"><p>Lançamentos: <strong>${tot}</strong> · Cara: <strong>${caras}</strong> (${tot ? Math.round(caras / tot * 100) : 0}%) · Coroa: <strong>${coroas}</strong></p>
        <div class="linha"><button type="button" class="botao botao--compacto" id="l1">Lançar 1x</button>
        <button type="button" class="botao botao--compacto botao--secundario" id="l20">Lançar 20x</button></div></div>`;
      const rodar = (k) => { for (let i = 0; i < k; i++) Math.random() < 0.5 ? caras++ : coroas++; draw(); };
      el.querySelector('#l1').onclick = () => rodar(1);
      el.querySelector('#l20').onclick = () => rodar(20);
    };
    return draw();
  }
  if (id === 'funcao') {
    return comControles(el, [['fa', 'a', -3, 3, 1], ['fb', 'b', -3, 3, 0], ['fc', 'c (x²)', -1, 1, 0]], ([a, b, c]) => `${svgFuncao(a, b, c)}
      <p class="pequeno"><strong>f(x) = ${c ? `${c}x² + ` : ''}${a}x + ${b}</strong></p>`);
  }
  if (id === 'queme') {
    let resp = '';
    const draw = () => {
      el.innerHTML = `<div class="pilha-sm centro">${svgQuemE('parabola')}
        <p class="pequeno">Que gráfico aparece neste recorte?</p>
        <div class="linha linha--centro">
          <button type="button" class="botao botao--compacto" data-r="Reta">Reta (1º grau)</button>
          <button type="button" class="botao botao--compacto" data-r="Parábola">Parábola (2º grau)</button>
        </div><p class="pequeno"><strong>${resp}</strong></p></div>`;
      el.querySelectorAll('[data-r]').forEach((b) => { b.onclick = () => { resp = b.dataset.r === 'Parábola' ? 'Correto! É uma função do 2º grau.' : 'Quase! A curva simétrica é uma parábola.'; draw(); }; });
    };
    return draw();
  }
  if (id === 'sequencia') {
    const ordem = ['Identificar os catetos a e b', 'Elevar a e b ao quadrado', 'Somar a² + b² = c²', 'Tirar a raiz de c²'];
    let idx = 1;
    const draw = () => {
      el.innerHTML = `<div class="pilha-sm"><p class="pequeno">Etapas de Pitágoras (${idx}/${ordem.length}):</p>
        <ol class="pequeno">${ordem.slice(0, idx).map((s) => `<li>${s}</li>`).join('')}</ol>
        <button type="button" class="botao botao--compacto" id="sq-p">${idx < ordem.length ? 'Revelar próxima' : 'Recomeçar'}</button></div>`;
      el.querySelector('#sq-p').onclick = () => { idx = idx < ordem.length ? idx + 1 : 1; draw(); };
    };
    return draw();
  }
  // F9.12 Barras e reta numérica
  let vals = [4, 7, 3, 9];
  const draw = () => {
    el.innerHTML = `<div class="pilha-sm centro">${svgBarras(vals)}
      <p class="pequeno">Média dos 4 valores: <strong>${(vals.reduce((s, v) => s + v, 0) / 4).toFixed(1)}</strong></p>
      <button type="button" class="botao botao--compacto" id="br-sort">Sortear novos dados</button></div>`;
    el.querySelector('#br-sort').onclick = () => { vals = vals.map(() => 2 + Math.floor(Math.random() * 9)); draw(); };
  };
  draw();
}
