// Moldes de dados em quadro: tabela (simples ou de dupla entrada) e pictograma.
import { COR, retangulo, circulo, caminho, texto, passo, num, largura } from './pecas.js';
import { lista, numero, texto as txt, juntar } from './regras.js';

const tabela = {
  resumo: 'Tabela simples ou de dupla entrada, com cabeçalho destacado e colunas que se ajustam ao texto.',
  habilidades: ['9E1.1', '9E1.2', '9E2.1', '9E1.5'],
  campos: { cabecalho: 'títulos das colunas (2 a 6)', linhas: 'lista de linhas, cada uma com um valor por coluna (1 a 10)',
    titulo: 'opcional', destacarLinha: 'opcional: número da linha a destacar (1 = primeira)', fonteDados: 'opcional: texto "Fonte: ..." embaixo' },
  exemplo: { titulo: 'Vendas da cantina', cabecalho: ['Produto', 'Segunda', 'Terça'],
    linhas: [['Suco', 18, 25], ['Pão de queijo', 30, 22], ['Fruta', 12, 15]], fonteDados: 'Dados fictícios.' },
  conferir(d) {
    const e = juntar(lista(d, 'cabecalho', 2, 6), lista(d, 'linhas', 1, 10), txt(d, 'titulo', 40), txt(d, 'fonteDados', 50));
    if (e.length) return e;
    const ruins = d.linhas.flatMap((l, i) => (!Array.isArray(l) || l.length !== d.cabecalho.length ? [`a linha ${i + 1} precisa de ${d.cabecalho.length} valores`] : []));
    if (ruins.length) return ruins;
    const W = colunas(d).reduce((a, b) => a + b, 0);
    return W > 336 ? [`a tabela fica larga demais (${Math.round(W)} de 336): encurte os textos ou tire colunas`] : [];
  },
  descrever: (d) => `Tabela${d.titulo ? ` "${d.titulo}"` : ''} com as colunas ${d.cabecalho.join(', ')}. `
    + d.linhas.map((l) => l.map((v) => (typeof v === 'number' ? num(v) : v)).join(', ')).join('; ') + '.',
  desenhar(d) {
    const cols = colunas(d), W = cols.reduce((a, b) => a + b, 0) + 4, h = 28, topo = d.titulo ? 28 : 2;
    const H = topo + h * (d.linhas.length + 1) + (d.fonteDados ? 22 : 2);
    let corpo = d.titulo ? texto(W / 2, 18, d.titulo, { negrito: true }) : '';
    const linhaT = (vals, y, cab, dest) => {
      let x = 2, s = '';
      vals.forEach((v, j) => {
        s += retangulo(x, y, cols[j], h, { preenche: cab ? COR.suave : dest ? COR.preenche : COR.fundo, largura: 1.2 });
        s += texto(x + cols[j] / 2, y + h / 2, typeof v === 'number' ? num(v) : v, { tam: 13, meio: true, negrito: cab });
        x += cols[j];
      });
      return s;
    };
    corpo += linhaT(d.cabecalho, topo, true);
    d.linhas.forEach((l, i) => { corpo += passo(i, linhaT(l, topo + h * (i + 1), false, d.destacarLinha === i + 1), 0.4); });
    if (d.fonteDados) corpo += texto(2, H - 6, d.fonteDados, { tam: 11, ancora: 'start' });
    return { larg: W, alt: H, corpo };
  },
};

// Largura de cada coluna pelo texto mais longo; se o título (ou a fonte) for mais largo que a tabela, a sobra é repartida
// entre as colunas, para nada sair da figura (tabela estreita de título longo, 19/12/2026).
function colunas(d) {
  const cols = d.cabecalho.map((c, j) => Math.max(largura(c, 13), ...d.linhas.map((l) => largura(typeof l[j] === 'number' ? num(l[j]) : l[j] ?? '', 13))) + 18);
  const minimo = Math.max(d.titulo ? largura(d.titulo, 14) + 12 : 0, d.fonteDados ? largura(d.fonteDados, 11) + 4 : 0);
  const falta = minimo - cols.reduce((a, b) => a + b, 0);
  return falta > 0 ? cols.map((c) => c + falta / cols.length) : cols;
}

// Ícone do pictograma: círculo inteiro ou meio círculo (metade esquerda).
const icone = (x, y, r, fr) => (fr >= 1 ? circulo(x, y, r, { preenche: COR.destaque })
  : caminho(`M${x} ${y - r}A${r} ${r} 0 0 0 ${x} ${y + r}Z`, { preenche: COR.destaque, largura: 0 }) + circulo(x, y, r, { cor: COR.destaque, largura: 1.2 }));

const pictograma = {
  resumo: 'Pictograma: cada símbolo vale uma quantidade (legenda); meio símbolo vale a metade.',
  habilidades: ['9E1.2', '9E2.1'],
  campos: { itens: '[{ "rotulo": "Segunda", "quantidade": 25 }] (2 a 6)', valorIcone: 'quanto vale cada símbolo',
    titulo: 'opcional' },
  exemplo: { titulo: 'Garrafas recolhidas', valorIcone: 10, itens: [{ rotulo: 'Segunda', quantidade: 30 },
    { rotulo: 'Terça', quantidade: 45 }, { rotulo: 'Quarta', quantidade: 20 }] },
  conferir(d) {
    const e = juntar(lista(d, 'itens', 2, 6), numero(d, 'valorIcone', false, 1e-9), txt(d, 'titulo', 40));
    if (e.length) return e;
    return d.itens.flatMap((it, i) => {
      const n = it.quantidade / d.valorIcone;
      if (!it.rotulo || typeof it.quantidade !== 'number') return [`o item ${i + 1} precisa de "rotulo" e "quantidade"`];
      if (Math.abs(n * 2 - Math.round(n * 2)) > 1e-9) return [`a quantidade do item ${i + 1} (${it.quantidade}) precisa ser múltiplo de meio símbolo (${d.valorIcone / 2})`];
      return n > 10 ? [`o item ${i + 1} passa de 10 símbolos: aumente "valorIcone"`] : [];
    });
  },
  descrever: (d) => `Pictograma${d.titulo ? ` "${d.titulo}"` : ''}; cada símbolo vale ${num(d.valorIcone)}. `
    + d.itens.map((it) => `${it.rotulo}: ${num(it.quantidade / d.valorIcone, 1)} símbolos`).join('; ') + '.',
  desenhar(d) {
    const topo = d.titulo ? 28 : 6, h = 30, xr = 8 + Math.max(...d.itens.map((it) => largura(it.rotulo, 13))), W = Math.max(340, xr + 24 + 10 * 26);
    let corpo = d.titulo ? texto(W / 2, 18, d.titulo, { negrito: true }) : '';
    d.itens.forEach((it, i) => {
      const y = topo + i * h + h / 2, n = it.quantidade / d.valorIcone;
      corpo += texto(xr, y + 4, it.rotulo, { tam: 13, ancora: 'end' });
      let s = '';
      for (let k = 0; k < Math.ceil(n - 1e-9); k += 1) s += icone(xr + 22 + k * 26, y, 10, Math.min(1, n - k));
      corpo += passo(i, s, 0.4);
    });
    const yl = topo + d.itens.length * h + 18;
    corpo += icone(14, yl - 4, 8, 1) + texto(28, yl, `= ${num(d.valorIcone)}`, { tam: 12, ancora: 'start' });
    return { larg: W, alt: yl + 10, corpo };
  },
};

export const MOLDES = { tabela, pictograma };
