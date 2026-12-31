// Ajudantes de interface compartilhados pelas abas.

// Troca os 5 caracteres que mudam o sentido do HTML, inclusive as aspas: o texto também vai dentro de atributos.
const HTML = { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' };
export const esc = (valor) => String(valor ?? '').replace(/[&<>"']/g, (c) => HTML[c]);

// Etiqueta colorida (verde, amarelo, vermelho ou cinza).
export function pilula(texto, cor) {
  return `<span class="pilula pilula--${cor}">${esc(texto)}</span>`;
}

export function numeroBr(n, casas = 0) {
  return Number(n).toLocaleString('pt-BR', { minimumFractionDigits: casas, maximumFractionDigits: casas });
}

// Faixas de uso da pesquisa (rotulo e cor), usadas na tabela e no detalhe do aluno.
export const FAIXAS = { alta: ['Alta adesão', 'verde'], media: ['Média adesão', 'amarelo'], baixa: ['Baixa adesão', 'vermelho'] };

// Quem precisa do professor (analytics/risk-detector.js).
export const NIVEIS = { ok: ['Em dia', 'verde'], atencao: ['Acompanhar', 'amarelo'], risco: ['Precisa de você', 'vermelho'] };

// Situação de uma atividade aberta (rótulo e cor), na aba Abertas e na ficha do aluno.
export const SITUACAO_ABERTA = { corrigir: ['Para corrigir', 'cinza'], certo: ['Certo', 'verde'], parte: ['Em parte', 'amarelo'], ainda: ['Ainda não', 'vermelho'] };

// Baixa um texto como arquivo (JSON, CSV etc.).
export function baixar(texto, nome, tipo = 'application/json') {
  const url = URL.createObjectURL(new Blob([texto], { type: tipo }));
  const a = Object.assign(document.createElement('a'), { href: url, download: nome });
  document.body.append(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}
