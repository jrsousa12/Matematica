// Aba Habilidades (Fase 5, partes 5e e 5f): turma x habilidade (reforço, prática, dominada), alunos de cada
// habilidade e as questões com distrator forte ou alternativa que nunca sai. Só desenha; regras em js/analytics/.

import { lerBase } from '../db/teacher-repo.js';
import { lerConfig } from '../db/schema.js';
import { carregarConteudo } from '../conteudo/carregar.js';
import { resumoPorHabilidade, SITUACOES } from '../analytics/habilidades.js';
import { questoesComAviso, MIN_RESPOSTAS } from '../analytics/distratores.js';
import { abertasNaOrdem, LIBERACAO_PADRAO } from '../planejar/calendario.js';
import { hoje } from '../util/datas.js';
import { esc, pilula } from './comum.js';
import { parametros } from '../util/endereco.js';
import { gerarLinkTarefa } from '../util/tarefas-link.js';

const pct = (v) => (v === null ? '-' : `${v}%`);

function htmlTabela(linhas) {
  if (!linhas.length) return '<p class="suave">Nenhuma habilidade aberta nem respondida ainda.</p>';
  return `<div class="tabela-rolagem"><table class="tabela tabela--cartoes" id="tabela-habilidades"><thead><tr><th>Habilidade</th><th class="num">Bim.</th>
    <th class="num">Reforço</th><th class="num">Prática</th><th class="num">Dominada</th><th class="num">Sem dados</th><th class="num">Acerto</th></tr></thead>
    <tbody>${linhas.map((h) => `<tr><td><button type="button" class="link-aluno" data-habilidade="${esc(h.codigo)}">${esc(h.codigo)}</button>
      ${esc(h.titulo)}${h.aberta === false ? ` ${pilula('não aberta', 'cinza')}` : ''}</td><td class="num" data-rotulo="Bimestre">${h.bimestre ?? '-'}</td>
      <td class="num" data-rotulo="Reforço">${pilula(h.reforco, h.reforco ? 'vermelho' : 'cinza')}</td><td class="num" data-rotulo="Prática">${pilula(h.pratica, h.pratica ? 'amarelo' : 'cinza')}</td>
      <td class="num" data-rotulo="Dominada">${pilula(h.dominada, h.dominada ? 'verde' : 'cinza')}</td><td class="num" data-rotulo="Sem dados">${h.semDados}</td>
      <td class="num" data-rotulo="Acerto">${pct(h.acerto)}<br><span class="suave">${h.respostas} resp.</span></td></tr>`).join('')}</tbody></table></div>`;
}

const htmlBimestres = (linhas) => {
  const quais = [...new Set(linhas.map((h) => h.bimestre).filter(Boolean))];
  if (quais.length < 2) return '';
  return `<div class="segmentos" role="group" aria-label="Bimestre"><button type="button" data-bim="" aria-pressed="true">Todos</button>${quais
    .map((b) => `<button type="button" data-bim="${b}" aria-pressed="false">${b}º bimestre</button>`).join('')}</div>`;
};

function htmlAlunos(h) {
  return `<div style="display:flex;justify-content:space-between;align-items:center;gap:0.75rem;flex-wrap:wrap;"><h2>${esc(h.codigo)} ${esc(h.titulo)}</h2>
    <button type="button" class="botao" data-mandar-tarefa="${esc(h.codigo)}">Mandar tarefa sobre isso</button></div>
    <p id="link-tarefa-aviso" class="suave"></p><div class="tabela-rolagem"><table class="tabela" id="alunos-habilidade"><thead><tr><th>Aluno</th><th>Situação</th>
    <th class="num">Últimas 10</th><th class="num">Respondidas</th></tr></thead><tbody>${h.porAluno.map((a) => `<tr><td>${esc(a.nome)}<br><span class="suave">Código ${esc(a.ra)}</span></td>
      <td>${a.situacao ? pilula(...SITUACOES[a.situacao]) : pilula('Sem dados', 'cinza')}</td><td class="num">${pct(a.percentual)}</td><td class="num">${a.total}</td></tr>`).join('')}
    </tbody></table></div>`;
}

function htmlDistratores(lista) {
  if (!lista.length) return `<p class="suave">Nenhuma questão com aviso (só entram questões com ${MIN_RESPOSTAS} respostas ou mais com a letra gravada).</p>`;
  return `<div class="tabela-rolagem"><table class="tabela tabela--cartoes" id="tabela-distratores"><thead><tr><th>Questão</th><th class="num">Respostas</th><th>Certa</th>
    <th>Errada mais escolhida</th><th>Nunca escolhida</th></tr></thead><tbody>${lista.map((l) => `<tr>
      <td><strong>${esc(l.id)}</strong> · ${esc(l.habilidade)}<div class="enunciado-curto">${l.enunciado}</div></td><td class="num" data-rotulo="Respostas">${l.n}</td>
      <td data-rotulo="Certa">${esc(l.certa)} (${l.pctCerta}%)</td>
      <td data-rotulo="Errada mais escolhida">${l.maisEscolhido ? `${pilula(`${l.maisEscolhido.resposta} (${l.pctErrada}%)`, l.forte ? 'vermelho' : 'amarelo')}${l.forte ? '<br><span class="suave">tanto quanto a certa ou mais</span>' : ''}` : '-'}</td>
      <td data-rotulo="Nunca escolhida">${l.nunca.length ? esc(l.nunca.join(', ')) : '-'}</td></tr>`).join('')}</tbody></table></div>`;
}

export async function renderizar(el) {
  const [base, config, conteudo] = await Promise.all([lerBase(), lerConfig(), carregarConteudo()]);
  const estado = { ...LIBERACAO_PADRAO, ...(config.liberacao ?? {}) };
  const abertas = estado.ate ? new Set(abertasNaOrdem(conteudo.habilidades, estado, hoje()).map((h) => h.codigo)) : null;
  const linhas = resumoPorHabilidade(base, conteudo.habilidades, abertas);
  const distratores = questoesComAviso(base, conteudo.questoes);
  el.innerHTML = `<h1>Habilidades</h1>
    <section class="cartao"><h2>Turma por habilidade</h2>
      <p class="suave">Situação de cada aluno pelas últimas 10 questões da habilidade: abaixo de 50% reforço, de 50% a 79% prática,
      80% ou mais com 20 respondidas dominada. Clique no código para ver os alunos.</p>${htmlBimestres(linhas)}<div id="quadro">${htmlTabela(linhas)}</div></section>
    <section class="cartao" id="detalhe-habilidade" hidden></section>
    <section class="cartao"><h2>Questões que confundem a turma</h2>
      <p class="suave">Uma resposta errada foi escolhida tanto quanto a certa, ou mais. Vale ler o enunciado com a turma.</p>
      <div class="filtros"><label>Mostrar<select id="filtro-distratores">
        <option value="forte">Só as que confundem (${distratores.filter((d) => d.forte).length})</option>
        <option value="todas">Todas com aviso (${distratores.length})</option></select></label></div>
      <div id="lista-distratores"></div></section>`;
  const filtro = el.querySelector('#filtro-distratores');
  const desenharDistratores = () => {
    const lista = filtro.value === 'forte' ? distratores.filter((d) => d.forte) : distratores;
    el.querySelector('#lista-distratores').innerHTML = htmlDistratores(lista);
  };
  filtro.addEventListener('change', desenharDistratores);
  desenharDistratores();
  el.querySelector('.segmentos')?.addEventListener('click', (e) => {
    const b = e.target.closest('[data-bim]');
    if (!b) return;
    el.querySelectorAll('[data-bim]').forEach((x) => x.setAttribute('aria-pressed', String(x === b)));
    el.querySelector('#quadro').innerHTML = htmlTabela(linhas.filter((h) => !b.dataset.bim || h.bimestre === Number(b.dataset.bim)));
  });
  el.querySelector('#quadro').addEventListener('click', (e) => {
    const b = e.target.closest('[data-habilidade]');
    if (!b) return;
    const area = el.querySelector('#detalhe-habilidade');
    area.hidden = false;
    const hab = linhas.find((h) => h.codigo === b.dataset.habilidade);
    area.innerHTML = htmlAlunos(hab);
    area.querySelector('[data-mandar-tarefa]')?.addEventListener('click', async () => {
      const link = gerarLinkTarefa({ titulo: `Reforço em ${hab.codigo}`, habilidades: [hab.codigo], meta: 5, recado: `Pratique ${hab.titulo}` });
      try { await navigator.clipboard.writeText(link); area.querySelector('#link-tarefa-aviso').textContent = 'Link da tarefa copiado! Cole no WhatsApp da turma.'; }
      catch { area.querySelector('#link-tarefa-aviso').textContent = `Link da tarefa: ${link}`; }
    });
    area.scrollIntoView({ block: 'start' });
  });
  const pedida = parametros().get('hab'); // da busca: abre os alunos da habilidade
  if (pedida) setTimeout(() => el.querySelector(`[data-habilidade="${CSS.escape(pedida)}"]`)?.click());
}
