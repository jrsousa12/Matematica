// Céu do mapa (V6.6): regras puras, sem tela. Cada bimestre é uma constelação; cada habilidade, uma estrela.
// As posições saem de uma semente fixa por bimestre: o céu é sempre o mesmo em todo celular.

// Gerador simples e repetível (mesma semente, mesmos números).
function sorteador(semente) {
  let s = (semente * 2654435761) >>> 0 || 1;
  return () => { s ^= s << 13; s >>>= 0; s ^= s >> 17; s ^= s << 5; s >>>= 0; return s / 4294967296; };
}

// n estrelas numa caixa de 0 a 100 (largura) por 0 a 60 (altura), em zigue-zague de 3 faixas, com tremida.
// A ordem da lista é a ordem das habilidades, e a linha da constelação liga uma à seguinte.
export function constelacao(n, semente) {
  const sorte = sorteador(semente);
  const colunas = Math.max(1, Math.ceil(n / 3));
  return Array.from({ length: n }, (_, i) => {
    const col = Math.floor(i / 3);
    const linha = col % 2 === 0 ? i % 3 : 2 - (i % 3);
    const x = colunas === 1 ? 50 : 8 + (84 * col) / (colunas - 1) + (sorte() - 0.5) * 11;
    const y = 10 + linha * 20 + (sorte() - 0.5) * 14;
    return { x: Math.round(x * 10) / 10, y: Math.round(y * 10) / 10 };
  });
}

// Ritmo de cada estrela do Mapa (segundos): `t` é a duração de uma respiração e `a` o atraso negativo, para
// cada uma começar num ponto diferente. Fixo por bimestre e posição: o céu não muda a cada abertura.
export function ritmo(i, semente) {
  const sorte = sorteador(semente * 100 + i + 1);
  sorte(); // o primeiro número de sementes vizinhas sai parecido
  const t = 2.6 + sorte() * 2.2;
  return { t: Math.round(t * 100) / 100, a: -Math.round(sorte() * 800) / 100 };
}

// Estado da estrela: apagada (fechada), contorno (aberta, sem prática), brilhando (em prática ou reforço),
// acesa (dominada) e ouro (medalha de ouro).
export function estadoEstrela(h) {
  if (!h.aberta) return 'apagada';
  if (h.medalha === 'ouro') return 'ouro';
  if (h.situacao === 'dominada') return 'acesa';
  if (h.situacao === 'pratica' || h.situacao === 'reforco') return 'brilhando';
  return 'contorno';
}

// A linha entre duas estrelas "liga" quando as duas estão dominadas (acesa ou ouro).
export const linhaLigada = (a, b) => ['acesa', 'ouro'].includes(a) && ['acesa', 'ouro'].includes(b);

// Quantas dominadas e quantas abertas no bimestre (texto da legenda).
export function contagemBimestre(habilidades) {
  const estados = habilidades.map(estadoEstrela);
  return { total: estados.length, abertas: estados.filter((e) => e !== 'apagada').length,
    acesas: estados.filter((e) => e === 'acesa' || e === 'ouro').length };
}
