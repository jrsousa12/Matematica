// Troféu em 3D (item 5 da lista do professor, prévia aprovada em materiais/pranchas-trofeu/previa-3d.html).
// Monta o modelo por contas, sem arquivo: taça e base giradas em torno do eixo, alças em tubo e estrela em relevo.
// Puro: devolve um Float32Array com 7 números por ponto (posição x y z, direção da face x y z e material).

export const NUMEROS_POR_PONTO = 7;
export const MATERIAL = { ouro: 0, base: 1, estrela: 2, dentro: 3 };

const VOLTA = Math.PI * 2;
const unitario = (a) => { const l = Math.hypot(...a) || 1; return a.map((x) => x / l); };

// Curva suave que passa por todos os pontos (Catmull-Rom), com n passos entre um e outro.
export function curva(pontos, n = 8) {
  const r = [];
  for (let i = 0; i < pontos.length - 1; i++) {
    const [a, b, c, d] = [pontos[i - 1] || pontos[i], pontos[i], pontos[i + 1], pontos[i + 2] || pontos[i + 1]];
    for (let k = 0; k < n; k++) {
      const t = k / n;
      r.push(b.map((_, j) => 0.5 * (2 * b[j] + (c[j] - a[j]) * t + (2 * a[j] - 5 * b[j] + 4 * c[j] - d[j]) * t * t
        + (3 * b[j] - a[j] - 3 * c[j] + d[j]) * t * t * t)));
    }
  }
  r.push(pontos.at(-1));
  return r;
}

const COPO = curva([[0.1, -0.22], [0.3, -0.13], [0.53, 0.12], [0.63, 0.48], [0.68, 0.88]], 10); // [raio, altura]

// Raio da taça numa altura: a estrela acompanha a curva dela.
export function raioDaTaca(y) {
  const i = COPO.findIndex((p, k) => k > 0 && p[1] >= y);
  const [a, b] = [COPO[i - 1], COPO[i]];
  return a[0] + (b[0] - a[0]) * (y - a[1]) / (b[1] - a[1]);
}

export function montarTrofeu() {
  const saida = [];
  const ponto = ([p, n], m) => saida.push(...p, ...n, m);
  const quadro = (a, b, c, d, m) => [a, b, c, a, c, d].forEach((v) => ponto(v, m));

  // Perfil [raio, altura] girado em torno do eixo. sentido -1 = parede de dentro.
  const torno = (perfil, m, sentido = 1, fatias = 72) => {
    const dir = perfil.map((_, i) => {
      const a = perfil[Math.max(i - 1, 0)], b = perfil[Math.min(i + 1, perfil.length - 1)];
      return unitario([(b[1] - a[1]) * sentido, -(b[0] - a[0]) * sentido]);
    });
    const v = (i, j) => {
      const c = Math.cos(j / fatias * VOLTA), s = Math.sin(j / fatias * VOLTA);
      return [[perfil[i][0] * c, perfil[i][1], perfil[i][0] * s], [dir[i][0] * c, dir[i][1], dir[i][0] * s]];
    };
    for (let i = 0; i < perfil.length - 1; i++) {
      for (let j = 0; j < fatias; j++) quadro(v(i, j), v(i + 1, j), v(i + 1, j + 1), v(i, j + 1), m);
    }
  };
  const anel = (raio, y, grossura) => torno(Array.from({ length: 17 }, (_, k) =>
    [raio + grossura * Math.cos(k / 16 * VOLTA), y + grossura * Math.sin(k / 16 * VOLTA)]), MATERIAL.ouro);

  // Taça, haste e base
  torno(COPO, MATERIAL.ouro);
  torno(curva([[0, 0], [0.3, 0.03], [0.49, 0.2], [0.58, 0.5], [0.64, 0.88]]), MATERIAL.dentro, -1);
  anel(0.66, 0.89, 0.05);
  torno(curva([[0.36, -0.72], [0.2, -0.66], [0.1, -0.54], [0.09, -0.42]]), MATERIAL.ouro);
  anel(0.1, -0.37, 0.075);
  torno([[0.09, -0.34], [0.1, -0.2]], MATERIAL.ouro);
  anel(0.4, -0.74, 0.045);
  torno(curva([[0.47, -1.08], [0.45, -0.95], [0.42, -0.78]], 6), MATERIAL.base);
  torno([[0.42, -0.78], [0, -0.74]], MATERIAL.base);
  anel(0.47, -1.1, 0.05);

  // Alças: um tubo que segue a curva, uma de cada lado
  const alca = curva([[0.58, 0.7], [0.86, 0.8], [1.02, 0.62], [0.93, 0.32], [0.72, 0.13], [0.45, 0.1]], 10);
  const gomos = 12;
  for (const lado of [1, -1]) {
    const v = (i, k) => {
      const a = alca[Math.max(i - 1, 0)], b = alca[Math.min(i + 1, alca.length - 1)];
      const t = unitario([b[0] - a[0], b[1] - a[1]]), e = Math.cos(k / gomos * VOLTA);
      const n = [-t[1] * e * lado, t[0] * e, Math.sin(k / gomos * VOLTA)];
      return [[alca[i][0] * lado + n[0] * 0.06, alca[i][1] + n[1] * 0.06, n[2] * 0.075], n];
    };
    for (let i = 0; i < alca.length - 1; i++) {
      for (let k = 0; k < gomos; k++) quadro(v(i, k), v(i + 1, k), v(i + 1, k + 1), v(i, k + 1), MATERIAL.ouro);
    }
  }

  // Estrela em relevo, na frente e atrás (cada face com a sua direção, para as quinas aparecerem)
  const Y = 0.46;
  for (const lado of [1, -1]) {
    const p = (k, relevo) => {
      const r = k % 2 ? 0.115 : 0.26, x = r * Math.sin(k / 10 * VOLTA), y = Y + r * Math.cos(k / 10 * VOLTA);
      return [x * lado, y, (Math.sqrt(raioDaTaca(y) ** 2 - x * x) + relevo) * lado];
    };
    const face = (a, b, c) => {
      const u = b.map((x, i) => x - a[i]), w = c.map((x, i) => x - a[i]);
      let n = unitario([u[1] * w[2] - u[2] * w[1], u[2] * w[0] - u[0] * w[2], u[0] * w[1] - u[1] * w[0]]);
      const fora = [0, 1, 2].map((i) => (a[i] + b[i] + c[i]) / 3 - [0, Y, 0.5 * lado][i]);
      if (n[0] * fora[0] + n[1] * fora[1] + n[2] * fora[2] < 0) n = n.map((x) => -x);
      [a, b, c].forEach((v) => ponto([v, n], MATERIAL.estrela));
    };
    const pico = [0, Y, (raioDaTaca(Y) + 0.12) * lado];
    for (let k = 0; k < 10; k++) {
      const a = p(k, 0.045), b = p(k + 1, 0.045), c = p(k, -0.04), d = p(k + 1, -0.04);
      face(pico, a, b); face(a, b, c); face(b, c, d);
    }
  }
  return new Float32Array(saida);
}
