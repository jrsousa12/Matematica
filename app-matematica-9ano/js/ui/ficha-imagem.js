// "Salvar como imagem" da ficha-resumo (V6.5c): desenha a ficha num canvas, no próprio aparelho (funciona
// offline), e baixa um PNG. Papel sempre claro; cores dos tokens (--ficha-* e --bim-N), letras do app.

import { textoPlano, quebrarLinhas, nomeArquivoFicha } from '../motor/ficha.js';

const L = 1080;            // largura da imagem
const M = 72;              // margem
const W = L - 2 * M;       // largura útil

function cores(bim) {
  const css = getComputedStyle(document.documentElement);
  const v = (n) => css.getPropertyValue(n).trim();
  return { papel: v('--ficha-papel'), tinta: v('--ficha-tinta'), suave: v('--ficha-tinta-suave'), caixa: v('--ficha-caixa'),
    coral: v('--ficha-coral'), coralSuave: v('--ficha-coral-suave'), faixa: v(`--bim-${bim}`) || v('--ficha-faixa'),
    texto: v('--fonte') || 'sans-serif', titulo: v('--fonte-titulo') || 'sans-serif' };
}

// Desenha (ou só mede, sem ctx de verdade) e devolve a altura usada.
function desenhar(ctx, d, c, real) {
  let y = 0;
  const fonte = (tam, titulo, negrito) => { ctx.font = `${negrito ? '700 ' : ''}${tam}px ${titulo ? c.titulo : c.texto}`; };
  const linhas = (txt, x, larg, tam, alt, cor, titulo = false, negrito = false) => {
    fonte(tam, titulo, negrito);
    const ls = quebrarLinhas(textoPlano(txt), larg, (t) => ctx.measureText(t).width);
    if (real) { ctx.fillStyle = cor; ls.forEach((l, i) => ctx.fillText(l, x, y + tam + i * alt)); }
    y += ls.length * alt;
  };
  const caixa = (y0, h, fundo, borda) => {
    if (!real) return;
    ctx.fillStyle = fundo; ctx.beginPath(); if (ctx.roundRect) ctx.roundRect(M, y0, W, h, 24); else ctx.rect(M, y0, W, h); ctx.fill();
    if (borda) { ctx.strokeStyle = borda; ctx.lineWidth = 4; ctx.stroke(); }
  };

  if (real) { ctx.fillStyle = c.papel; ctx.fillRect(0, 0, L, ctx.canvas.height); ctx.fillStyle = c.faixa; ctx.fillRect(0, 0, L, 28); }
  y = 72;
  linhas(`FICHA DE ESTUDO · ${d.codigo}`, M, W, 28, 40, c.suave, false, true);
  y += 8;
  linhas(d.habilidade, M, W, 60, 70, c.tinta, true);
  for (const l of d.licoes) {
    y += 36;
    if (d.licoes.length > 1) { linhas(l.titulo, M, W, 40, 50, c.tinta, true); y += 12; }
    for (const t of l.topicos) {
      const y0 = y;
      linhas(t, M + 44, W - 44, 32, 46, c.tinta);
      if (real) { ctx.fillStyle = c.faixa; ctx.beginPath(); ctx.arc(M + 14, y0 + 22, 9, 0, 7); ctx.fill(); }
      y += 14;
    }
    for (const e of l.exemplos) {
      const y0 = y; y += 28;
      const medir = () => { const s = y; linhas('Exemplo', M + 28, W - 56, 28, 40, c.suave, false, true); linhas(e.enunciado, M + 28, W - 56, 32, 46, c.tinta);
        if (e.resposta) linhas(`Resposta: ${e.resposta}`, M + 28, W - 56, 32, 46, c.tinta, false, true); return y - s; };
      if (real) { const h = (() => { const r = real; real = false; const a = medir(); y -= a; real = r; return a; })(); caixa(y0, h + 56, c.caixa); }
      medir(); y += 28 + 20;
    }
    if (l.cuidado) {
      const y0 = y; y += 28;
      const medir = () => { const s = y; linhas('Cuidado com', M + 28, W - 56, 28, 40, c.coral, false, true); linhas(l.cuidado, M + 28, W - 56, 32, 46, c.tinta); return y - s; };
      if (real) { const h = (() => { real = false; const a = medir(); y -= a; real = true; return a; })(); caixa(y0, h + 56, c.coralSuave, c.coral); }
      medir(); y += 28 + 20;
    }
  }
  y += 24;
  linhas('Matemática 9º ano', M, W, 24, 34, c.suave);
  return y + 48;
}

// d: { codigo, habilidade, bimestre, licoes: [dadosFicha(...)] }
export async function salvarFichaComoImagem(d) {
  const c = cores(d.bimestre);
  try { await Promise.all([document.fonts.load(`32px ${c.texto}`), document.fonts.load(`60px ${c.titulo}`)]); } catch (e) { /* segue com a letra que houver */ }
  const canvas = document.createElement('canvas');
  canvas.width = L; canvas.height = 10;
  const ctx = canvas.getContext('2d');
  canvas.height = desenhar(ctx, d, c, false);
  desenhar(ctx, d, c, true);
  const blob = await new Promise((res) => canvas.toBlob(res, 'image/png'));
  const a = document.createElement('a');
  a.href = URL.createObjectURL(blob);
  a.download = nomeArquivoFicha(d.codigo);
  document.body.append(a); a.click(); a.remove();
  setTimeout(() => URL.revokeObjectURL(a.href), 4000);
}
