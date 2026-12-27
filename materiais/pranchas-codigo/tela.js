// Prévia da tela "Ligar ao professor": desenha uma situação de cada vez, com o visual do app. Nada é enviado.
{
  const { astro, ic, topo, nav } = PECAS;
  const $ = (s) => document.querySelector(s);
  const LETRAS = '23456789ABCDEFGHJKMNPQRSTVWXYZ';
  let estado = 'perfil', codigo = '', semNet = false, espera = null;

  const limpar = (t) => t.toUpperCase().replace(/[^0-9A-Z]/g, '');
  const agrupar = (t) => (t.match(/.{1,4}/g) || []).join('-');
  // Colar a mensagem inteira do professor também serve: acha o código no meio do texto.
  const achar = (t) => (t.toUpperCase().match(/[0-9A-Z]{4}(?:[ -][0-9A-Z]{4}){3}/) || [t])[0];

  const topoCom = (titulo, volta) => {
    $('#topo').innerHTML = topo;
    $('#titulo-pagina').textContent = titulo;
    const v = $('#topo-voltar'); v.hidden = !volta; if (volta) v.innerHTML = ic.voltar;
  };
  const cabeca = (pose, titulo, texto) => `<div class="ligar__topo"><span class="ligar__astro">${astro[pose]}</span>
    <div><h1 tabindex="-1">${titulo}</h1><p>${texto}</p></div></div>`;
  const vai = `<section class="card pilha-sm"><h2>O que vai para o professor</h2><ul class="ligar__vai">
    <li>${ic.certo}<span>Suas respostas, seus XP e seus dias de estudo.</span></li>
    <li>${ic.escudo}<span><strong>Seu nome não vai.</strong> Só a turma e o seu número da chamada.</span></li></ul></section>`;

  const formulario = (erro, tipo) => `<form class="card pilha-sm" id="form-ligar" novalidate>
      <div class="campo"><label for="codigo-ligar">Código que o professor passou</label>
        <input class="ligar__codigo" id="codigo-ligar" autocomplete="off" autocapitalize="characters" spellcheck="false"
          placeholder="XXXX-XXXX-XXXX-XXXX" value="${agrupar(codigo)}" aria-describedby="ajuda-ligar" ${erro && !tipo ? 'aria-invalid="true"' : ''}>
        <div class="ligar__grupos" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div>
      <p class="pequeno suave" id="ajuda-ligar" style="margin:0" role="status"></p>
      ${erro ? `<p class="ligar__erro ${tipo || ''}" role="alert">${erro}</p>` : ''}
      <button class="botao" type="submit">Continuar</button></form>`;

  const perfil = (cartao) => `<div class="pilha">${cartao}
    <section class="card pilha-sm"><h2>Estatísticas</h2><div class="indicadores indicadores--pares">
      <div class="indicador"><strong>184</strong><span class="pequeno">questões</span></div><div class="indicador"><strong>76%</strong><span class="pequeno">de acerto</span></div>
      <div class="indicador"><strong>21</strong><span class="pequeno">missões</span></div><div class="indicador"><strong>4</strong><span class="pequeno">dominadas</span></div></div></section></div>`;
  const outras = `<details class="ligar__outras"><summary>Outras formas de enviar</summary>
    <div class="linha"><button class="botao botao--secundario botao--compacto" type="button">Exportar arquivo</button>
    <button class="botao botao--secundario botao--compacto" type="button">Enviar link</button></div></details>`;
  const ligadoCom = (icone, texto, detalhe, botao) => perfil(`<section class="card pilha-sm"><h2>Progresso com o professor</h2>
    <div class="ligar__estado">${icone}<div><p><strong>${texto}</strong></p><p class="pequeno suave">${detalhe}</p></div></div>${botao}${outras}</section>`);

  const TELAS = {
    perfil: ['Perfil', false, () => perfil(`<section class="card pilha-sm"><h2>Ligar ao professor</h2>
      <p class="pequeno suave">O professor passou um código para você? Digite uma vez, e o seu progresso passa a ir sozinho.</p>
      <button class="botao" type="button" data-ir="digitar">Digitar o código</button></section>
      <section class="card pilha-sm"><h2>Enviar progresso ao professor</h2><p class="pequeno suave">Sem código, continue enviando por aqui.</p>
      <div class="linha"><button class="botao botao--secundario" type="button">Exportar progresso</button>
      <button class="botao botao--secundario" type="button">Enviar link (WhatsApp)</button></div></section>`)],
    digitar: ['Ligar ao professor', true, () => `<div class="pilha ligar">${cabeca('apontando', 'Digite o seu código', 'Ele vale uma vez só e é só seu.')}${formulario()}${vai}</div>`],
    conferindo: ['Ligar ao professor', true, () => `<div class="pilha ligar">${cabeca('apontando', 'Digite o seu código', 'Ele vale uma vez só e é só seu.')}${formulario()}${vai}</div>`],
    recusado: ['Ligar ao professor', true, () => `<div class="pilha ligar">${cabeca('duvida', 'Esse código não abriu', 'Vamos conferir juntos.')}${formulario('Veja se digitou tudo certo. Se estiver igual ao papel, ele já foi usado ou venceu: peça outro ao professor.')}${vai}</div>`],
    seminternet: ['Ligar ao professor', true, () => `<div class="pilha ligar">${cabeca('duvida', 'Sem internet agora', 'Seu código continua valendo.')}${formulario('Para ligar, o celular precisa de internet só desta vez. Conecte e toque em Continuar.', 'ligar__erro--calmo')}${vai}</div>`],
    confirmar: ['Ligar ao professor', true, () => `<div class="pilha ligar">${cabeca('acenando', 'Este é você?', 'Confira antes de ligar.')}
      <section class="card pilha-sm"><p class="ligar__quem">Turma 9A<strong>Número 7</strong>da chamada</p>
      <p class="pequeno suave">Se o número for de outra pessoa, não ligue: o progresso iria para o lugar errado.</p>
      <button class="botao" type="button" data-ir="pronto">Sim, sou eu</button>
      <button class="botao botao--secundario" type="button" data-ir="naosou">Não sou eu</button></section></div>`],
    naosou: ['Ligar ao professor', true, () => `<div class="pilha ligar">${cabeca('duvida', 'Tudo bem, nada foi ligado', 'O código continua valendo.')}
      <section class="card pilha-sm"><p>Devolva este código ao professor e peça o seu.</p>
      <button class="botao" type="button" data-ir="digitar" data-novo>Digitar outro código</button>
      <button class="botao botao--secundario" type="button" data-ir="perfil">Voltar ao Perfil</button></section></div>`],
    pronto: ['Ligar ao professor', false, () => `<div class="pilha ligar"><div class="ligar__fim"><span class="ligar__astro">${astro.comemorando}</span>
      <h1 tabindex="-1">Celular ligado!</h1><p>Turma 9A, número 7</p></div>
      <section class="card pilha-sm"><ul class="ligar__vai"><li>${ic.certo}<span>O que você já estudou foi enviado.</span></li>
      <li>${ic.raio}<span>Daqui para a frente, vai sozinho quando você termina uma missão.</span></li></ul>
      <button class="botao" type="button" data-ir="enviado">Voltar ao Perfil</button></section></div>`],
    enviado: ['Perfil', false, () => ligadoCom(ic.certo, 'Enviado hoje, às 19h42', 'Turma 9A, número 7. Vai sozinho quando você termina uma missão.', '')],
    guardado: ['Perfil', false, () => ligadoCom(ic.escudo, '3 dias guardados neste celular', 'Vão sozinhos quando a internet voltar. Pode continuar estudando.',
      '<button class="botao botao--secundario botao--compacto" type="button" data-ir="enviado">Tentar agora</button>')],
    desligado: ['Perfil', false, () => ligadoCom(ic.cadeado, 'Este celular não está mais ligado', 'Seu progresso continua guardado aqui. Peça um código novo ao professor.',
      '<button class="botao" type="button" data-ir="digitar" data-novo>Digitar código novo</button>')],
  };

  function andamento() {
    const campo = $('#codigo-ligar'); if (!campo) return;
    document.querySelectorAll('.ligar__grupos i').forEach((g, i) => g.style.setProperty('--p', `${Math.max(0, Math.min(4, codigo.length - i * 4)) * 25}%`));
    const ruim = [...codigo].find((l) => !LETRAS.includes(l)); const falta = 16 - codigo.length;
    $('#ajuda-ligar').textContent = ruim ? `O código não tem "${ruim}". Confira essa parte: ele não usa 0, 1, I, L, O e U.`
      : !codigo.length ? 'Os traços entram sozinhos. Também dá para colar a mensagem do professor.'
        : falta > 0 ? `${falta === 1 ? 'Falta 1 letra ou número' : `Faltam ${falta} letras e números`}.` : $('.ligar__erro') ? '' : 'Código completo.';
    const b = $('#form-ligar button'); b.disabled = Boolean(ruim) || falta !== 0;
  }

  function mostrar(nome, foco) {
    clearTimeout(espera); estado = TELAS[nome] ? nome : 'perfil';
    if (['recusado', 'seminternet', 'conferindo'].includes(estado) && codigo.length !== 16) codigo = 'K7MPX4TR9BWE3HQD';
    const [titulo, volta, html] = TELAS[estado];
    topoCom(titulo, volta); $('#conteudo').innerHTML = html(); scrollTo(0, 0);
    andamento();
    if (estado === 'conferindo') { const b = $('#form-ligar button'); b.disabled = true; b.innerHTML = '<span class="ligar__gira"></span>Conferindo…'; $('#codigo-ligar').readOnly = true; }
    if (foco) $('#conteudo h1')?.focus({ preventScroll: true });
    parent.postMessage({ previa: 'estado', estado }, '*');
  }

  document.addEventListener('input', (e) => {
    if (e.target.id !== 'codigo-ligar') return;
    const campo = e.target; const fim = campo.selectionStart; const antes = limpar(campo.value.slice(0, fim)).length;
    const colou = achar(campo.value) !== campo.value;
    codigo = limpar(achar(campo.value)).slice(0, 16); campo.value = agrupar(codigo);
    const n = colou ? codigo.length : Math.min(antes, codigo.length); const pos = n + Math.max(0, Math.floor((n - 1) / 4));
    campo.setSelectionRange(pos, pos); campo.removeAttribute('aria-invalid'); $('.ligar__erro')?.remove(); andamento();
  });
  document.addEventListener('submit', (e) => {
    e.preventDefault(); if (codigo.length !== 16) return;
    if (semNet) { mostrar('seminternet', true); return; }
    const destino = codigo.startsWith('K7MP') ? 'confirmar' : 'recusado';
    mostrar('conferindo'); espera = setTimeout(() => mostrar(destino, true), 1100);
  });
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a'); if (a) e.preventDefault();
    if (a?.id === 'topo-voltar') { mostrar(['digitar', 'conferindo'].includes(estado) ? 'perfil' : 'digitar', true); return; }
    const b = e.target.closest('[data-ir]'); if (!b) return;
    if (b.hasAttribute('data-novo')) codigo = '';
    mostrar(b.dataset.ir, true);
  });

  const tema = (t) => { $('#estilo').href = `app-${t === 'escuro' ? 'escuro' : 'claro'}.css`; };
  addEventListener('message', (e) => {
    if (e.source !== parent || !e.data || e.data.previa !== 'pedir') return;
    if (e.data.tema) tema(e.data.tema);
    if ('semNet' in e.data) semNet = Boolean(e.data.semNet);
    if (typeof e.data.codigo === 'string') codigo = limpar(e.data.codigo).slice(0, 16);
    if (e.data.estado) mostrar(e.data.estado);
  });
  $('#nav').innerHTML = nav;
  mostrar(location.hash.slice(1) || 'perfil');
  parent.postMessage({ previa: 'pronta' }, '*');
}
