// Ajudantes de interface compartilhados pelas abas.

export function esc(valor) {
  const d = document.createElement('div');
  d.textContent = valor ?? '';
  return d.innerHTML;
}

// Etiqueta colorida (verde, amarelo, vermelho ou cinza).
export function pilula(texto, cor) {
  return `<span class="pilula pilula--${cor}">${esc(texto)}</span>`;
}

export function numeroBr(n, casas = 0) {
  return Number(n).toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
}

// Faixas de uso da pesquisa (rotulo e cor), usadas na tabela e no detalhe do aluno.
export const FAIXAS = { alta: ['Alta adesão', 'verde'], media: ['Média adesão', 'amarelo'], baixa: ['Baixa adesão', 'vermelho'] };

// Baixa um texto como arquivo (JSON, CSV etc.).
export function baixar(texto, nome, tipo = 'application/json') {
  const url = URL.createObjectURL(new Blob([texto], { type: tipo }));
  const a = Object.assign(document.createElement('a'), { href: url, download: nome });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
