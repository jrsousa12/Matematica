// Moldes de Álgebra: balança de pratos (equação) e sequência de figuras (padrão e regularidade).
import { COR, linha, poligono, retangulo, circulo, texto, passo, num, largura } from './pecas.js';
import { lista, opcao, juntar } from './regras.js';

const itemOk = (v) => typeof v === 'number' || (typeof v === 'string' && v.length <= 3);
const somaLado = (itens, x) => itens.reduce((s, v) => s + (typeof v === 'number' ? v : x), 0);
const ladoTexto = (itens) => {
  const xs = itens.filter((v) => typeof v === 'string'), ns = itens.filter((v) => typeof v === 'number'), soma = ns.reduce((a, b) => a + b, 0);
  const parteX = xs.length ? (xs.length === 1 ? xs[0] : `${xs.length}${xs[0]}`) : '';
  return [parteX, soma || !parteX ? num(soma) : ''].filter(Boolean).join(' + ');
};

const balanca = {
  resumo: 'Balança de dois pratos com caixas de valor desconhecido (x) e pesos numerados; equilibrada = equação.',
  habilidades: ['9A1.1', '9A1.2'],
  campos: { esquerda: 'itens do prato da esquerda, ex.: ["x", "x", 3] (texto = caixa desconhecida; número = peso)', direita: 'itens do prato da direita, ex.: [11]',
    equilibrada: 'opcional: false desenha a balança pendendo para o lado mais pesado (precisa de "valorX")', valorX: 'opcional: valor da caixa, para o conferidor checar o equilíbrio' },
  exemplo: { esquerda: ['x', 'x', 3], direita: [11], valorX: 4 },
  conferir(d) {
    const e = juntar(lista(d, 'esquerda', 1, 8), lista(d, 'direita', 1, 8));
    if (e.length) return e;
    if (![...d.esquerda, ...d.direita].every(itemOk)) return ['cada item é um número (peso) ou um texto curto (caixa, ex.: "x")'];
    if (d.valorX === undefined) return d.equilibrada === false ? ['balança desequilibrada precisa de "valorX" para saber o lado mais pesado'] : [];
    const L = somaLado(d.esquerda, d.valorX), R = somaLado(d.direita, d.valorX);
    if (d.equilibrada !== false && Math.abs(L - R) > 1e-9) return [`com x = ${num(d.valorX)} os pratos pesam ${num(L)} e ${num(R)}: a balança não fica equilibrada`];
    if (d.equilibrada === false && Math.abs(L - R) < 1e-9) return ['marcada como desequilibrada, mas os dois pratos pesam o mesmo'];
    return [];
  },
  calcular: (d) => [`equação: ${ladoTexto(d.esquerda)} = ${ladoTexto(d.direita)}`],
  descrever: (d) => `Balança de dois pratos${d.equilibrada === false ? ' desequilibrada' : ' em equilíbrio'}. Prato da esquerda: `
    + d.esquerda.map((v) => (typeof v === 'number' ? `peso de ${num(v)}` : `caixa ${v}`)).join(', ') + '. Prato da direita: '
    + d.direita.map((v) => (typeof v === 'number' ? `peso de ${num(v)}` : `caixa ${v}`)).join(', ') + '.',
  desenhar(d) {
    // O prato cresce com o número de itens (e o desenho junto), para nenhuma caixa sair da figura.
    const meio = Math.max(56, Math.max(d.esquerda.length, d.direita.length) * 13 + 4), braco = Math.max(120, meio + 8);
    const W = 2 * (braco + meio + 4), H = 220, cx = W / 2, topo = 92;
    let incl = 0;
    if (d.equilibrada === false) incl = somaLado(d.esquerda, d.valorX) > somaLado(d.direita, d.valorX) ? 12 : -12;
    const ye = topo + incl, yd = topo - incl;
    let corpo = poligono([[cx, topo], [cx - 30, 206], [cx + 30, 206]], { preenche: COR.suave, largura: 2 }) + linha(cx - braco, ye, cx + braco, yd, { largura: 3 });
    [[cx - braco, ye, d.esquerda], [cx + braco, yd, d.direita]].forEach(([px, py, itens], lado) => {
      corpo += linha(px - meio + 6, py + 34, px, py, { largura: 1.4 }) + linha(px + meio - 6, py + 34, px, py, { largura: 1.4 }) + linha(px - meio, py + 34, px + meio, py + 34, { largura: 3 });
      let x = px - (itens.length * 26) / 2;
      itens.forEach((v, i) => {
        const caixa = typeof v === 'string', y = py + 34 - (caixa ? 24 : 22);
        const peca = caixa ? retangulo(x + 1, y, 23, 24, { preenche: COR.preenche, raio: 3, largura: 1.6 }) + texto(x + 12.5, y + 12, v, { tam: 13, negrito: true, meio: true })
          : circulo(x + 12.5, y + 11, 11, { preenche: COR.suave, cor: COR.traco, largura: 1.6 }) + texto(x + 12.5, y + 11, num(v), { tam: largura(num(v), 11) > 18 ? 9 : 11, negrito: true, meio: true });
        corpo += passo(lado * 8 + i, peca, 0.25);
        x += 26;
      });
    });
    return { larg: W, alt: H, corpo };
  },
};

// Posições das bolinhas de uma figura da sequência, conforme o arranjo.
function arranjo(q, tipo) {
  const p = [];
  if (tipo === 'triangulo') { for (let lin = 0, k = 0; k < q; lin += 1) for (let c = 0; c <= lin && k < q; c += 1, k += 1) p.push([c - lin / 2, lin]); }
  else if (tipo === 'linha') for (let k = 0; k < q; k += 1) p.push([k % 6, Math.floor(k / 6)]);
  else { const col = Math.ceil(Math.sqrt(q)); for (let k = 0; k < q; k += 1) p.push([k % col, Math.floor(k / col)]); }
  return p;
}

const sequencia = {
  resumo: 'Sequência de figuras com bolinhas (em quadrado, triângulo ou linha), com a figura seguinte em branco ("?").',
  habilidades: ['9A1.3'],
  campos: { termos: 'quantidade de bolinhas de cada figura, ex.: [1, 3, 6, 10] (2 a 5 figuras, até 36 bolinhas)',
    arranjo: 'opcional: quadrado (padrão), triangulo ou linha', proxima: 'opcional: true acrescenta a figura seguinte com "?"' },
  exemplo: { termos: [1, 3, 6], arranjo: 'triangulo', proxima: true },
  conferir(d) {
    const e = juntar(lista(d, 'termos', 2, 5), opcao(d, 'arranjo', ['quadrado', 'triangulo', 'linha']));
    if (e.length) return e;
    return d.termos.every((t) => Number.isInteger(t) && t >= 1 && t <= 36) ? [] : ['cada termo é um inteiro de 1 a 36'];
  },
  descrever: (d) => `Sequência de ${d.termos.length} figuras com ${d.termos.join(', ')} bolinhas` + (d.proxima ? ', seguida de uma figura desconhecida.' : '.'),
  desenhar(d) {
    const tipo = d.arranjo ?? 'quadrado', r = 5.5, g = 15, figs = d.termos.map((q) => arranjo(q, tipo));
    const larguras = figs.map((p) => (Math.max(...p.map((c) => c[0])) - Math.min(...p.map((c) => c[0]))) * g + 2 * r + 12);
    const alturaMax = Math.max(...figs.map((p) => Math.max(...p.map((c) => c[1])))) * g + 2 * r;
    let x = 8, corpo = '';
    const H = alturaMax + 40, base = 10;
    figs.forEach((p, i) => {
      const mx = Math.min(...p.map((c) => c[0])), vaga = Math.max(larguras[i], 52), x0 = x + (vaga - larguras[i]) / 2;
      corpo += passo(i, p.map(([cx, cy]) => circulo(x0 + 6 + r + (cx - mx) * g, base + r + cy * g, r, { preenche: COR.destaque })).join('')
        + texto(x + vaga / 2, H - 6, `Figura ${i + 1}`, { tam: 11 }));
      x += vaga + 14;
    });
    if (d.proxima) {
      corpo += passo(figs.length, retangulo(x, base, 52, alturaMax, { tracejado: true, largura: 1.4, raio: 6 }) + texto(x + 26, base + alturaMax / 2, '?', { tam: 22, negrito: true, meio: true })
        + texto(x + 26, H - 6, `Figura ${figs.length + 1}`, { tam: 11 }));
      x += 66;
    }
    return { larg: Math.max(x, 120), alt: H, corpo };
  },
};

export const MOLDES = { balanca, sequencia };
