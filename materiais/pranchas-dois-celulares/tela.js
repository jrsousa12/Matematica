// Prévia da N4 (trocar de celular e usar dois): desenha uma situação de cada vez, com o visual do app. Nada é enviado.
{
  const { astro, ic, topo, nav } = PECAS;
  const $ = (s) => document.querySelector(s);
  const CODIGO = 'K7MP-X4TR-9BWE-3HQD';
  let estado = 'comeco', celular = 'novo', semNet = false, espera = null;
  const cabeca = (pose, titulo, texto) => `<div class="ligar__topo"><span class="ligar__astro">${astro[pose]}</span>
    <div><h1 tabindex="-1">${titulo}</h1><p>${texto}</p></div></div>`;
  const fim = (titulo, texto, corpo) => `<div class="pilha ligar"><div class="ligar__fim"><span class="ligar__astro">${astro.comemorando}</span>
    <h1 tabindex="-1">${titulo}</h1><p>${texto}</p></div><section class="card pilha-sm">${corpo}</section></div>`;
  const ir = (para, texto, classe = '') => `<button class="botao ${classe}" type="button" data-ir="${para}">${texto}</button>`;
  const SEC = 'botao--secundario';
  const linha = (icone, texto) => `<li>${icone}<span>${texto}</span></li>`;

  const quem = '<p class="ligar__quem">Turma 9A<strong>Número 7</strong>da chamada</p>';
  const perfil = (icone, titulo, texto, botao = '') => `<div class="pilha"><section class="card pilha-sm"><h2>Progresso com o professor</h2>
    <div class="ligar__estado">${icone}<div><p><strong>${titulo}</strong></p><p class="pequeno suave">${texto}</p></div></div>${botao}
    <details class="ligar__outras"><summary>Outras formas de enviar</summary><div class="linha"><button class="botao ${SEC}" type="button">Exportar progresso</button></div></details></section>
    <section class="card pilha-sm"><h2>Estatísticas</h2><div class="indicadores indicadores--pares">
      <div class="indicador"><strong>412</strong><span class="pequeno">questões</span></div><div class="indicador"><strong>78%</strong><span class="pequeno">de acerto</span></div>
      <div class="indicador"><strong>46</strong><span class="pequeno">missões</span></div><div class="indicador"><strong>9</strong><span class="pequeno">dominadas</span></div></div></section></div>`;

  const TELAS = {
    comeco: ['Matemática 9º Ano', false, () => `<div class="pilha">
      <section class="card pilha-sm"><h2>Aviso de privacidade</h2><p class="pequeno">Este app foi feito pelo seu professor para a prática de exercícios. Ele <strong>não coleta e-mail, telefone, fotos ou localização</strong>.</p></section>
      <button class="botao" type="button">Continuar</button>
      <section class="card pilha-sm"><h2>Já usa o app em outro celular?</h2>
      <p class="pequeno suave">Peça um código novo ao professor. Ele traz o seu progresso para cá.</p>
      ${ir('digitar', 'Tenho um código', SEC)}
      <details class="ligar__outras"><summary>Tenho o arquivo exportado</summary><button class="botao ${SEC}" type="button">Restaurar pelo arquivo</button></details></section></div>`],
    digitar: ['Ligar ao professor', true, () => `<div class="pilha ligar">${semNet ? cabeca('duvida', 'Sem internet agora', 'Seu código continua valendo.') : cabeca('apontando', 'Digite o seu código', 'Ele vale uma vez só e é só seu.')}
      <section class="card pilha-sm"><div class="campo"><label for="c">Código que o professor passou</label>
      <input class="ligar__codigo" id="c" value="${CODIGO}" readonly><div class="ligar__grupos" aria-hidden="true">${'<i style="--p:100%"></i>'.repeat(4)}</div></div>
      ${semNet ? '<p class="ligar__erro ligar__erro--calmo">Para ligar, o celular precisa de internet. Conecte e toque em Continuar.</p>' : '<p class="pequeno suave" style="margin:0">Código completo.</p>'}
      ${ir('confirmar', 'Continuar')}</section></div>`],
    confirmar: ['Ligar ao professor', true, () => (celular === 'usado' ? TELAS.confirmarusado[2]() : `<div class="pilha ligar">${cabeca('acenando', 'Este é você?', 'Confira antes de ligar.')}
      <section class="card pilha-sm">${quem}<p class="pequeno suave">Se for de outra pessoa, não ligue: o progresso iria para o lugar errado.</p>
      ${ir('trazendo', 'Sim, sou eu')}${ir('digitar', 'Não sou eu', SEC)}</section></div>`)],
    confirmarusado: ['Ligar ao professor', true, () => `<div class="pilha ligar">${cabeca('acenando', 'Este é você?', 'Confira antes de ligar.')}
      <section class="card pilha-sm">${quem}
      <p class="juntar__tem"><strong>Este celular já tem estudo guardado:</strong> 120 XP em 3 dias. Ele vai junto para o seu número.</p>
      ${ir('juntou', 'Sou eu, e o estudo é meu')}${ir('naomeu', 'O estudo daqui é de outra pessoa', SEC)}${ir('digitar', 'Este número não é o meu', SEC)}</section></div>`],
    trazendo: ['Ligar ao professor', false, () => `<div class="pilha ligar">${cabeca('apontando', 'Trazendo o seu progresso', 'Não feche o app agora.')}
      <section class="card pilha-sm"><p role="status"><strong>26 de 41 dias de estudo</strong></p><div class="juntar__barra"><i></i></div>
      <p class="pequeno suave">Se a internet cair, ele continua depois de onde parou.</p></section></div>`],
    caiu: ['Ligar ao professor', false, () => `<div class="pilha ligar">${cabeca('duvida', 'A internet caiu no meio', 'Nada se perdeu.')}
      <section class="card pilha-sm"><p>Seu progresso está guardado com o professor. O celular já está ligado, e o código não é mais necessário.</p>
      ${ir('trazendo', 'Continuar agora')}<p class="pequeno suave">Se preferir, feche o app. Ele tenta de novo quando você abrir com internet.</p></section></div>`],
    nome: ['Matemática 9º Ano', false, () => `<div class="pilha ligar">${cabeca('acenando', 'Como você se chama?', 'Seu nome fica só neste celular.')}
      <section class="card pilha-sm"><div class="campo"><label for="n">Seu nome</label><input id="n" value="Ana Lima" autocomplete="off"></div>
      <label class="caixa-check"><input type="checkbox" checked><span>Li o aviso de privacidade e meu responsável assinou o termo de autorização.</span></label>
      ${ir('voltou', 'Continuar')}</section></div>`],
    voltou: ['Matemática 9º Ano', false, () => fim('Seu progresso voltou!', 'Você continua de onde parou.', `<div class="juntar__volta"><div><strong>1.340</strong>XP</div><div><strong>5</strong>nível</div><div><strong>41</strong>dias</div></div>
      <ul class="ligar__vai">${linha(ic.certo, 'Voltaram também medalhas, selos, cartas, moedas e as compras da Loja.')}${linha(ic.raio, 'O outro celular continua funcionando. O que você estudar em um aparece no outro.')}</ul>
      ${ir('dois', 'Continuar estudando')}`)],
    juntou: ['Ligar ao professor', false, () => fim('Juntei o seu estudo!', 'Nada foi perdido nem contado duas vezes.', `<ul class="juntar__conta">
      <li><span>Estava com o professor</span><b>1.340 XP</b></li><li><span>Estava neste celular</span><b>120 XP</b></li><li><span>Agora você tem</span><b>1.460 XP</b></li></ul>
      <p class="pequeno suave">Moedas foram somadas. Medalhas, selos e cartas dos dois celulares ficaram com você.</p>${ir('dois', 'Continuar estudando')}`)],
    naomeu: ['Ligar ao professor', true, () => `<div class="pilha ligar">${cabeca('duvida', 'Tudo bem, nada foi misturado', 'O código continua valendo.')}
      <section class="card pilha-sm"><p>Crie um espaço só seu neste celular. O estudo da outra pessoa fica guardado no espaço dela.</p>
      ${ir('comeco', 'Criar o meu espaço')}${ir('digitar', 'Voltar', SEC)}</section></div>`],
    dois: ['Perfil', false, () => perfil(ic.certo, 'Enviado hoje, às 19h42', 'Turma 9A, número 7. Chegou do outro celular hoje: 2 missões e 60 XP.')],
    guardado: ['Perfil', false, () => perfil(ic.escudo, '3 dias guardados neste celular', 'Vão sozinhos quando a internet deixar. O estudo do outro celular chega na mesma hora.', ir('dois', 'Tentar agora', `${SEC} botao--compacto`))],
    desligado: ['Perfil', false, () => perfil(ic.cadeado, 'Este celular não está mais ligado', 'Seu progresso continua guardado aqui. Peça um código novo ao professor para juntar tudo.', ir('digitar', 'Digitar código novo'))]
  };

  function mostrar(nome, foco) {
    clearTimeout(espera);
    estado = TELAS[nome] ? nome : 'comeco';
    const [titulo, volta, html] = TELAS[estado];
    $('#topo').innerHTML = topo;
    $('#titulo-pagina').textContent = titulo;
    const moedas = { voltou: 410, juntou: 445, dois: 445, guardado: 445, desligado: 35, confirmarusado: 35 }[estado] ?? (celular === 'usado' ? 35 : 0);
    const numero = document.createTreeWalker($('#topo'), NodeFilter.SHOW_TEXT, (n) => (n.data.trim() === '0' ? 1 : 3)).nextNode();
    if (numero) numero.data = String(moedas);
    const v = $('#topo-voltar'); v.hidden = !volta; if (volta) v.innerHTML = ic.voltar;
    $('#nav').innerHTML = titulo === 'Matemática 9º Ano' || ['juntou', 'trazendo', 'caiu'].includes(estado) ? '' : nav;
    $('#conteudo').innerHTML = html(); scrollTo(0, 0);
    if (foco) $('#conteudo h1')?.focus({ preventScroll: true });
    if (foco && estado === 'trazendo') espera = setTimeout(() => mostrar(semNet ? 'caiu' : 'nome', true), 1800);
  }
  document.addEventListener('click', (e) => {
    const a = e.target.closest('a');
    if (a) { e.preventDefault(); if (a.id === 'topo-voltar') mostrar(estado === 'digitar' ? (celular === 'usado' ? 'desligado' : 'comeco') : 'digitar', true); return; }
    const b = e.target.closest('[data-ir]'); if (!b) return;
    if (estado === 'digitar' && semNet) { mostrar('digitar', true); return; }
    if (estado === 'naomeu' && b.dataset.ir === 'comeco') celular = 'novo';
    mostrar(b.dataset.ir, true);
  });
  addEventListener('message', (e) => {
    if (e.source !== parent || e.data?.previa !== 'pedir') return;
    if (e.data.tema) $('#estilo').href = $('#estilo').getAttribute('href').replace(/app-\w+/, `app-${e.data.tema === 'escuro' ? 'escuro' : 'claro'}`);
    if ('semNet' in e.data) semNet = Boolean(e.data.semNet);
    if (e.data.celular) celular = e.data.celular;
    if (e.data.estado) mostrar(e.data.estado); else if ('semNet' in e.data && estado === 'digitar') mostrar('digitar');
  });
  mostrar(location.hash.slice(1) || 'comeco');
  parent.postMessage({ previa: 'pronta' }, '*');
}
