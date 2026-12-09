// Funções puras de apoio: embaralhar, sortear e ler números digitados no jeito brasileiro.

// Embaralha uma cópia do vetor (Fisher-Yates). rand pode ser trocado nos testes.
export function embaralhar(lista, rand = Math.random) {
  const v = [...lista];
  for (let i = v.length - 1; i > 0; i--) {
    const j = Math.floor(rand() * (i + 1));
    [v[i], v[j]] = [v[j], v[i]];
  }
  return v;
}

// Inteiro sorteado entre min e max (inclusive).
export function sortear(min, max, rand = Math.random) {
  return min + Math.floor(rand() * (max - min + 1));
}

// Lê "1.440", "1440,50", "R$ 30", "30%" ou "0.5". Devolve null se não houver número.
export function lerNumero(texto) {
  let t = String(texto ?? '').trim().replace(/[^\d,.\-]/g, '');
  if (!/\d/.test(t)) return null;
  if (t.includes(',')) t = t.replace(/\./g, '').replace(',', '.');
  else if (/^-?\d{1,3}(\.\d{3})+$/.test(t)) t = t.replace(/\./g, '');
  const n = Number(t);
  return Number.isFinite(n) ? n : null;
}

// Número no formato brasileiro, com casas decimais só quando precisa.
export function numeroBr(n) {
  return Number(n).toLocaleString('pt-BR', { maximumFractionDigits: 2 });
}

// Valor em reais: "R$ 1.440" ou "R$ 89,76".
export function reais(n) {
  const casas = Number.isInteger(n) ? 0 : 2;
  return 'R$ ' + Number(n).toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: 2 });
}
