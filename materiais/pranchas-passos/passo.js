// Resolução passo a passo: o quadro que abre na correção. O aluno avança e volta no próprio ritmo.
// passos: [{ texto, conta?, figura? }]. A figura mais recente fica no alto e muda junto com o passo.
const SETA = '<svg class="icone" viewBox="0 0 24 24" width="20" height="20" aria-hidden="true"><g style="stroke:var(--ic-contorno);stroke-width:1.8;stroke-linejoin:round"><rect x="3" y="15" width="6" height="6" rx="1.4" style="fill:var(--ic-ciano)"/><rect x="9" y="9" width="6" height="12" rx="1.4" style="fill:var(--ic-amarelo)"/><rect x="15" y="3" width="6" height="18" rx="1.4" style="fill:var(--ic-verde)"/></g></svg>';
const SOM = '<svg class="icone" viewBox="0 0 24 24" width="22" height="22" aria-hidden="true"><path d="M4 9h4l5-4v14l-5-4H4z" style="fill:var(--ic-ciano);stroke:var(--ic-contorno);stroke-width:1.8;stroke-linejoin:round"/><path d="M16.5 9a4 4 0 010 6M19 6.5a8 8 0 010 11" style="fill:none;stroke:currentColor;stroke-width:2;stroke-linecap:round"/></svg>';

export const botaoPassos = () => `<button type="button" class="botao botao--secundario pp-abrir" data-pp-abrir>${SETA}<span>Ver passo a passo</span></button>`;

// Conta com um só sinal de igual fica alinhada por ele, como no caderno.
function htmlConta(conta) {
  const p = conta.split(' = ');
  return p.length === 2 ? `<p class="pp-conta pp-conta--igual"><span>${p[0]}</span><b>=</b><span>${p[1]}</span></p>` : `<p class="pp-conta">${conta}</p>`;
}

// Tira a sobra em volta do desenho, para os números ficarem maiores no quadro.
function aparar(svg) {
  if (!svg) return;
  const c = svg.getBBox();
  svg.setAttribute('viewBox', [c.x - 6, c.y - 6, c.width + 12, c.height + 12].join(' '));
}

export function abrirPassos(raiz, passos, { dentro = false, aoFechar = () => {} } = {}) {
  let i = 0;
  const q = document.createElement('div');
  q.className = `pp${dentro ? ' pp--dentro' : ''}`;
  q.innerHTML = `<div class="pp-fundo" data-pp-fechar></div>
    <section class="pp-quadro" role="dialog" aria-label="Passo a passo" tabindex="-1">
      <header><h2>Passo a passo</h2><button type="button" class="pp-som" data-pp-som aria-label="Ouvir este passo">${SOM}</button>
        <button type="button" class="pp-x" data-pp-fechar aria-label="Fechar">×</button></header>
      <figure class="figura pp-figura"></figure>
      <ol class="pp-lista" aria-live="polite"></ol>
      <footer><div class="pp-pontos" aria-hidden="true">${passos.map(() => '<i></i>').join('')}</div>
        <button type="button" class="botao botao--secundario" data-pp-volta>Anterior</button>
        <button type="button" class="botao" data-pp-vai></button></footer></section>`;
  raiz.append(q);
  const el = (s) => q.querySelector(s);
  const fim = () => i === passos.length - 1;
  function mostrar() {
    const fig = passos.slice(0, i + 1).findLast((p) => p.figura)?.figura || '';
    if (el('.pp-figura').dataset.de !== fig) { el('.pp-figura').innerHTML = fig; el('.pp-figura').dataset.de = fig; el('.pp-figura').hidden = !fig; aparar(el('.pp-figura svg')); }
    el('.pp-figura').hidden = !fig;
    el('.pp-lista').innerHTML = passos.slice(0, i + 1).map((p, k) => `<li class="${k === i ? 'pp-agora' : ''}${k === passos.length - 1 ? ' pp-fim' : ''}">
      <span class="pp-num">${k + 1}</span><p>${p.texto}</p>${p.conta ? htmlConta(p.conta) : ''}</li>`).join('');
    q.querySelectorAll('.pp-pontos i').forEach((p, k) => p.classList.toggle('feito', k <= i));
    el('[data-pp-volta]').textContent = fim() ? 'Ver de novo' : 'Anterior';
    el('[data-pp-volta]').disabled = i === 0;
    el('[data-pp-vai]').textContent = fim() ? 'Entendi' : 'Próximo passo';
    el('[data-pp-vai]').setAttribute('aria-label', fim() ? 'Entendi, fechar' : `Próximo passo, ${i + 2} de ${passos.length}`);
    const lista = el('.pp-lista'); lista.scrollTop = lista.scrollHeight;
    if (dentro) q.scrollIntoView({ block: 'end' });
  }
  const calar = () => { try { speechSynthesis.cancel(); } catch { /* sem voz */ } };
  const fechar = () => { calar(); q.remove(); aoFechar(); };
  q.addEventListener('click', (e) => {
    if (e.target.closest('[data-pp-fechar]')) return fechar();
    if (e.target.closest('[data-pp-som]')) { calar(); try { const f = new SpeechSynthesisUtterance([...q.querySelectorAll('.pp-agora p')].map((p) => p.textContent).join('. ')); f.lang = 'pt-BR'; speechSynthesis.speak(f); } catch { /* sem voz */ } return; }
    if (e.target.closest('[data-pp-vai]')) { if (fim()) return fechar(); i += 1; calar(); mostrar(); }
    if (e.target.closest('[data-pp-volta]')) { i = fim() ? 0 : i - 1; calar(); mostrar(); }
  });
  q.addEventListener('keydown', (e) => { if (e.key === 'Escape') fechar(); });
  mostrar();
  if (!dentro) el('.pp-quadro').focus();
}
