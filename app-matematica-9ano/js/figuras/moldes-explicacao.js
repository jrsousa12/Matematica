// Moldes de explicação: passos numerados e resolução de conta alinhada pelo sinal de igual.
// Podem levar uma figura de qualquer molde em cima. Animados, os passos aparecem um a um (como no projeto de Física).
import { COR, circulo, texto, passo, quebrar, largura, r2 } from './pecas.js';
import { lista, texto as txt, juntar } from './regras.js';

// Figura interna como <svg> aninhado (o conferidor mede o texto de cada figura separadamente).
function figuraNoTopo(fig, ctx, W) {
  if (!fig) return { s: '', h: 0 };
  const f = ctx.corpoDe(fig), esc = Math.min(1, (W - 20) / f.larg), w = f.larg * esc, h = f.alt * esc;
  return { s: `<svg x="${r2((W - w) / 2)}" y="8" width="${r2(w)}" height="${r2(h)}" viewBox="0 0 ${r2(f.larg)} ${r2(f.alt)}">${f.corpo}</svg>`, h: h + 16 };
}

const conferirFigura = (d, ctx) => (d.figura ? ctx.validar(d.figura).map((m) => `figura: ${m}`) : []);
const textoPasso = (p) => (typeof p === 'string' ? p : p?.texto);

const passos = {
  explicacao: true,
  resumo: 'Explicação em passos numerados (até 6), com figura opcional em cima; animada, cada passo aparece por vez.',
  habilidades: ['todas'],
  campos: { passos: 'lista de textos (ou { "texto": "...", "destaque": true } para o passo principal)', titulo: 'opcional',
    figura: 'opcional: { "molde": "...", "dados": { ... } } desenhada acima dos passos' },
  exemplo: { titulo: 'Fração de um número', figura: { molde: 'fracao_barra', dados: { partes: 4, pintadas: 3 } },
    passos: ['Divida 20 em 4 partes iguais: 20 ÷ 4 = 5.', 'Cada parte vale 5. Pegue 3 partes.', { texto: '3 × 5 = 15. Então 3/4 de 20 = 15.', destaque: true }] },
  conferir(d, ctx) {
    const e = juntar(lista(d, 'passos', 1, 6), txt(d, 'titulo', 40));
    if (e.length) return e;
    const ruins = d.passos.flatMap((p, i) => (typeof textoPasso(p) === 'string' && textoPasso(p).length <= 160 ? [] : [`passo ${i + 1}: texto de até 160 caracteres`]));
    return [...ruins, ...conferirFigura(d, ctx)];
  },
  descrever: (d) => (d.titulo ? `${d.titulo}. ` : '') + d.passos.map((p, i) => `Passo ${i + 1}: ${textoPasso(p)}`).join(' '),
  desenhar(d, ctx) {
    const W = 340, fig = figuraNoTopo(d.figura, ctx, W);
    let y = fig.h + (d.titulo ? 24 : 10), corpo = fig.s + (d.titulo ? texto(W / 2, fig.h + 16, d.titulo, { negrito: true }) : '');
    d.passos.forEach((p, i) => {
      const linhas = quebrar(textoPasso(p), 34), dest = typeof p === 'object' && p.destaque;
      let s = circulo(20, y + 10, 10, { preenche: dest ? COR.destaque : COR.suave }) + texto(20, y + 10, String(i + 1), { tam: 12, negrito: true, meio: true, cor: dest ? '#ffffff' : COR.traco });
      linhas.forEach((l, k) => { s += texto(38, y + 15 + k * 19, l, { tam: 14, ancora: 'start', negrito: dest, cor: dest ? COR.destaque : COR.traco }); });
      corpo += passo(i, s, 1.2);
      y += linhas.length * 19 + 12;
    });
    return { larg: W, alt: y + 4, corpo };
  },
};

const SINAIS = /(=|≤|≥|<|>|≠)/;
const resolucao = {
  explicacao: true,
  resumo: 'Resolução de conta ou equação, linha por linha, alinhada pelo sinal de igual, com nota de cada passagem.',
  habilidades: ['9A1.1', '9A1.7', '9N1.5', '9N2.1'],
  campos: { linhas: 'lista de linhas da conta, ex.: ["2x + 3 = 11", "2x = 8", "x = 4"] (2 a 8)',
    notas: 'opcional: o que foi feito para chegar a cada linha a partir da 2ª, ex.: [null, "tirei 3 dos dois lados", "dividi os dois lados por 2"]',
    dados: 'opcional: lista de dados do problema, mostrada antes da conta', titulo: 'opcional', figura: 'opcional: figura em cima' },
  exemplo: { titulo: 'Resolvendo a equação', linhas: ['2x + 3 = 11', '2x = 11 − 3', '2x = 8', 'x = 8 ÷ 2', 'x = 4'],
    notas: [null, 'o 3 passa subtraindo', null, 'o 2 passa dividindo', null] },
  conferir(d, ctx) {
    const e = juntar(lista(d, 'linhas', 2, 8), lista(d, 'notas', 0, 8, true), lista(d, 'dados', 0, 4, true), txt(d, 'titulo', 40));
    if (e.length) return e;
    if (d.notas && d.notas.length > d.linhas.length) return ['há mais notas que linhas'];
    return [...d.linhas.flatMap((l, i) => (typeof l === 'string' && l.length <= 32 ? [] : [`linha ${i + 1}: texto de até 32 caracteres`])), ...conferirFigura(d, ctx)];
  },
  descrever: (d) => (d.titulo ? `${d.titulo}. ` : '') + (d.dados?.length ? `Dados: ${d.dados.join('; ')}. ` : '')
    + d.linhas.map((l, i) => (d.notas?.[i] ? `${d.notas[i]}: ${l}` : l)).join('. ') + '.',
  desenhar(d, ctx) {
    const W = 340, tam = 17, fig = figuraNoTopo(d.figura, ctx, W);
    let y = fig.h + 8, corpo = fig.s, k = 0;
    if (d.titulo) { corpo += texto(W / 2, y + 12, d.titulo, { negrito: true }); y += 24; }
    (d.dados ?? []).forEach((t) => { corpo += passo(k++, texto(16, y + 14, t, { tam: 13, ancora: 'start' }), 1); y += 20; });
    const partes = d.linhas.map((l) => { const m = l.split(SINAIS); return m.length > 1 ? [m[0].trim(), m[1], m.slice(2).join('').trim()] : [l, '', '']; });
    const comNota = (d.notas ?? []).some(Boolean), xEq = Math.min(comNota ? 120 : 150, 16 + Math.max(...partes.map((p) => largura(p[0], tam))) + 8);
    partes.forEach(([esq, sinal, dir], i) => {
      const ult = i === partes.length - 1, cor = ult ? COR.destaque : COR.traco, nota = d.notas?.[i];
      let s = nota ? texto(W - 8, y + 6, nota, { tam: 11, ancora: 'end', cor: COR.destaque }) : '';
      const yl = y + (nota ? 26 : 18);
      s += sinal ? texto(xEq - 8, yl, esq, { tam, ancora: 'end', negrito: ult, cor }) + texto(xEq + 2, yl, sinal, { tam, negrito: ult, cor })
        + texto(xEq + 14, yl, dir, { tam, ancora: 'start', negrito: ult, cor }) : texto(16, yl, esq, { tam, ancora: 'start', cor });
      corpo += passo(k++, s, 1);
      y = yl + 10;
    });
    return { larg: W, alt: y + 6, corpo };
  },
};


// Uma figura embaixo da outra, na largura toda, com a legenda logo abaixo de cada uma.
function empilhar(d, ctx) {
  const W = 340, larg = 320, altMax = 130;
  let y = d.titulo ? 28 : 6, corpo = d.titulo ? texto(W / 2, 18, d.titulo, { negrito: true, tam: 14 }) : '';
  [[d.esquerda, d.rotuloEsquerda], [d.direita, d.rotuloDireita]].forEach(([fig, rotulo], i) => {
    const f = ctx.corpoDe(fig), esc = Math.min(larg / f.larg, altMax / f.alt), w = f.larg * esc, h = f.alt * esc;
    corpo += passo(i, `<svg x="${r2((W - w) / 2)}" y="${r2(y)}" width="${r2(w)}" height="${r2(h)}" viewBox="0 0 ${r2(f.larg)} ${r2(f.alt)}">${f.corpo}</svg>`
      + (rotulo ? texto(W / 2, y + h + 14, rotulo, { tam: 15, negrito: true }) : ''));
    y += h + (rotulo ? 30 : 10);
  });
  return { larg: W, alt: y, corpo };
}

const lado_a_lado = {
  resumo: 'Molde composto que exibe duas figuras lado a lado (ex.: tabela e gráfico, ou sólido e planificação).',
  habilidades: ['todas'],
  campos: {
    esquerda: 'figura esquerda: { "molde": "...", "dados": { ... } }',
    direita: 'figura direita: { "molde": "...", "dados": { ... } }',
    titulo: 'opcional: título acima do conjunto',
    rotuloEsquerda: 'opcional: legenda curta abaixo da figura esquerda',
    rotuloDireita: 'opcional: legenda curta abaixo da figura direita',
    empilhado: 'opcional: true põe uma figura embaixo da outra, maiores (bom para barras e figuras largas no celular)',
  },
  exemplo: {
    titulo: 'Mesma fração em duas representações',
    esquerda: { molde: 'fracao_pizza', dados: { partes: 4, pintadas: 3 } },
    direita: { molde: 'fracao_barra', dados: { partes: 4, pintadas: 3 } },
    rotuloEsquerda: 'Pizza (3/4)',
    rotuloDireita: 'Barra (3/4)',
  },
  conferir(d, ctx) {
    const e = juntar(txt(d, 'titulo', 50), txt(d, 'rotuloEsquerda', 30), txt(d, 'rotuloDireita', 30));
    if (!d.esquerda) e.push('falta a figura "esquerda"');
    else e.push(...ctx.validar(d.esquerda).map((m) => `esquerda: ${m}`));
    if (!d.direita) e.push('falta a figura "direita"');
    else e.push(...ctx.validar(d.direita).map((m) => `direita: ${m}`));
    return e;
  },
  descrever: (d) => `${d.titulo ? d.titulo + '. ' : ''}Comparação ${d.empilhado ? 'de duas figuras' : 'lado a lado'}${d.rotuloEsquerda ? `: ${d.rotuloEsquerda}` : ''}${d.rotuloDireita ? ` e ${d.rotuloDireita}` : ''}.`,
  desenhar(d, ctx) {
    if (d.empilhado) return empilhar(d, ctx);
    const W = 420, slotW = 192, slotH = 190, gap = 16, topY = d.titulo ? 28 : 8;
    const f1 = ctx.corpoDe(d.esquerda), f2 = ctx.corpoDe(d.direita);
    const encaixarSlot = (f, x0) => {
      const esc = Math.min(slotW / f.larg, slotH / f.alt), w = f.larg * esc, h = f.alt * esc;
      return `<svg x="${r2(x0 + (slotW - w) / 2)}" y="${r2(topY + (slotH - h) / 2)}" width="${r2(w)}" height="${r2(h)}" viewBox="0 0 ${r2(f.larg)} ${r2(f.alt)}">${f.corpo}</svg>`;
    };
    const comLeg = Boolean(d.rotuloEsquerda || d.rotuloDireita), H = topY + slotH + (comLeg ? 26 : 10);
    let corpo = d.titulo ? texto(W / 2, 18, d.titulo, { negrito: true, tam: 14 }) : '';
    corpo += passo(0, encaixarSlot(f1, 10) + (d.rotuloEsquerda ? texto(10 + slotW / 2, topY + slotH + 14, d.rotuloEsquerda, { tam: 12, negrito: true }) : ''));
    corpo += passo(1, encaixarSlot(f2, 10 + slotW + gap) + (d.rotuloDireita ? texto(10 + slotW + gap + slotW / 2, topY + slotH + 14, d.rotuloDireita, { tam: 12, negrito: true }) : ''));
    return { larg: W, alt: H, corpo };
  },
};

export const MOLDES = { passos, resolucao, lado_a_lado };
