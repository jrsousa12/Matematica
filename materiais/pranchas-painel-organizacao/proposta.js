// Roda dentro da página: recebe o HTML das telas de hoje e devolve as da proposta, montadas com as mesmas peças.
export function montarProposta(hoje) {
  const de = (rota) => { const d = document.createElement('div'); d.innerHTML = hoje[rota]; return d; };
  const q = (el, s) => el.querySelector(s);
  const secao = (el, titulo) => [...el.querySelectorAll('section, details')].find((s) => s.querySelector('h2, summary')?.textContent.trim().startsWith(titulo));
  // Cartão que abre e fecha: o título vira a linha de tocar, com um resumo do que há dentro.
  const dobrar = (titulo, resumo, corpo, aberto = false) => `<details class="cartao dobra" ${aberto ? 'open' : ''}><summary><span><strong>${titulo}</strong><small>${resumo}</small></span></summary><div>${corpo}</div></details>`;
  const semTitulo = (s) => { const c = s.cloneNode(true); c.querySelector('h2, summary')?.remove(); return c.innerHTML; };
  const partes = (nome, itens, qual = 0) => `<div class="segmentos partes" role="group" aria-label="${nome}">${itens.map(([id, t], i) => `<button type="button" data-parte="${id}" aria-pressed="${i === qual}">${t}</button>`).join('')}</div>`;
  const parte = (id, corpo, aberta) => `<div data-corpo="${id}" ${aberta ? '' : 'hidden'}>${corpo}</div>`;
  // Tabela larga que no celular sairia da tela: cada linha vira um cartão (regra que o painel já tem).
  const emCartoes = (tb) => { const cab = [...tb.querySelectorAll('th')].map((x) => x.textContent); tb.classList.add('tabela--cartoes');
    tb.querySelectorAll('tbody tr').forEach((tr) => [...tr.children].forEach((td, i) => { if (i) td.dataset.rotulo = cab[i]; })); };
  const nova = {};

  // ---- Hoje: igual; só o atalho muda de nome
  const h = de('hoje'); q(h, '.atalhos [href="#/simulados"]').setAttribute('href', '#/codigos'); nova.hoje = h.innerHTML;

  // ---- Alunos: lista curta, filtros em botões; números da turma ao lado
  const p = de('painel'), linhas = [...p.querySelectorAll('tbody tr')].filter((tr) => q(tr, '[data-rotulo="Situação"]'));
  const nivel = { 'Precisa de você': 'risco', Acompanhar: 'atencao', 'Em dia': 'ok' };
  const dados = linhas.map((tr) => { const s = q(tr, '[data-rotulo="Situação"]'), b = q(tr, '[data-ra]');
    return { ra: b.dataset.ra, nome: b.textContent, pilula: q(s, '.pilula').outerHTML, n: nivel[q(s, '.pilula').textContent.trim()], motivos: q(s, '.motivos').textContent.replaceAll('; ', ' · '), acerto: q(tr, '[data-rotulo="Acerto"]').textContent, envio: q(tr, '[data-rotulo="Último envio"]').firstChild.textContent }; });
  const conta = (n) => dados.filter((a) => a.n === n).length;
  const filtro = [['todos', 'Todos', dados.length], ['risco', 'Precisam de você', conta('risco')], ['atencao', 'Acompanhar', conta('atencao')], ['ok', 'Em dia', conta('ok')]];
  q(p, '#filtros [name=busca]').closest('label').remove(); q(p, '#filtros [name=situacao]').closest('label').remove();
  const tabela = q(p, '.tabela-rolagem').cloneNode(true);
  tabela.querySelectorAll('tbody tr').forEach((tr) => { const a = dados.find((x) => x.ra === q(tr, '[data-ra]')?.dataset.ra); if (a) tr.dataset.n = a.n; });
  tabela.querySelectorAll('th').forEach((th) => { if (th.textContent === 'Streak') th.textContent = 'Dias seguidos'; });
  p.querySelectorAll('#cards table').forEach(emCartoes);
  const grade = q(p, '#cards .grade-resumo');
  [...grade.children].forEach((c) => { if (c.textContent.includes('Visual da turma')) c.remove(); });
  const grafico = [...q(p, '#tabela').children].slice(1).map((e) => e.outerHTML).join('');
  nova.painel = `<h1>Alunos</h1>${partes('O que ver', [['lista', 'Lista'], ['numeros', 'Números da turma']])}
    ${parte('lista', `<label class="busca-lista">Buscar<input type="search" id="busca-aluno" placeholder="Nome ou código"></label>
      <div class="fichas-filtro" role="group" aria-label="Situação">${filtro.map(([id, t, n], i) => `<button type="button" class="botao" data-filtro="${id}" aria-pressed="${i === 0}">${t} ${n}</button>`).join('')}</div>
      <details class="mais-filtros"><summary>Período e ordem: desde o início, quem precisa primeiro</summary><div class="filtros">${q(p, '#filtros').innerHTML}</div></details>
      <section class="bloco so-celular"><ul class="linhas lista-alunos">${dados.map((a) => `<li data-n="${a.n}"><button type="button" data-ra="${a.ra}"><span class="linhas__nome">${a.nome}</span>
        <span class="suave">${a.motivos || `Último envio em ${a.envio}`}</span>${a.pilula}<span class="acerto">${a.acerto === '-' ? 'sem respostas' : `acerta ${a.acerto}`}</span></button></li>`).join('')}</ul></section>
      <div class="so-grande">${tabela.outerHTML}</div>`, true)}
    ${parte('numeros', `${q(p, '#cards').innerHTML}${grafico}<div>${q(p, '#participacao').innerHTML}</div>`)}`;

  // ---- Habilidades: a segunda tabela vira lista no celular e ganha nome simples
  const hb = de('habilidades'), rever = secao(hb, 'Questões para rever');
  q(rever, 'h2').textContent = 'Questões que confundem a turma';
  q(rever, 'p').textContent = 'Uma resposta errada foi escolhida tanto quanto a certa, ou mais. Vale ler o enunciado com a turma.';
  emCartoes(q(rever, 'table'));
  nova.habilidades = hb.innerHTML;

  // ---- Contas: cada aluno aparece uma vez só
  const ct = de('contas'), erros = secao(ct, 'Erros que mais'), alunos = secao(ct, 'Alunos');
  emCartoes(q(erros, 'table'));
  alunos.remove(); nova.contas = ct.innerHTML;

  // ---- Chamada: recebe a "senha esquecida", que hoje está nas Configurações
  const ch = de('turma'), cf = de('config'), senha = secao(cf, 'Senha esquecida');
  q(ch, 'h1').insertAdjacentHTML('afterend', dobrar('Aluno esqueceu a senha', 'Gerar o código para quem usa celular compartilhado', semTitulo(senha)));
  nova.turma = ch.innerHTML;

  // ---- Liberar: o que se usa toda semana em cima; as datas do ano, dobradas
  const lb = de('liberacao'), s = (t) => secao(lb, t);
  const abertas = q(s('O que está aberto'), '.tabela-rolagem'), dela = [...abertas.querySelectorAll('tbody tr')];
  abertas.outerHTML = `<details class="escolher-habs"><summary><strong>${dela.length} habilidades abertas</strong> <span class="suave">ver e mudar as datas</span></summary>
    <ul class="linhas datas-abertas">${dela.map((tr) => `<li><span><strong>${tr.children[1].textContent}</strong> ${tr.children[2].textContent}</span>${tr.children[3].innerHTML}</li>`).join('')}</ul></details>`;
  const quadro = s('Código para o quadro'); q(quadro, 'h2').textContent = 'Código para quem está sem internet';
  const atrasados = s('Alunos com a liberação'), nAtras = atrasados.querySelectorAll('li').length;
  nova.liberacao = `<h1>Liberar</h1>${s('O que está aberto').outerHTML}${s('Publicar para').outerHTML}${quadro.outerHTML}
    ${dobrar('Datas das provas', 'Nenhuma data marcada', semTitulo(s('Datas das provas')))}
    ${dobrar('Férias, recessos e feriados', 'Nenhuma pausa cadastrada', semTitulo(s('Férias')))}
    ${dobrar('Alunos com a liberação atrasada', nAtras ? `${nAtras} no último envio` : 'Ninguém', semTitulo(atrasados))}
    ${dobrar('Sem a nuvem: publicar o arquivo', 'Só se a nuvem não estiver ligada', semTitulo(s('Sem a nuvem')))}`;

  // ---- Códigos: simulado, desafio e revisão numa tela só
  const sm = de('simulados'), rv = de('revisao');
  const form = (raiz, id) => { const f = q(raiz, id).cloneNode(true), c = q(f, 'fieldset'); const marcadas = c.querySelectorAll('input:checked').length;
    const resumo = id === '#form-revisao' ? 'Escolha até 6, de qualquer bimestre' : `${marcadas} marcadas: todas do bimestre`;
    q(c, 'legend')?.remove(); const d = document.createElement('details'); d.className = 'escolher-habs'; d.open = id === '#form-revisao';
    d.innerHTML = `<summary><strong>Habilidades</strong> <span class="suave">${resumo}</span></summary>${c.innerHTML}`; c.replaceWith(d);
    f.querySelectorAll('.codigo-grande').forEach((e) => e.remove()); const b = q(f, '[type=submit]'); b.textContent = 'Gerar código'; b.classList.add('botao--principal'); f.querySelectorAll('[role=status]').forEach((e) => { if (e.id !== 'folga-desafio') e.textContent = ''; });
    return f.outerHTML; };
  const TIPOS = [['simulado', 'Simulado', 'Prova com nota: cada aluno faz uma vez, sem correção na hora.', form(sm, '#form-simulado')],
    ['desafio', 'Desafio', 'Atividade extra: até 3 tentativas. Com 80% ou mais, o aluno libera o astronauta com o tatu-bola.', form(sm, '#form-desafio')],
    ['revisao', 'Revisão', 'Para a aula: correção na hora, sem nota. Dá para projetar as mesmas questões.', form(rv, '#form-revisao')]];
  const pega = (raiz, sel, tipo) => [...raiz.querySelectorAll(`${sel} tbody tr`)].map((tr) => { const b = [...tr.querySelectorAll('button')].map((x) => x.outerHTML).join(' ');
    return `<li class="codigo-feito"><span><strong>${tr.children[0].textContent.trim()}</strong><small>${tipo} · ${tr.children[2].textContent.trim()}</small></span><code>${q(tr, 'code').textContent}</code><span class="barra-acao">${b}</span></li>`; }).join('');
  nova.codigos = `<h1>Códigos</h1><section class="cartao"><h2>Criar um código</h2>${partes('Tipo de código', TIPOS.map(([id, t]) => [id, t]))}
      ${TIPOS.map(([id, , texto, f], i) => parte(id, `<p class="suave">${texto}</p>${f}<p class="codigo-grande" data-saiu hidden></p>`, i === 0)).join('')}</section>
    <section class="cartao"><h2>Códigos criados</h2><p class="suave">O aluno digita em Praticar, "Tenho um código".</p><ul class="codigos-feitos">${pega(rv, '#lista', 'Revisão')}${pega(sm, '#lista-desafios', 'Desafio')}${pega(sm, '#lista', 'Simulado')}</ul></section>`;

  nova.questoes = hoje.questoes; nova.abertas = hoje.abertas;

  // ---- Arquivos: importar, relatórios e documentos
  const im = de('importar'), ex = de('exportar'), dc = de('documentos'); [im, ex, dc].forEach((d) => q(d, 'h1').remove());
  nova.arquivos = `<h1>Arquivos</h1>${partes('O que fazer', [['receber', 'Receber'], ['relatorios', 'Relatórios'], ['imprimir', 'Imprimir']])}
    ${parte('receber', im.innerHTML, true)}${parte('relatorios', ex.innerHTML)}${parte('imprimir', dc.innerHTML)}`;

  // ---- Configurações: uma linha por assunto
  const c = (t) => secao(cf, t), v = (n) => q(cf, `[name=${n}]`).getAttribute('value');
  const apagar = c('Apagar a turma');
  nova.config = `<h1>Configurações</h1>${dobrar('Turma e metas', `${v('turma_nome')} · ${v('turma_codigo')}`, semTitulo(c('Turma e metas')))}
    ${dobrar('Cópia de segurança', q(cf, '#ultima-copia').textContent, semTitulo(c('Cópia de segurança')))}
    ${dobrar('Aparência', 'Tema: como o aparelho', semTitulo(c('Aparência')))}
    ${dobrar('PIN do painel', 'Pedir um número ao abrir', semTitulo(c('PIN')))}
    ${dobrar('Limpar este computador', 'Tira os alunos só daqui', semTitulo(c('Limpar')))}
    ${apagar ? dobrar('Apagar a turma', 'Fim do ano: apaga aqui e na nuvem', semTitulo(apagar)) : ''}`;
  return nova;
}
