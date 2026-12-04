// Moldes de Números: fração em círculos (pizza), fração em barras e reta numérica.
// Formato de cada molde: resumo, habilidades, campos, exemplo, conferir(d), desenhar(d), descrever(d) (ver LEIA.md).
import { COR, linha, setor, retangulo, circulo, seta, texto, pontoMarcado, passo, num, r2 } from './pecas.js';
import { inteiro, numero, lista, juntar, plural } from './regras.js';

const quantosInteiros = (d) => d.inteiros ?? Math.max(1, Math.ceil(d.pintadas / d.partes));

function conferirFracao(d) {
  const e = juntar(inteiro(d, 'partes', 1, 24), inteiro(d, 'pintadas', 0, 96), inteiro(d, 'inteiros', 1, 4, true));
  if (e.length) return e;
  if (d.pintadas > d.partes * quantosInteiros(d)) return [`${d.pintadas} partes pintadas não cabem em ${quantosInteiros(d)} inteiro(s) de ${d.partes} partes`];
  if (quantosInteiros(d) > 4) return ['no máximo 4 inteiros por figura'];
  return [];
}

const descreverFracao = (d, forma) => {
  const n = quantosInteiros(d);
  return `${n === 1 ? `Um ${forma}` : `${n} ${forma}s`} dividido${n === 1 ? '' : 's'} em ${d.partes} partes iguais, `
    + `com ${plural(d.pintadas, 'parte pintada', 'partes pintadas')} no total.`;
};

const fracao_pizza = {
  resumo: 'Fração em círculos divididos em partes iguais (pizza); mais de um círculo para frações maiores que 1.',
  habilidades: ['9N1.7', '9N1.8'],
  campos: { partes: 'partes iguais em cada círculo (1 a 24)', pintadas: 'total de partes pintadas',
    inteiros: 'opcional: quantos círculos desenhar (padrão: os necessários)' },
  exemplo: { partes: 8, pintadas: 3 },
  conferir: conferirFracao,
  descrever: (d) => descreverFracao(d, 'círculo'),
  desenhar(d) {
    const n = quantosInteiros(d), r = 56, gap = 24, W = n * 2 * r + (n - 1) * gap + 24, H = 2 * r + 24;
    let corpo = '', k = 0;
    for (let i = 0; i < n; i += 1) {
      const cx = 12 + r + i * (2 * r + gap), cy = 12 + r, passoG = 360 / d.partes;
      for (let j = 0; j < d.partes; j += 1) {
        const g0 = 90 - j * passoG, pint = i * d.partes + j < d.pintadas;
        const fatia = setor(cx, cy, r, g0, g0 - passoG, { preenche: pint ? COR.preenche : COR.fundo, largura: 1.6 });
        corpo += pint ? passo(k++, fatia, 0.35) : fatia;
      }
      corpo += circulo(cx, cy, r, { largura: 2.4 });
    }
    return { larg: W, alt: H, corpo };
  },
};

const fracao_barra = {
  resumo: 'Fração em barras retangulares divididas em partes iguais; mais de uma barra para frações maiores que 1.',
  habilidades: ['9N1.7', '9N1.8'],
  campos: fracao_pizza.campos,
  exemplo: { partes: 5, pintadas: 7 },
  conferir: conferirFracao,
  descrever: (d) => descreverFracao(d, 'retângulo'),
  desenhar(d) {
    const n = quantosInteiros(d), L = 280, h = 38, gap = 14, W = L + 24, H = n * h + (n - 1) * gap + 24, w = L / d.partes;
    let corpo = '', k = 0;
    for (let i = 0; i < n; i += 1) {
      const y = 12 + i * (h + gap);
      for (let j = 0; j < d.partes; j += 1) {
        const pint = i * d.partes + j < d.pintadas, cel = retangulo(12 + j * w, y, w, h, { preenche: pint ? COR.preenche : COR.fundo, largura: 1.6 });
        corpo += pint ? passo(k++, cel, 0.35) : cel;
      }
      corpo += retangulo(12, y, L, h, { largura: 2.4 });
    }
    return { larg: W, alt: H, corpo };
  },
};

// Valores das marcas da reta, sem erro de arredondamento (0,1 + 0,2 = 0,3).
const marcas = (d) => {
  const n = Math.round((d.fim - d.inicio) / d.passo);
  return Array.from({ length: n + 1 }, (_, i) => Number((d.inicio + i * d.passo).toFixed(10)));
};

const reta_numerica = {
  resumo: 'Reta numérica com marcas igualmente espaçadas, subdivisões e pontos destacados com letra.',
  habilidades: ['9N1.4', '9N1.7', '9N1.9'],
  campos: { inicio: 'primeiro valor marcado', fim: 'último valor marcado', passo: 'distância entre marcas com número',
    subdivisoes: 'opcional: tracinhos entre duas marcas (0 a 9)', pontos: 'opcional: [{ "valor": 1.5, "rotulo": "A" }]',
    ocultar: 'opcional: valores cujo número não aparece (ex.: o que a questão pergunta)' },
  exemplo: { inicio: -2, fim: 3, passo: 1, subdivisoes: 1, pontos: [{ valor: -1.5, rotulo: 'A' }, { valor: 2.5, rotulo: 'B' }], ocultar: [] },
  conferir(d) {
    const e = juntar(numero(d, 'inicio'), numero(d, 'fim'), numero(d, 'passo', false, 1e-9), inteiro(d, 'subdivisoes', 0, 9, true),
      lista(d, 'pontos', 0, 6, true), lista(d, 'ocultar', 0, 30, true));
    if (e.length) return e;
    if (d.fim <= d.inicio) return ['"fim" precisa ser maior que "inicio"'];
    const n = (d.fim - d.inicio) / d.passo;
    if (Math.abs(n - Math.round(n)) > 1e-6) return ['("fim" − "inicio") precisa ser múltiplo de "passo"'];
    if (Math.round(n) > 12) return ['no máximo 12 intervalos (aumente o passo)'];
    return (d.pontos ?? []).flatMap((p, i) => (typeof p.valor !== 'number' || p.valor < d.inicio || p.valor > d.fim
      ? [`o ponto ${i + 1} precisa ter "valor" entre ${d.inicio} e ${d.fim}`] : []));
  },
  descrever(d) {
    const pts = (d.pontos ?? []).map((p) => `${p.rotulo ?? 'um ponto'} em ${num(p.valor)}`);
    return `Reta numérica de ${num(d.inicio)} a ${num(d.fim)}, de ${num(d.passo)} em ${num(d.passo)}`
      + (pts.length ? `, com ${pts.join(' e ')}.` : '.');
  },
  desenhar(d) {
    const W = 340, H = 92, x0 = 26, x1 = W - 26, y = 52, ms = marcas(d), ocultos = new Set(d.ocultar ?? []);
    const X = (v) => x0 + ((v - d.inicio) / (d.fim - d.inicio)) * (x1 - x0), dx = (x1 - x0) / (ms.length - 1);
    let corpo = seta(X(d.inicio) - 12, y, X(d.fim) + 14, y) + seta(X(d.inicio) - 8, y, X(d.inicio) - 16, y);
    const sub = d.subdivisoes ?? 0;
    ms.forEach((v, i) => {
      corpo += linha(X(v), y - 8, X(v), y + 8);
      if (!ocultos.has(v)) corpo += texto(X(v), y + 26, num(v), { tam: 13 });
      for (let s = 1; s <= sub && i < ms.length - 1; s += 1) {
        const xs = r2(X(v) + (dx * s) / (sub + 1));
        corpo += linha(xs, y - 4, xs, y + 4, { largura: 1.4 });
      }
    });
    (d.pontos ?? []).forEach((p, i) => {
      corpo += passo(i, pontoMarcado(X(p.valor), y, { r: 5 }) + (p.rotulo ? texto(X(p.valor), y - 16, p.rotulo, { negrito: true, cor: COR.destaque }) : ''));
    });
    return { larg: W, alt: H, corpo };
  },
};

export const MOLDES = { fracao_pizza, fracao_barra, reta_numerica };
