// Molde de radiciação: um ou dois quadrados (raiz quadrada) ou cubos (raiz cúbica), com a área ou o volume escrito dentro
// em letra grande e a medida do lado ou da aresta embaixo ("?" quando é a pergunta). Dois do mesmo tipo saem em escala.
import { COR, linha, poligono, texto, largura, num } from './pecas.js';
import { lista, numero, opcao, texto as rotulo, juntar } from './regras.js';

const TIPOS = ['quadrado', 'cubo'];
const TAM = 17, LARG = 340;
const raiz = (i) => (i.tipo === 'cubo' ? Math.cbrt(i.medida) : Math.sqrt(i.medida));
const medidaDe = (i) => `${num(i.medida, 3)} ${i.unidade}${i.tipo === 'cubo' ? '³' : '²'}`;

// "√81" embaixo de um quadrado de área 64 seria um erro de conta (e raiz cúbica só vale para o cubo).
function raizErrada(i) {
  const m = /([√∛])([\d,]+)/.exec(i.lado ?? '');
  const certo = !m || (m[1] === (i.tipo === 'cubo' ? '∛' : '√') && Number(m[2].replace(',', '.')) === i.medida);
  return certo ? null : `"lado" (${i.lado}) não combina com ${i.tipo} de medida ${i.medida}`;
}

// Lado do desenho de cada item: o maior de cada tipo ocupa o tamanho cheio e o outro sai na proporção certa.
function lados(d) {
  const cheio = (i) => (d.itens.length === 1 ? 140 : i.tipo === 'cubo' ? 96 : 124);
  return d.itens.map((i) => (cheio(i) * raiz(i)) / Math.max(...d.itens.filter((o) => o.tipo === i.tipo).map(raiz)));
}

function umItem(i, L, cx, base) {
  const p = i.tipo === 'cubo' ? L * 0.36 : 0, x = cx - (L + p) / 2, y = base - L;
  let s = poligono([[x, y], [x + L, y], [x + L, base], [x, base]], { preenche: COR.suave, largura: 2.2 });
  if (p) {
    const q = p * 0.8;
    s += poligono([[x, y], [x + p, y - q], [x + L + p, y - q], [x + L, y]], { largura: 2.2 })
      + linha(x + L + p, y - q, x + L + p, base - q, { largura: 2.2 }) + linha(x + L, base, x + L + p, base - q, { largura: 2.2 });
  }
  return s + texto(x + L / 2, base - L / 2, medidaDe(i), { tam: TAM, negrito: true, meio: true }) + texto(x + L / 2, base + 24, i.lado, { tam: TAM + 1, negrito: true, cor: COR.destaque });
}

export const MOLDES = {
  raizes: {
    resumo: 'Um ou dois quadrados (área) ou cubos (volume), em escala, com a medida dentro e o lado ou a aresta embaixo: raiz quadrada e raiz cúbica.',
    habilidades: ['9N1.6'],
    campos: {
      itens: 'de 1 a 2: [{ "tipo": "quadrado" ou "cubo", "medida": área ou volume, "unidade": "cm", "lado": texto embaixo, ex.: "?" ou "√50 cm" }]',
    },
    exemplo: { itens: [{ tipo: 'quadrado', medida: 81, unidade: 'cm', lado: '√81 cm' }, { tipo: 'cubo', medida: 64, unidade: 'cm', lado: '∛64 cm' }] },
    conferir(d) {
      const e = juntar(lista(d, 'itens', 1, 2));
      if (e.length) return e;
      const erros = juntar(d.itens.flatMap((i) => [opcao(i, 'tipo', TIPOS, false), numero(i, 'medida', false, 0.001), rotulo(i, 'unidade', 4, false), rotulo(i, 'lado', 12, false), raizErrada(i)]));
      if (erros.length) return erros;
      return lados(d).flatMap((L, n) => (largura(medidaDe(d.itens[n]), TAM) > L - 6 ? [`"${medidaDe(d.itens[n])}" não cabe: o desenho fica pequeno demais ao lado do outro`] : []));
    },
    descrever: (d) => `${d.itens.map((i) => (i.tipo === 'cubo' ? `Cubo de volume ${medidaDe(i)}, com aresta marcada como ${i.lado}` : `Quadrado de área ${medidaDe(i)}, com lado marcado como ${i.lado}`)).join('. ')}.`,
    calcular: (d) => d.itens.map((i) => `${i.tipo === 'cubo' ? 'aresta do cubo' : 'lado do quadrado'} de ${medidaDe(i)} = ${num(raiz(i), 3)} ${i.unidade}`),
    desenhar(d) {
      const L = lados(d), cubo = (n) => d.itens[n].tipo === 'cubo';
      const base = 12 + Math.max(...L.map((l, n) => l * (cubo(n) ? 1.288 : 1)));
      const cx = d.itens.length === 1 ? [LARG / 2] : [LARG * 0.25, LARG * 0.75];
      return { larg: LARG, alt: base + 38, corpo: d.itens.map((i, n) => umItem(i, L[n], cx[n], base)).join('') };
    },
  },
};
