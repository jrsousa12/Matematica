// Moldes de Geometria (2): paralelas cortadas por transversal, teorema de Tales e circunferência.
import { COR, linha, circulo, caminho, texto, passo, marcaAngulo, rotuloLado, polar, pontoMarcado, num, r2 } from './pecas.js';
import { numero, lista, juntar, grausDoTexto } from './regras.js';

const parseMedida = (t) => { const m = String(t ?? '').trim().match(/^(\d+(?:,\d+)?)(\s*[a-z]+)?$/i); return m ? Number(m[1].replace(',', '.')) : null; };

const paralelas_transversal = {
  resumo: 'Duas paralelas (r e s) cortadas por uma transversal (t), com os 8 ângulos numerados de 1 a 8.',
  habilidades: ['9G1.9', '9G1.10', '9G2.3'],
  campos: { angulo: 'inclinação da transversal em graus (15 a 165); é a medida dos ângulos 1, 3, 5 e 7',
    rotulos: 'opcional: { "1": "x", "5": "60°" } (posições: 1 acima à direita, 2 acima à esquerda, 3 abaixo à esquerda, 4 abaixo à direita; 5 a 8 iguais na reta de baixo)',
    nomes: 'opcional: false esconde as letras r, s e t' },
  exemplo: { angulo: 60, rotulos: { 3: '60°', 5: 'x' } },
  conferir(d) {
    const e = juntar(numero(d, 'angulo', false, 15, 165));
    if (e.length) return e;
    const erros = [];
    Object.entries(d.rotulos ?? {}).forEach(([k, t]) => {
      const i = Number(k), medida = i % 2 ? d.angulo : 180 - d.angulo, g = grausDoTexto(t);
      if (!(i >= 1 && i <= 8)) erros.push(`posição de ângulo "${k}" não existe (use 1 a 8)`);
      else if (g !== null && Math.abs(g - medida) > 0.01) erros.push(`o ângulo ${i} está escrito ${t}, mas com "angulo" ${d.angulo} ele mede ${num(medida)}°`);
    });
    return erros;
  },
  descrever: (d) => `Retas paralelas r e s cortadas pela transversal t, que forma ${num(d.angulo)}° com elas`
    + (Object.keys(d.rotulos ?? {}).length ? `; ${Object.entries(d.rotulos).map(([k, t]) => `ângulo ${k} = ${t}`).join(', ')}` : '') + '.',
  desenhar(d) {
    const W = 320, H = 230, th = d.angulo, dx = 45 / Math.tan((th * Math.PI) / 180), V = [[160 + dx, 75], [160 - dx, 165]];
    const [ta, tb] = [polar(V[0][0], V[0][1], 62, th), polar(V[1][0], V[1][1], 62, th + 180)];
    let corpo = linha(14, 75, 300, 75, { largura: 2.4 }) + linha(14, 165, 300, 165, { largura: 2.4 }) + linha(ta[0], ta[1], tb[0], tb[1], { largura: 2.4 });
    if (d.nomes !== false) corpo += texto(310, 80, 'r', { negrito: true }) + texto(310, 170, 's', { negrito: true }) + texto(ta[0] + 10, ta[1] + 4, 't', { negrito: true });
    const dirs = [0, th, 180, 180 + th, 360];
    Object.entries(d.rotulos ?? {}).forEach(([k, t], j) => {
      const i = Number(k) - 1, P = V[i < 4 ? 0 : 1], q = i % 4;
      corpo += passo(j, marcaAngulo(P, polar(P[0], P[1], 40, dirs[q]), polar(P[0], P[1], 40, dirs[q + 1]), { rotulo: t, r: 18, distRotulo: 13 }));
    });
    return { larg: W, alt: H, corpo };
  },
};

const tales = {
  resumo: 'Três paralelas cortadas por duas transversais (teorema de Tales), com as medidas dos segmentos.',
  habilidades: ['9G2.6', '9A2.1'],
  campos: { esquerda: 'dois textos dos segmentos na transversal da esquerda, de cima para baixo, ex.: ["4", "6"]',
    direita: 'dois textos na transversal da direita, ex.: ["6", "x"]', proporcao: 'opcional: [distância 1, distância 2] usadas no desenho (padrão [2, 3])' },
  exemplo: { esquerda: ['4 cm', '6 cm'], direita: ['6 cm', 'x'] },
  conferir(d) {
    const e = juntar(lista(d, 'esquerda', 2, 2), lista(d, 'direita', 2, 2), lista(d, 'proporcao', 2, 2, true));
    if (e.length) return e;
    const v = [...d.esquerda, ...d.direita].map(parseMedida);
    if (v.every((x) => x !== null) && Math.abs(v[0] * v[3] - v[1] * v[2]) > 1e-6) return [`as medidas não seguem Tales: ${d.esquerda.join('/')} é diferente de ${d.direita.join('/')}`];
    return [];
  },
  descrever: (d) => `Três retas paralelas cortadas por duas transversais. Na da esquerda, os segmentos medem ${d.esquerda.join(' e ')}; `
    + `na da direita, ${d.direita.join(' e ')}.`,
  desenhar(d) {
    const [p1, p2] = d.proporcao ?? [2, 3], W = 320, H = 230, y0 = 30, k = 170 / (p1 + p2), ys = [y0, y0 + p1 * k, y0 + (p1 + p2) * k];
    const xe = (y) => 70 + (y - y0) * 0.18, xd = (y) => 190 + (y - y0) * 0.55;
    let corpo = ys.map((y) => linha(14, y, 306, y, { largura: 2.2 })).join('');
    corpo += linha(xe(y0 - 16), y0 - 16, xe(ys[2] + 16), ys[2] + 16, { largura: 2 }) + linha(xd(y0 - 16), y0 - 16, xd(ys[2] + 12), ys[2] + 12, { largura: 2 });
    ys.forEach((y) => { corpo += pontoMarcado(xe(y), y, { r: 3.5 }) + pontoMarcado(xd(y), y, { r: 3.5 }); });
    [0, 1].forEach((i) => {
      const ym = (ys[i] + ys[i + 1]) / 2;
      corpo += passo(i, texto(xe(ym) - 10, ym + 4, d.esquerda[i], { tam: 13, ancora: 'end', cor: COR.destaque })
        + texto(xd(ym) + 10, ym + 4, d.direita[i], { tam: 13, ancora: 'start', cor: COR.destaque }));
    });
    return { larg: W, alt: H, corpo };
  },
};

const ELEMENTOS = ['raio', 'diametro', 'corda', 'arco', 'angulo_central', 'angulo_inscrito', 'tangente'];
const circunferencia = {
  resumo: 'Circunferência com centro O e os elementos escolhidos: raio, diâmetro, corda, arco, ângulo central, ângulo inscrito e tangente.',
  habilidades: ['9G1.8', '9G2.7'],
  campos: { elementos: `lista com alguns de: ${ELEMENTOS.join(', ')}`, rotulos: 'opcional: { "raio": "5 cm", "angulo_central": "80°", ... }' },
  exemplo: { elementos: ['raio', 'arco', 'angulo_central', 'angulo_inscrito'], rotulos: { raio: 'r', angulo_central: '80°', angulo_inscrito: 'x' } },
  conferir(d) {
    const e = juntar(lista(d, 'elementos', 1, 7));
    if (e.length) return e;
    const ruins = d.elementos.filter((x) => !ELEMENTOS.includes(x));
    if (ruins.length) return [`elemento(s) desconhecido(s): ${ruins.join(', ')}`];
    const gc = grausDoTexto(d.rotulos?.angulo_central ?? ''), gi = grausDoTexto(d.rotulos?.angulo_inscrito ?? '');
    return gc !== null && gi !== null && Math.abs(gc - 2 * gi) > 0.01 ? [`o ângulo central (${num(gc)}°) deveria ser o dobro do inscrito (${num(gi)}°), pois olham o mesmo arco`] : [];
  },
  descrever: (d) => `Circunferência de centro O com ${d.elementos.map((x) => x.replace('_', ' ').replace('diametro', 'diâmetro').replace('angulo', 'ângulo')
    + (d.rotulos?.[x] ? ` (${d.rotulos[x]})` : '')).join(', ')}.`,
  desenhar(d) {
    const W = 320, H = 240, O = [160, 116], R = 88, tem = (x) => d.elementos.includes(x), rot = (x, p) => d.rotulos?.[x] ?? p;
    const P = (g) => polar(O[0], O[1], R, g), A = P(20), B = P(70), C = P(230);
    let corpo = circulo(O[0], O[1], R, { largura: 2.4 }) + pontoMarcado(O[0], O[1], { r: 3.5, cor: COR.traco }) + texto(O[0] - 10, O[1] + 18, 'O', { negrito: true });
    const partes = [];
    if (tem('raio')) { const Q = P(120); partes.push(linha(O[0], O[1], Q[0], Q[1], { cor: COR.destaque }) + rotuloLado(O, Q, [O[0], O[1] - 40], rot('raio', 'r'), { dist: 12 })); }
    if (tem('diametro')) { const Q1 = P(180), Q2 = P(0); partes.push(linha(Q1[0], Q1[1], Q2[0], Q2[1], { cor: COR.destaque }) + texto(O[0] - R / 2, O[1] - 8, rot('diametro', 'd'), { tam: 13 })); }
    if (tem('corda')) { const Q1 = P(160), Q2 = P(205); partes.push(linha(Q1[0], Q1[1], Q2[0], Q2[1], { cor: COR.alerta }) + rotuloLado(Q1, Q2, O, rot('corda', 'corda'), { dist: 12 })); }
    if (tem('arco')) partes.push(caminho(`M${r2(A[0])} ${r2(A[1])}A${R} ${R} 0 0 0 ${r2(B[0])} ${r2(B[1])}`, { cor: COR.destaque, largura: 5 })
      + (d.rotulos?.arco ? texto(...polar(O[0], O[1], R + 16, 45), d.rotulos.arco, { tam: 13, meio: true }) : ''));
    if (tem('angulo_central')) partes.push(linha(O[0], O[1], A[0], A[1]) + linha(O[0], O[1], B[0], B[1]) + marcaAngulo(O, A, B, { rotulo: rot('angulo_central', null), r: 20 }));
    if (tem('angulo_inscrito')) partes.push(linha(C[0], C[1], A[0], A[1]) + linha(C[0], C[1], B[0], B[1]) + marcaAngulo(C, A, B, { rotulo: rot('angulo_inscrito', null), r: 26 }));
    if (tem('tangente')) { const T = P(300), [u, v] = [Math.cos(Math.PI / 6), -Math.sin(Math.PI / 6)]; partes.push(linha(T[0] - 70 * u, T[1] - 70 * v, T[0] + 70 * u, T[1] + 70 * v, { cor: COR.alerta }) + pontoMarcado(T[0], T[1], { r: 3.5 })); }
    if (tem('arco') || tem('angulo_central') || tem('angulo_inscrito')) {
      partes.push(texto(...polar(O[0], O[1], R + 14, 20), 'A', { negrito: true, meio: true }) + texto(...polar(O[0], O[1], R + 14, 70), 'B', { negrito: true, meio: true })
        + (tem('angulo_inscrito') ? texto(...polar(O[0], O[1], R + 14, 230), 'C', { negrito: true, meio: true }) : ''));
    }
    partes.forEach((s, i) => { corpo += passo(i, s); });
    return { larg: W, alt: H, corpo };
  },
};

export const MOLDES = { paralelas_transversal, tales, circunferencia };
