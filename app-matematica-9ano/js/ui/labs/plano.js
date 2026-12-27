// Plano cartesiano dos laboratórios (L5 e L6): quadrado de 320 x 320 com a malha, os números e curvas cortadas na borda.
// plano(centro, meia): janela que vai de centro − meia a centro + meia nos dois eixos.

import { numero } from '../../motor/lab-numeros.js';

export function plano([cx, cy], meia) {
  const escala = 304 / (2 * meia);
  const X = (x) => 160 + (x - cx) * escala;
  const Y = (y) => 160 - (y - cy) * escala;
  const inteiros = (c) => { const r = []; for (let v = Math.ceil(c - meia); v <= c + meia; v++) r.push(v); return r; };

  // comNumeros: a malha com eixos e números; sem, só o papel (recorte do "Quem é este?")
  function malha(comNumeros = true) {
    const linhas = inteiros(cx).map((v) => `<path d="M${X(v)} 8V312" stroke="var(--fig-grade)"/>`).join('') + inteiros(cy).map((v) => `<path d="M8 ${Y(v)}H312" stroke="var(--fig-grade)"/>`).join('');
    if (!comNumeros) return linhas;
    const eixos = `<path d="M8 ${Y(0)}H312M${X(0)} 312V8" stroke="var(--cor-texto)" stroke-width="2"/><path d="M306 ${Y(0) - 5}l7 5l-7 5M${X(0) - 5} 14l5 -7l5 7" fill="none" stroke="var(--cor-texto)" stroke-width="2"/>`;
    const n = (v, x, y, lado) => (v ? `<text x="${x}" y="${y}" text-anchor="${lado}" font-size="12" fill="var(--cor-texto-suave)">${numero(v)}</text>` : '');
    return linhas + eixos + inteiros(cx).map((v) => n(v, X(v), Y(0) + 15, 'middle')).join('') + inteiros(cy).map((v) => n(v, X(0) - 5, Y(v) + 4, 'end')).join('');
  }
  // Curva de f, cortada nas bordas do quadro
  function curva(f, cor = '--lab-a') {
    const pontos = Array.from({ length: 121 }, (_, i) => { const x = cx - meia + (i * meia) / 60; return `${X(x).toFixed(1)},${Math.max(-900, Math.min(1200, Y(f(x)))).toFixed(1)}`; });
    return `<svg x="8" y="8" width="304" height="304" viewBox="8 8 304 304"><polyline points="${pontos.join(' ')}" fill="none" stroke="var(${cor})" stroke-width="4" stroke-linejoin="round"/></svg>`;
  }
  const ponto = ([x, y], cor, nome = '', raio = 8) => `<circle cx="${X(x)}" cy="${Y(y)}" r="${raio}" fill="var(${cor})" stroke="var(--cor-superficie)" stroke-width="2"/>${nome ? `<text x="${X(x) + (X(x) > 270 ? -13 : 13)}" y="${Y(y) - 11}" text-anchor="${X(x) > 270 ? 'end' : 'start'}" font-size="17" font-weight="700" fill="var(--cor-texto)" stroke="var(--cor-superficie)" stroke-width="5" paint-order="stroke">${nome}</text>` : ''}`;
  return { X, Y, malha, curva, ponto, de: (px, py) => [cx + (px - 160) / escala, cy - (py - 160) / escala] };
}
