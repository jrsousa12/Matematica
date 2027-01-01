// Imagem de uma questão no painel (Fase 6, passo 6.1e): a imagem pequena com a descrição embaixo. Se o arquivo não
// estiver no aparelho, aparece o texto alternativo e a descrição continua lá. O endereço vem do motor do app.
import { urlImagem } from '../compartilhado/motor/imagem.js';
import { desenhar } from '../compartilhado/figuras/figuras.js';

// Escape de texto e de atributo (o esc do painel usa o DOM e não protege aspas dentro de alt="...").
const esc = (t) => String(t ?? '').replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');

export function htmlImagem(q) {
  const url = urlImagem(q);
  if (!url) return '';
  const d = esc(q.imagem.descricao);
  return `<figure class="questao-imagem"><img src="${esc(url)}" alt="${d}" loading="lazy" decoding="async">
    <figcaption class="suave">Imagem: ${d}</figcaption></figure>`;
}

// Figura de molde (tabela, gráfico, desenho): o mesmo desenhista do app. Sem desenho, fica a descrição.
export function htmlFigura(q) {
  if (q.imagem) return htmlImagem(q);
  if (!q.figura) return '';
  const f = desenhar(q.figura);
  if (f.svg) return `<figure class="figura">${f.svg}</figure>`;
  return f.descricao ? `<p class="questao-figura suave">Figura: ${esc(f.descricao)}</p>` : '';
}
