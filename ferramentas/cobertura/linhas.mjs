// Funções puras da medição de cobertura: que linhas de um arquivo são código e quais rodaram.
// A entrada é o formato do V8 (o mesmo do Node com NODE_V8_COVERAGE e do Chromium no Playwright):
// uma lista de funções, cada uma com faixas { startOffset, endOffset, count }.

// Números das linhas (a partir de 1) que têm código: tira linhas vazias e comentários.
export function linhasDeCodigo(fonte) {
  const linhas = fonte.split('\n');
  const codigo = new Set();
  let emBloco = false;
  linhas.forEach((original, i) => {
    let t = original.trim();
    if (emBloco) {
      const fim = t.indexOf('*/');
      if (fim === -1) return;
      emBloco = false;
      t = t.slice(fim + 2).trim();
    }
    if (t.startsWith('/*')) {
      const fim = t.indexOf('*/', 2);
      if (fim === -1) { emBloco = true; return; }
      t = t.slice(fim + 2).trim();
    }
    if (!t || t.startsWith('//')) return;
    codigo.add(i + 1);
  });
  return codigo;
}

// Pinta o texto com a contagem de cada faixa (a faixa de dentro vale mais) e devolve as linhas que rodaram.
export function linhasExecutadas(fonte, funcoes) {
  const faixas = funcoes.flatMap((f) => f.ranges || [])
    .sort((a, b) => a.startOffset - b.startOffset || (b.endOffset - b.startOffset) - (a.endOffset - a.startOffset));
  const conta = new Int32Array(fonte.length).fill(-1);
  for (const r of faixas) conta.fill(r.count > 0 ? 1 : 0, Math.max(0, r.startOffset), Math.min(fonte.length, r.endOffset));
  const rodou = new Set();
  let linha = 1;
  for (let i = 0; i < fonte.length; i++) {
    const c = fonte.charCodeAt(i);
    if (c === 10) { linha++; continue; }
    if (c === 32 || c === 9 || c === 13) continue;
    if (conta[i] === 1) rodou.add(linha);
  }
  return rodou;
}

// Junta o resultado de um arquivo: linhas de código, quantas rodaram e as faixas de linhas que não rodaram.
export function resumo(codigo, rodou) {
  const faltam = [...codigo].filter((n) => !rodou.has(n)).sort((a, b) => a - b);
  const cobertas = codigo.size - faltam.length;
  return { linhas: codigo.size, cobertas, pct: codigo.size ? Math.round((cobertas / codigo.size) * 100) : 100, faltam: faixasDe(faltam) };
}

// [3,4,5,9] -> "3-5 9"
export function faixasDe(numeros) {
  const partes = [];
  for (let i = 0; i < numeros.length; i++) {
    let j = i;
    while (j + 1 < numeros.length && numeros[j + 1] === numeros[j] + 1) j++;
    partes.push(i === j ? `${numeros[i]}` : `${numeros[i]}-${numeros[j]}`);
    i = j;
  }
  return partes.join(' ');
}
