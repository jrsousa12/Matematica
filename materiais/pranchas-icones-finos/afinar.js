// Prévia: afina os contornos dos ícones na página aberta. v = 'A' (fina e suave) ou 'B' (fina e escura).
// Contorno de peça colorida: 60% da largura. Traço que é o próprio desenho (sinais de conta, eixos): 80%, para continuar legível.
window.afinar = (v) => {
  const K = 'var(--ic-contorno)', cor = v === 'A' ? 'var(--ic-linha, #48528f)' : K;
  for (const e of document.querySelectorAll('svg [stroke-width]')) {
    if (e.dataset.lw === undefined) { e.dataset.lw = e.getAttribute('stroke-width'); e.dataset.lc = e.getAttribute('stroke') || ''; }
    const w = parseFloat(e.dataset.lw), c = e.dataset.lc;
    if (c !== K) continue;
    if (v === '0') { e.setAttribute('stroke-width', w); e.setAttribute('stroke', c); continue; }
    const so = e.getAttribute('fill') === 'none', irmao = e.nextElementSibling;
    const par = so && irmao && irmao.getAttribute('d') === e.getAttribute('d') && irmao.getAttribute('stroke-width'); // contorno por baixo de um risco colorido
    const novo = par ? parseFloat(irmao.dataset.lw ?? par) + (w - parseFloat(irmao.dataset.lw ?? par)) * 0.6 : w * (so ? 0.8 : 0.6);
    e.setAttribute('stroke-width', novo.toFixed(2));
    e.setAttribute('stroke', so && !par && e.closest('.simbolo') ? K : cor);
  }
};
// Moldura do azulejo dos ícones (hoje 2 px, quase preta).
{ const st = document.createElement('style'); st.id = 'moldura'; document.head.append(st);
  const antes = window.afinar;
  window.afinar = (v) => { antes(v); st.textContent = v === '0' ? '' : `:root[data-visual="ceu"] :is(.bloco-aba__icone, .grupo-ajustes__icone, .atalho__icone) { border-width: 1.5px !important; border-color: ${v === 'A' ? '#6a74ad' : 'var(--ic-contorno)'} !important; }`; }; }
