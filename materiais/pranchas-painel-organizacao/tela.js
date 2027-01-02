// A tela da prévia: navega entre as telas de hoje e as da proposta. Nada é gravado.
{
  const AREAS = {
    hoje: { hoje: ['hoje'], turma: ['painel', 'turma', 'habilidades', 'contas'], aula: ['liberacao', 'simulados', 'revisao', 'questoes', 'abertas'], ajustes: ['importar', 'exportar', 'documentos', 'config'] },
    nova: { hoje: ['hoje'], turma: ['painel', 'habilidades', 'contas', 'turma'], aula: ['liberacao', 'codigos', 'questoes', 'abertas'], ajustes: ['arquivos', 'config'] }
  };
  const NOMES = { painel: 'Alunos', turma: 'Chamada', habilidades: 'Habilidades', contas: 'Contas', liberacao: 'Liberação', simulados: 'Simulados', revisao: 'Revisão', questoes: 'Questões', abertas: 'Abertas', importar: 'Importar', exportar: 'Exportar', documentos: 'Documentos', config: 'Configurações', codigos: 'Códigos', arquivos: 'Arquivos' };
  const PAR = { nova: { simulados: 'codigos', revisao: 'codigos', importar: 'arquivos', exportar: 'arquivos', documentos: 'arquivos' }, hoje: { codigos: 'simulados', arquivos: 'importar' } };
  let modo = 'nova', rota = 'painel';
  const $ = (s) => document.querySelector(s), todos = (s, r = document) => [...r.querySelectorAll(s)];
  $('#casca').innerHTML = TELAS.casca;
  document.body.prepend(...$('#casca').children);
  const nome = (r) => (modo === 'nova' && r === 'liberacao' ? 'Liberar' : NOMES[r]);

  function mostrar(r) {
    const limpa = r.split('?')[0];
    rota = TELAS[modo][limpa] ? limpa : PAR[modo][limpa] ?? 'hoje';
    document.body.classList.toggle('nova', modo === 'nova');
    const [area, telas] = Object.entries(AREAS[modo]).find(([, l]) => l.includes(rota));
    todos('.areas a').forEach((a) => a.setAttribute('aria-current', String(a.dataset.area === area)));
    const abas = $('.abas');
    abas.toggleAttribute('data-vazia', telas.length === 1);
    abas.innerHTML = telas.map((t) => `<a href="#/${t}" ${t === rota ? 'aria-current="page"' : ''}>${nome(t)}</a>`).join('');
    $('main').innerHTML = TELAS[modo][rota];
    abas.querySelector('[aria-current]')?.scrollIntoView({ block: 'nearest', inline: 'nearest' });
    scrollTo(0, 0);
    parent.postMessage({ rota, altura: document.documentElement.scrollHeight, janela: innerHeight }, '*');
  }

  function filtrar() {
    const termo = $('#busca-aluno').value.trim().toLowerCase(), f = $('[data-filtro][aria-pressed=true]').dataset.filtro;
    todos('.lista-alunos li, .so-grande tbody tr').forEach((l) => { l.hidden = (f !== 'todos' && l.dataset.n !== f) || (termo && !l.textContent.toLowerCase().includes(termo)); });
  }
  const marcar = (b, sel) => todos(sel, b.parentElement).forEach((x) => x.setAttribute('aria-pressed', String(x === b)));

  document.addEventListener('click', (e) => {
    const ligacao = e.target.closest('a'), botao = e.target.closest('button');
    if (ligacao) { e.preventDefault(); const h = ligacao.getAttribute('href') ?? ''; if (h.startsWith('#/')) mostrar(h.slice(2)); return; }
    if (!botao) { if (e.target.id === 'modal-aluno') e.target.close(); return; }
    if (botao.dataset.ra) { const m = $('#modal-aluno'); m.innerHTML = TELAS.fichas[botao.dataset.ra]; m.showModal(); m.scrollTop = 0; }
    else if (botao.matches('[data-fechar]')) botao.closest('dialog').close();
    else if (botao.dataset.parte) { marcar(botao, '[data-parte]'); const casa = botao.closest('section') ?? $('main'); todos('[data-corpo]', casa).forEach((c) => { c.hidden = c.dataset.corpo !== botao.dataset.parte; }); }
    else if (botao.dataset.filtro && $('#busca-aluno')) { marcar(botao, '[data-filtro]'); filtrar(); }
  });
  document.addEventListener('input', (e) => { if (e.target.id === 'busca-aluno') filtrar(); });
  document.addEventListener('submit', (e) => { e.preventDefault();
    const saiu = e.target.parentElement.querySelector('[data-saiu]'); // exemplo: mostra o código já criado deste tipo
    if (saiu) { const tipo = e.target.closest('[data-corpo]').dataset.corpo; const li = todos('.codigo-feito').find((l) => l.textContent.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g, '').includes(`${tipo} ·`)); saiu.textContent = li.querySelector('code').textContent; saiu.hidden = false; saiu.scrollIntoView({ block: 'center' }); } });
  addEventListener('message', (e) => { if (e.data?.modo) { modo = e.data.modo; mostrar(e.data.rota ?? rota); } });
  mostrar(rota);
}
