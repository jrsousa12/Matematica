// Lógica interativa dos 12 laboratórios da Etapa 9 (F9.1 a F9.12).

import { svgPizza, svgPlano, svgFuncao, svgBarras, svgQuemE } from './labs-svg.js';

export const LABS = [
  { id: 'pizza', cod: 'F9.1', titulo: 'Pizza das frações', sub: 'Frações e equivalência' },
  { id: 'porcentagem', cod: 'F9.2', titulo: 'Loja da porcentagem', sub: 'Descontos, acréscimos e juros' },
  { id: 'mercadinho', cod: 'F9.3', titulo: 'Mercadinho', sub: 'Orçamento e proporção' },
  { id: 'medidas', cod: 'F9.4', titulo: 'Lab de medidas', sub: 'Conversões e notação científica' },
  { id: 'cartesiano', cod: 'F9.5', titulo: 'Plano cartesiano', sub: 'Coordenadas (x, y)' },
  { id: 'equacao', cod: 'F9.6', titulo: 'Equação passo a passo', sub: '1º e 2º grau' },
  { id: 'espaco', cod: 'F9.7', titulo: 'Espaço amostral', sub: 'Probabilidade no 9º ano' },
  { id: 'sorte', cod: 'F9.8', titulo: 'Simulador de sorte', sub: 'Moeda e dados na prática' },
  { id: 'funcao', cod: 'F9.9', titulo: 'Gráfico de função', sub: 'Reta (ax+b) e parábola' },
  { id: 'queme', cod: 'F9.10', titulo: 'Quem é este?', sub: 'Pedaço ampliado' },
  { id: 'sequencia', cod: 'F9.11', titulo: 'Sequência e Compare', sub: 'Pitágoras e funções' },
  { id: 'barras', cod: 'F9.12', titulo: 'Barras e reta numérica', sub: 'Estatística e leitura' }
];

export function montarLab(id, el) {
  if (id === 'pizza') {
    let n = 2, d = 4;
    const draw = () => {
      el.innerHTML = `<div class="pilha-sm centro">${svgPizza(n, d)}
        <p><strong>${n}/${d}</strong> = ${(n / d * 100).toFixed(0)}% (equivalente a ${n * 2}/${d * 2})</p>
        <div class="linha linha--centro">
          <label class="pequeno">Partes <input type="range" min="1" max="${d}" value="${n}" id="l-n"></label>
          <label class="pequeno">Total <input type="range" min="2" max="8" value="${d}" id="l-d"></label>
        </div></div>`;
      el.querySelector('#l-n').oninput = (e) => { n = +e.target.value; draw(); };
      el.querySelector('#l-d').oninput = (e) => { d = +e.target.value; if (n > d) n = d; draw(); };
    };
    return draw();
  }
  if (id === 'porcentagem') {
    let val = 100, taxa = 20, tipo = 'desc';
    const draw = () => {
      const fin = tipo === 'desc' ? val * (1 - taxa / 100) : tipo === 'acr' ? val * (1 + taxa / 100) : val * Math.pow(1 + taxa / 100, 2);
      el.innerHTML = `<div class="pilha-sm">
        <div class="linha"><label class="pequeno">Valor R$ <input id="pv" type="number" value="${val}" style="width:80px"></label>
          <label class="pequeno">Taxa % <input id="pt" type="number" value="${taxa}" style="width:70px"></label></div>
        <div class="linha">
          <button type="button" class="botao botao--compacto" data-tp="desc">Desconto</button>
          <button type="button" class="botao botao--compacto" data-tp="acr">Acréscimo</button>
          <button type="button" class="botao botao--compacto" data-tp="jur">Juros 2m</button>
        </div>
        <p><strong>Resultado: R$ ${fin.toFixed(2).replace('.', ',')}</strong></p></div>`;
      el.querySelectorAll('[data-tp]').forEach((b) => { b.onclick = () => { val = +el.querySelector('#pv').value; taxa = +el.querySelector('#pt').value; tipo = b.dataset.tp; draw(); }; });
    };
    return draw();
  }
  if (id === 'mercadinho') {
    const itens = [{ nome: 'Caderno', p: 18 }, { nome: 'Lápis', p: 4 }, { nome: 'Régua', p: 8 }, { nome: 'Compasso', p: 22 }];
    const sel = new Set([0]);
    const draw = () => {
      const tot = [...sel].reduce((s, i) => s + itens[i].p, 0);
      el.innerHTML = `<div class="pilha-sm"><p class="pequeno">Orçamento: <strong>R$ 30,00</strong> · Gasto: <strong>R$ ${tot},00</strong> (${tot > 30 ? 'passou!' : `sobram R$ ${30 - tot},00`})</p>
        <div class="linha">${itens.map((it, i) => `<button type="button" class="botao botao--compacto ${sel.has(i) ? '' : 'botao--fantasma'}" data-i="${i}">${it.nome} (R$${it.p})</button>`).join('')}</div></div>`;
      el.querySelectorAll('[data-i]').forEach((b) => { b.onclick = () => { const i = +b.dataset.i; sel.has(i) ? sel.delete(i) : sel.add(i); draw(); }; });
    };
    return draw();
  }
  if (id === 'medidas') {
    let km = 150;
    const draw = () => {
      const m = km * 1000;
      const exp = m ? Math.floor(Math.log10(Math.abs(m))) : 0;
      const mant = m ? (m / Math.pow(10, exp)).toFixed(2) : 0;
      el.innerHTML = `<div class="pilha-sm"><label class="pequeno">Distância (km) <input id="mk" type="number" value="${km}" style="width:110px"></label>
        <p class="pequeno">Em metros: <strong>${m.toLocaleString('pt-BR')} m</strong> · Notação científica: <strong>${mant} x 10^${exp} m</strong></p></div>`;
      el.querySelector('#mk').oninput = (e) => { km = +e.target.value || 0; draw(); };
    };
    return draw();
  }
  if (id === 'cartesiano') {
    let x = 2, y = 1;
    const draw = () => {
      el.innerHTML = `<div class="pilha-sm centro">${svgPlano(x, y)}
        <p>Ponto <strong>(${x}, ${y})</strong></p>
        <div class="linha linha--centro">
          <label class="pequeno">x <input type="range" min="-4" max="4" value="${x}" id="px"></label>
          <label class="pequeno">y <input type="range" min="-4" max="4" value="${y}" id="py"></label>
        </div></div>`;
      el.querySelector('#px').oninput = (e) => { x = +e.target.value; draw(); };
      el.querySelector('#py').oninput = (e) => { y = +e.target.value; draw(); };
    };
    return draw();
  }
  if (id === 'equacao') {
    let passo = 0;
    const passos = ['2x + 6 = 14', '2x = 14 - 6  (subtraia 6 dos dois lados)', '2x = 8', 'x = 8 / 2 = 4'];
    const draw = () => {
      el.innerHTML = `<div class="pilha-sm"><p><strong>${passos[passo]}</strong></p>
        <button type="button" class="botao botao--compacto" id="eq-prox">${passo < passos.length - 1 ? 'Próximo passo' : 'Reiniciar'}</button></div>`;
      el.querySelector('#eq-prox').onclick = () => { passo = (passo + 1) % passos.length; draw(); };
    };
    return draw();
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
    let a = 1, b = 0, c = 0;
    const draw = () => {
      el.innerHTML = `<div class="pilha-sm centro">${svgFuncao(a, b, c)}
        <p class="pequeno"><strong>f(x) = ${c ? `${c}x² + ` : ''}${a}x + ${b}</strong></p>
        <div class="linha linha--centro">
          <label class="pequeno">a <input type="range" min="-3" max="3" value="${a}" id="fa"></label>
          <label class="pequeno">b <input type="range" min="-3" max="3" value="${b}" id="fb"></label>
          <label class="pequeno">c (x²) <input type="range" min="-1" max="1" value="${c}" id="fc"></label>
        </div></div>`;
      el.querySelector('#fa').oninput = (e) => { a = +e.target.value; draw(); };
      el.querySelector('#fb').oninput = (e) => { b = +e.target.value; draw(); };
      el.querySelector('#fc').oninput = (e) => { c = +e.target.value; draw(); };
    };
    return draw();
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
