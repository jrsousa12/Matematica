// Os testes que não são sobre as dobras (cartões que abrem e fecham) as encontram já abertas. O abrir e fechar de verdade,
// com toque, é conferido no e2e-painel-partes.mjs. alvo: página ou contexto do Playwright; chamar antes do primeiro goto.
export const comDobrasAbertas = (alvo) => alvo.addInitScript(() => {
  const vistas = new WeakSet();
  new MutationObserver(() => document.querySelectorAll('.dobra, .escolher-habs, .mais-filtros').forEach((d) => {
    if (!vistas.has(d)) { vistas.add(d); d.open = true; }
  })).observe(document, { childList: true, subtree: true });
});
