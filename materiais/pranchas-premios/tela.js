// Celular da prévia do fim da missão: mostra a opção e o dia pedidos pela página; as partes chegam uma por vez, como no app.
let dados, nome = 'cheio-b', espera = [];
const $ = (s) => document.querySelector(s);
const pular = () => { espera.forEach(clearTimeout); espera = []; document.querySelectorAll('.espera').forEach((e) => e.classList.remove('espera')); };

function mostrar() {
  pular();
  $('#conteudo').innerHTML = dados.telas[nome].html.replace(/src="(icons\/[^"]+)"/g, (_, a) => `src="${dados.icones[a] || a}"`);
  scrollTo(0, 0);
  if (matchMedia('(prefers-reduced-motion: reduce)').matches) return;
  [...document.querySelectorAll('.tela-ceu > *')].slice(1).forEach((p, i) => {
    p.classList.add('espera');
    espera.push(setTimeout(() => {
      p.classList.remove('espera');
      const b = p.getBoundingClientRect();
      if (b.bottom + 20 > innerHeight) scrollBy({ top: Math.min(b.bottom + 20 - innerHeight, b.top - 72), behavior: 'smooth' });
    }, 700 + i * 1430));
  });
}
addEventListener('pointerdown', pular); addEventListener('wheel', pular, { passive: true });
document.addEventListener('click', (e) => {
  if (e.target.closest('a')) e.preventDefault();
  const peca = e.target.closest('[data-premio]');
  if (peca) $('.premio-recado').textContent = dados.telas[nome].ganhos[peca.dataset.premio];
  const proximo = e.target.closest('[data-proximo]');
  if (!proximo) return;
  const passos = [...document.querySelectorAll('[data-passo]')], i = passos.findIndex((p) => !p.hidden) + 1;
  passos[i - 1].hidden = true; passos[i].hidden = false;
  $('[data-conta]').textContent = `Prêmio ${i + 1} de ${passos.length}`;
  if (i === passos.length - 1) proximo.hidden = true;
});
addEventListener('message', ({ data, source }) => { if (source === parent && source !== window && data.nome) { nome = data.nome; if (dados) mostrar(); } });
fetch('telas.json').then((r) => r.json()).then(([d]) => {
  dados = d;
  for (const [k, v] of Object.entries(d.attrs)) document.documentElement.setAttribute(k, v);
  mostrar();
});
