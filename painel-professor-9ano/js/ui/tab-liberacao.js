// Tela Liberar (Fase 5, parte 5c): o professor abre as habilidades na ordem do ano, com a data de cada uma,
// e o painel gera o calendario.json (para publicar com o app) e o código curto L-XXXX (para o quadro).
// Só desenha; as regras estão em js/planejar/calendario.js.

import { db, lerConfig } from '../db/schema.js';
import { lerBase } from '../db/teacher-repo.js';
import { carregarConteudo } from '../conteudo/carregar.js';
import {
  LIBERACAO_PADRAO, PROVAS, abertasNaOrdem, montarCalendario, textoCalendario, codigoDoEstado, avisosDatas, mesmaData, alunosAtrasados, provasDoEstado, pausasDoEstado
} from '../planejar/calendario.js';
import { ordenarHabilidades } from '../compartilhado/motor/liberacao.js';
import { htmlSecaoPausas, ligarPausas } from './pausas.js';
import { htmlPublicar, ligarPublicar } from './publicar-liberacao.js';
import { htmlDobra, resumir } from './dobra.js';
import { hoje } from '../util/datas.js';
import { esc, baixar } from './comum.js';

function opcoes(ordem, ate) {
  const grupos = [1, 2, 3, 4].map((b) => {
    const itens = ordem.map((h, i) => ({ h, n: i + 1 })).filter(({ h }) => h.bimestre === b);
    return `<optgroup label="${b}º bimestre">${itens.map(({ h, n }) =>
      `<option value="${n}" ${n === ate ? 'selected' : ''}>${esc(h.codigo)} - ${esc(h.titulo)}</option>`).join('')}</optgroup>`;
  });
  return `<option value="0" ${ate === 0 ? 'selected' : ''}>Nada aberto ainda</option>${grupos.join('')}`;
}

// As datas de cada habilidade ficam dobradas: são até 59 no ano, e quase sempre basta a data igual para todas.
const htmlAbertas = (abertas) => abertas.map((h) => `<li><span><strong>${esc(h.codigo)}</strong> ${esc(h.titulo)}</span>
  <input type="date" data-codigo="${esc(h.codigo)}" value="${h.desde}" aria-label="Data em que ${esc(h.codigo)} abre"></li>`).join('');

function htmlAtrasados(lista) {
  if (!lista.length) return '<p class="suave">Nenhum aluno com a liberação atrasada no último arquivo importado.</p>';
  return `<ul class="motivos-lista" id="atrasados">${lista.map((a) =>
    `<li>${esc(a.nome)} (código ${esc(a.ra)}): ${a.noCelular} aberta(s) no celular, faltam ${a.faltam}</li>`).join('')}</ul>`;
}

export async function renderizar(el) {
  const [config, conteudo, base] = await Promise.all([lerConfig(), carregarConteudo(), lerBase()]);
  const ordem = ordenarHabilidades(conteudo.habilidades);
  let estado = { ...LIBERACAO_PADRAO, ...(config.liberacao ?? {}) };
  const dia = hoje();

  el.innerHTML = `<h1>Liberar</h1>
    <section class="cartao"><h2>O que está aberto para a turma</h2>
      <p class="suave">A liberação segue a ordem do ano: escolha até qual habilidade está aberta e a data em que cada uma abre.</p>
      <div class="filtros"><label>Aberto até<select id="ate">${opcoes(ordem, estado.ate)}</select></label>
        <label>Mesma data para todas<input type="date" id="data-todas" value="${dia}"></label>
        <button type="button" class="botao" id="aplicar-data">Aplicar a todas</button></div>
      <details class="escolher-habs" id="dobra-abertas"><summary><strong id="quantas-abertas"></strong> <span class="suave">ver e mudar as datas</span></summary>
        <ul class="linhas datas-abertas" id="abertas"></ul></details><p class="suave" id="nada-aberto">Nenhuma habilidade aberta.</p>
      <p class="suave" id="avisos-datas" role="status"></p></section>
    <section class="cartao" id="publicar">${htmlPublicar(config.liberacao_publicada)}</section>
    <section class="cartao"><h2>Código para quem está sem internet</h2>
      <p class="codigo-grande" id="codigo-liberacao"></p>
      <p class="suave">O aluno digita este código no app (Mapa do ano) e abre na hora as habilidades marcadas, sem esperar as datas e sem internet.</p></section>
    ${htmlDobra('dobra-provas', 'Datas das provas', '', `
      <p class="suave">O aluno vê "Faltam N dias para a prova" na tela inicial (até 21 dias antes) e, na véspera, o plano da véspera. Deixe em branco a prova sem data.</p>
      <div class="filtros" id="provas">${PROVAS.map((p) => `<label>${esc(p.nome.replace(/^(a|o) /, '').replace(/^./, (c) => c.toUpperCase()))}
        <input type="date" data-prova="${p.id}" value="${esc(estado.provas?.[p.id] ?? '')}"></label>`).join('')}</div>`)}
    ${htmlDobra('dobra-pausas', 'Férias, recessos e feriados', '', htmlSecaoPausas())}
    ${htmlDobra('dobra-atrasados', 'Alunos com a liberação atrasada', '', '<div id="lista-atrasados"></div>')}
    ${htmlDobra('dobra-sem-nuvem', 'Sem a nuvem: publicar o arquivo', 'Só se a nuvem não estiver ligada', `
      <p><button type="button" class="botao" id="baixar-calendario">Baixar calendario.json</button></p>
      <ol class="passos"><li>Baixe o arquivo pelo botão acima.</li>
        <li>No GitHub, abra a pasta <code>app-matematica-9ano/js/data/</code> da branch <code>main</code>.</li>
        <li>Clique em "Add file" e depois em "Upload files", arraste o <code>calendario.json</code> e confirme em "Commit changes".</li>
        <li>Espere cerca de 1 minuto. Os celulares baixam o calendário novo quando abrirem o app com internet.</li></ol>
      <p class="suave">Ou peça numa sessão do Claude: "publique este calendario.json".</p>`)}`;

  const $ = (id) => el.querySelector(`#${id}`);
  async function salvar() {
    await db.config.put({ key: 'liberacao', value: estado });
  }
  const plural = (n, um, varios) => `${n} ${n === 1 ? um : varios}`;
  function desenhar() {
    const abertas = abertasNaOrdem(conteudo.habilidades, estado, dia);
    $('abertas').innerHTML = htmlAbertas(abertas);
    $('quantas-abertas').textContent = plural(abertas.length, 'habilidade aberta', 'habilidades abertas');
    $('dobra-abertas').hidden = !abertas.length;
    $('nada-aberto').hidden = abertas.length > 0;
    $('avisos-datas').textContent = avisosDatas(abertas).join(' ');
    $('codigo-liberacao').textContent = codigoDoEstado(estado);
    const atrasados = alunosAtrasados(base, conteudo.habilidades, montarCalendario(conteudo.habilidades, estado, dia), dia);
    $('lista-atrasados').innerHTML = htmlAtrasados(atrasados);
    const provas = provasDoEstado(estado).length, pausas = pausasDoEstado(estado).length;
    resumir(el, 'dobra-provas', provas ? plural(provas, 'data marcada', 'datas marcadas') : 'Nenhuma data marcada');
    resumir(el, 'dobra-pausas', pausas ? plural(pausas, 'pausa cadastrada', 'pausas cadastradas') : 'Nenhuma pausa cadastrada');
    resumir(el, 'dobra-atrasados', atrasados.length ? `${atrasados.length} no último envio` : 'Ninguém');
  }
  $('ate').addEventListener('change', async (e) => {
    estado = { ...estado, ate: Number(e.target.value) };
    await salvar();
    desenhar();
  });
  $('abertas').addEventListener('change', async (e) => {
    const campo = e.target.closest('[data-codigo]');
    if (!campo || !campo.value) return;
    estado = { ...estado, datas: { ...estado.datas, [campo.dataset.codigo]: campo.value } };
    await salvar();
    desenhar();
  });
  $('provas').addEventListener('change', async (e) => {
    const campo = e.target.closest('[data-prova]');
    if (!campo) return;
    estado = { ...estado, provas: { ...estado.provas, [campo.dataset.prova]: campo.value } };
    await salvar();
    desenhar();
  });
  $('aplicar-data').addEventListener('click', async () => {
    if (!$('data-todas').value) return;
    estado = mesmaData(conteudo.habilidades, estado, $('data-todas').value);
    await salvar();
    desenhar();
  });
  $('baixar-calendario').addEventListener('click', () => {
    baixar(textoCalendario(montarCalendario(conteudo.habilidades, estado, dia)), 'calendario.json');
  });
  ligarPublicar(el, () => montarCalendario(conteudo.habilidades, estado, dia), config);
  ligarPausas(el, () => estado.pausas ?? [], async (pausas) => {
    estado = { ...estado, pausas };
    await salvar();
    desenhar();
  });
  desenhar();
}
