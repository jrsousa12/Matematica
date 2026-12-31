// Moldes de Estatística: gráfico de colunas ou barras (simples e agrupadas), de linhas e de setores.
import { COR, SERIES, linha, retangulo, circulo, caminho, setor, texto, passo, polar, num, largura } from './pecas.js';
import { lista, texto as txt, juntar, opcao } from './regras.js';

// Escala "redonda" para o eixo: passo 1, 2 ou 5 vezes uma potência de 10.
export function escalaEixo(max, alvo = 5) {
  const bruto = (max || 1) / alvo, mag = 10 ** Math.floor(Math.log10(bruto)), norm = bruto / mag;
  const p = (norm <= 1 ? 1 : norm <= 2 ? 2 : norm <= 5 ? 5 : 10) * mag;
  return { passo: p, max: Math.ceil((max || 1) / p - 1e-9) * p };
}

function conferirSeries(d, campoCat) {
  const e = juntar(lista(d, campoCat, 2, 12), lista(d, 'series', 1, 4), txt(d, 'titulo', 40), txt(d, 'eixo', 30),
    opcao(d, 'orientacao', ['colunas', 'barras']));
  if (e.length) return e;
  return d.series.flatMap((s, i) => {
    if (!Array.isArray(s.valores) || s.valores.length !== d[campoCat].length) return [`a série ${i + 1} precisa de ${d[campoCat].length} valores`];
    if (s.valores.some((v) => typeof v !== 'number' || v < 0)) return [`a série ${i + 1} só aceita números maiores ou iguais a zero`];
    if (d.series.length > 1 && !s.nome) return [`a série ${i + 1} precisa de "nome" (aparece na legenda)`];
    return [];
  });
}

const descreverSeries = (d, tipo, campoCat) => `${tipo}${d.titulo ? ` "${d.titulo}"` : ''}: `
  + d.series.map((s) => (s.nome ? `${s.nome}: ` : '') + d[campoCat].map((c, i) => `${c} ${num(s.valores[i])}`).join(', ')).join('; ') + '.';

// Moldura comum: título, legenda e grade do eixo de valores. Devolve a área útil e o desenho.
function moldura(d, W, H, horizontal) {
  const maxV = Math.max(...d.series.flatMap((s) => s.valores)), esc = escalaEixo(d.maximo ?? maxV);
  const top = (d.titulo ? 26 : 10) + (d.series.length > 1 ? 22 : 0);
  const area = horizontal ? { x0: 92, x1: W - 16, y0: top, y1: H - 30 } : { x0: 46, x1: W - 12, y0: top + 18, y1: H - 34 };
  let s = d.titulo ? texto(W / 2, 18, d.titulo, { negrito: true }) : '';
  if (d.series.length > 1) {
    let x = 12;
    d.series.forEach((se, i) => {
      s += retangulo(x, top - 18, 12, 12, { preenche: SERIES[i], largura: 0 }) + texto(x + 17, top - 8, se.nome, { tam: 12, ancora: 'start' });
      x += 30 + largura(se.nome, 12);
    });
  }
  for (let v = 0; v <= esc.max + 1e-9; v += esc.passo) {
    const t = v / esc.max;
    if (horizontal) {
      const x = area.x0 + t * (area.x1 - area.x0);
      s += linha(x, area.y0, x, area.y1, { cor: COR.grade, largura: 1 }) + texto(x, area.y1 + 16, num(v), { tam: 11 });
    } else {
      const y = area.y1 - t * (area.y1 - area.y0);
      s += linha(area.x0, y, area.x1, y, { cor: COR.grade, largura: 1 }) + texto(area.x0 - 6, y + 4, num(v), { tam: 11, ancora: 'end' });
    }
  }
  if (d.eixo) s += horizontal ? '' : texto(area.x0 - 30, area.y0 - 8, d.eixo, { tam: 11, ancora: 'start' });
  s += horizontal ? linha(area.x0, area.y0, area.x0, area.y1) : linha(area.x0, area.y1, area.x1, area.y1);
  return { area, esc, s };
}

const grafico_colunas = {
  resumo: 'Gráfico de colunas (ou de barras deitadas), simples ou agrupado, com valores e legenda.',
  habilidades: ['9E1.2', '9E2.1', '9E2.2'],
  campos: { categorias: 'nomes no eixo (2 a 12)', series: '[{ "nome": "2025", "valores": [..] }] (1 a 4 séries)',
    orientacao: 'opcional: "colunas" (padrão) ou "barras" (deitadas, boas para nomes longos)', titulo: 'opcional',
    eixo: 'opcional: nome do eixo dos valores', maximo: 'opcional: topo do eixo', mostrarValores: 'opcional: false esconde os números' },
  exemplo: { titulo: 'Livros lidos por mês', categorias: ['Mar', 'Abr', 'Mai', 'Jun'],
    series: [{ nome: '8º ano', valores: [12, 18, 9, 15] }, { nome: '9º ano', valores: [10, 22, 14, 11] }] },
  conferir(d) {
    const e = conferirSeries(d, 'categorias');
    if (e.length || d.orientacao === 'barras') return e;
    const espaco = 290 / d.categorias.length, longo = d.categorias.find((c) => largura(c, 12) > espaco - 4);
    return longo ? [`o nome "${longo}" não cabe embaixo da coluna: encurte ou use "orientacao": "barras"`] : [];
  },
  descrever: (d) => descreverSeries(d, d.orientacao === 'barras' ? 'Gráfico de barras' : 'Gráfico de colunas', 'categorias'),
  desenhar(d) {
    const hor = d.orientacao === 'barras', W = 340, H = hor ? 64 + d.categorias.length * 30 * d.series.length : 250;
    const { area, esc, s } = moldura(d, W, H, hor);
    const n = d.categorias.length, ns = d.series.length, faixa = ((hor ? area.y1 - area.y0 : area.x1 - area.x0) / n), larg = (faixa * 0.7) / ns;
    let corpo = s, k = 0;
    d.categorias.forEach((c, i) => {
      const ini = (hor ? area.y0 : area.x0) + i * faixa + faixa * 0.15;
      corpo += hor ? texto(area.x0 - 6, ini + faixa * 0.35 + 4, c, { tam: 12, ancora: 'end' })
        : texto(ini + faixa * 0.35, area.y1 + 16, c, { tam: 12 });
      d.series.forEach((se, j) => {
        const v = se.valores[i], t = v / esc.max, p = ini + j * larg, mostra = d.mostrarValores !== false;
        const comp = t * (hor ? area.x1 - area.x0 : area.y1 - area.y0);
        const barra = hor ? retangulo(area.x0, p, comp, larg - 2, { preenche: SERIES[j], largura: 0 })
          + (mostra ? texto(area.x0 + comp + 4, p + larg / 2 + 3, num(v), { tam: 11, ancora: 'start' }) : '')
          : retangulo(p, area.y1 - comp, larg - 2, comp, { preenche: SERIES[j], largura: 0 })
          + (mostra ? texto(p + larg / 2 - 1, area.y1 - comp - 4, num(v), { tam: 11 }) : '');
        corpo += passo(k++, barra, 0.25);
      });
    });
    return { larg: W, alt: H, corpo };
  },
};

const grafico_linhas = {
  resumo: 'Gráfico de linhas (uma a quatro séries), com pontos marcados e valores.',
  habilidades: ['9E1.2', '9E2.1', '9E2.2', '9A2.5'],
  campos: { rotulos: 'marcas do eixo horizontal (2 a 12), ex.: meses', series: '[{ "nome": "Cidade A", "valores": [..] }]',
    titulo: 'opcional', eixo: 'opcional: nome do eixo dos valores', maximo: 'opcional', mostrarValores: 'opcional: false esconde os números' },
  exemplo: { titulo: 'Temperatura máxima (°C)', rotulos: ['Seg', 'Ter', 'Qua', 'Qui', 'Sex'], series: [{ valores: [24, 27, 25, 30, 28] }] },
  conferir: (d) => conferirSeries(d, 'rotulos'),
  descrever: (d) => descreverSeries(d, 'Gráfico de linhas', 'rotulos'),
  desenhar(d) {
    const W = 340, H = 240, { area, esc, s } = moldura(d, W, H, false), n = d.rotulos.length;
    const X = (i) => area.x0 + 16 + (i * (area.x1 - area.x0 - 32)) / (n - 1), Y = (v) => area.y1 - (v / esc.max) * (area.y1 - area.y0);
    let corpo = s + d.rotulos.map((r, i) => texto(X(i), area.y1 + 16, r, { tam: 12 })).join('');
    d.series.forEach((se, j) => {
      const pts = se.valores.map((v, i) => [X(i), Y(v)]);
      corpo += passo(j, caminho('M' + pts.map(([x, y]) => `${x.toFixed(1)} ${y.toFixed(1)}`).join('L'), { cor: SERIES[j], largura: 2.6 })
        + pts.map(([x, y], i) => circulo(x, y, 4, { preenche: SERIES[j] })
          + (d.mostrarValores === false ? '' : texto(x, y - 9, num(se.valores[i]), { tam: 11 }))).join(''));
    });
    return { larg: W, alt: H, corpo };
  },
};

const grafico_setores = {
  resumo: 'Gráfico de setores (pizza) com legenda e porcentagens calculadas a partir dos valores.',
  habilidades: ['9E1.2', '9E2.1', '9N2.3'],
  campos: { fatias: '[{ "rotulo": "Futebol", "valor": 12 }] (2 a 6)', titulo: 'opcional',
    mostrarPercentual: 'opcional: false esconde as porcentagens' },
  exemplo: { titulo: 'Esporte preferido', fatias: [{ rotulo: 'Futebol', valor: 12 }, { rotulo: 'Vôlei', valor: 6 },
    { rotulo: 'Basquete', valor: 4 }, { rotulo: 'Outros', valor: 2 }] },
  conferir(d) {
    const e = juntar(lista(d, 'fatias', 2, 6), txt(d, 'titulo', 40));
    if (e.length) return e;
    return d.fatias.flatMap((f, i) => (typeof f.valor !== 'number' || f.valor <= 0 || !f.rotulo
      ? [`a fatia ${i + 1} precisa de "rotulo" e de "valor" maior que zero`] : []));
  },
  descrever(d) {
    const tot = d.fatias.reduce((a, f) => a + f.valor, 0);
    return `Gráfico de setores${d.titulo ? ` "${d.titulo}"` : ''}: ` + d.fatias.map((f) => `${f.rotulo} ${num((f.valor / tot) * 100, 1)}%`).join(', ') + '.';
  },
  desenhar(d) {
    const W = 340, topo = d.titulo ? 30 : 10, r = 78, cx = 96, cy = topo + r + 4, H = cy + r + 12;
    const tot = d.fatias.reduce((a, f) => a + f.valor, 0);
    let corpo = d.titulo ? texto(W / 2, 18, d.titulo, { negrito: true }) : '', g = 90;
    d.fatias.forEach((f, i) => {
      const ang = (f.valor / tot) * 360, pct = (f.valor / tot) * 100, [lx, ly] = polar(cx, cy, r * 0.62, g - ang / 2);
      const rot = d.mostrarPercentual === false ? f.rotulo : `${f.rotulo} (${num(pct, 1)}%)`, yl = topo + 14 + i * 24;
      corpo += passo(i, setor(cx, cy, r, g, g - ang, { preenche: SERIES[i], cor: COR.fundo, largura: 2 })
        + (pct >= 8 && d.mostrarPercentual !== false ? texto(lx, ly + 4, `${num(pct, 0)}%`, { tam: 12, negrito: true, cor: COR.fundo }) : ''));
      corpo += retangulo(192, yl - 10, 12, 12, { preenche: SERIES[i], largura: 0 }) + texto(210, yl, rot, { tam: 12, ancora: 'start' });
      g -= ang;
    });
    return { larg: W, alt: Math.max(H, topo + 14 + d.fatias.length * 24), corpo };
  },
};

export const MOLDES = { grafico_colunas, grafico_linhas, grafico_setores };
