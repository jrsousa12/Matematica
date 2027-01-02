// Simulado na tela Códigos: monta o código S-XXXX-XXXX, mostra e imprime a prova e junta os resultados.
// Só desenha; as regras estão em js/planejar/simulados.js.

import { db } from '../db/schema.js';
import { opcoesDoBimestre, sementeAleatoria, novoSimulado, provaDoCodigo, resultadosSimulados, gabaritoDaProva, QUANTIDADES } from '../planejar/simulados.js';
import { formatarDataHoraBr, isoLocal } from '../util/datas.js';
import { esc, pilula } from './comum.js';
import { respostaCerta, LETRAS } from '../compartilhado/motor/avaliar.js';
import { htmlFigura } from './imagem-questao.js';
import { ehDesafio } from '../planejar/desafios.js';
import { ehRevisao } from '../planejar/revisoes.js';
import { pct, cor, fizeram, campoNome, campoBimestre, campoQuantidade, botaoGerar, htmlEscolherHabs, ligarHabilidades, pedirHabilidade } from './codigos-comum.js';

// Texto da questão vem do conteúdo do próprio projeto (com frações em HTML), por isso não é escapado.
function htmlQuestao(q) {
  const x = q.questao;
  if (!x) return `<li>${esc(q.questao_id)} (questão não encontrada no conteúdo do painel)</li>`;
  const resposta = ['multipla_escolha', 'lacuna', 'predicao'].includes(x.tipo)
    ? `<ol class="alternativas">${(x.alternativas ?? []).map((a, i) => `<li class="${LETRAS[i] === x.correta ? 'certa' : ''}"><b>${LETRAS[i]})</b> ${a}</li>`).join('')}</ol>`
    : `<p class="suave">Resposta: <strong>${esc(respostaCerta(x))}</strong></p>`;
  return `<li class="questao-prova" data-questao="${esc(x.id)}"><p><span class="suave">${esc(x.id)} · ${esc(q.habilidade)} · ${esc(x.dificuldade ?? '')}</span><br>${x.enunciado}</p>${htmlFigura(x)}${resposta}</li>`;
}

function htmlProva(sim, prova) {
  if (!prova) return '<p role="alert">Não há questões para as habilidades deste código no conteúdo do painel.</p>';
  return `<div class="so-impressao cabecalho-prova"><h1>${esc(sim.nome)}</h1>
    <p>Nome: ________________________________ Turma: ________ Data: ___/___/_____</p></div>
    <h2 class="nao-impressao-titulo">${esc(sim.nome)}</h2><p class="codigo-grande" id="codigo-simulado">${esc(sim.codigo)}</p>
    <p class="suave">${sim.bimestre}º bimestre, ${prova.questoes.length} questões. Escreva o código no quadro: cada aluno digita no app
    (Praticar, "Tenho um código") e todos recebem esta mesma prova, na mesma ordem.</p>
    ${prova.semQuestao ? `<p class="suave">${prova.semQuestao} habilidade(s) ainda sem questões ficaram fora da prova.</p>` : ''}
    <p class="nao-imprimir"><button type="button" class="botao" id="imprimir">Imprimir prova com gabarito</button></p>
    <ol class="lista-prova" id="lista-prova">${prova.questoes.map(htmlQuestao).join('')}</ol>
    <section class="so-impressao gabarito-impresso"><h2>Gabarito</h2><p>${gabaritoDaProva(prova).join(' &nbsp; ')}</p></section>`;
}

function htmlResultado(r, titulos) {
  const alunos = r.alunos.length
    ? `<div class="tabela-rolagem"><table class="tabela" id="resultado-alunos"><thead><tr><th>Aluno</th><th>Feito em</th><th class="num">Acertos</th><th class="num">%</th></tr></thead><tbody>
      ${r.alunos.map((a) => { const p = a.total ? Math.round((100 * a.acertos) / a.total) : null; return `<tr><td>${esc(a.nome)}<br><span class="suave">Código ${esc(a.ra)}</span></td>
        <td>${formatarDataHoraBr(a.data)}</td><td class="num">${a.acertos}/${a.total}</td><td class="num">${pilula(pct(p), cor(p))}</td></tr>`; }).join('')}</tbody></table></div>`
    : '<p class="suave">Nenhum aluno importado fez este simulado ainda.</p>';
  const habs = r.porHabilidade.length
    ? `<div class="tabela-rolagem"><table class="tabela" id="resultado-habilidades"><thead><tr><th>Habilidade</th><th class="num">Acertos</th><th class="num">%</th></tr></thead><tbody>
      ${r.porHabilidade.map((h) => `<tr><td><strong>${esc(h.codigo)}</strong> ${esc(titulos.get(h.codigo) ?? '')}</td><td class="num">${h.acertos}/${h.total}</td>
        <td class="num">${pilula(pct(h.percentual), cor(h.percentual))}</td></tr>`).join('')}</tbody></table></div>` : '';
  return `<h2>Resultados: ${esc(r.nome)} <code>${esc(r.codigo)}</code></h2>
    <p>${r.alunos.length} aluno(s), média ${pct(r.media)}.</p><h3>Por aluno</h3>${alunos}${habs ? `<h3>Por habilidade</h3>${habs}` : ''}`;
}

export const texto = 'Prova com nota: cada aluno faz uma vez, sem correção na hora.';

export const htmlForm = () => `<form id="form-simulado" class="form-simulado">
  <div class="filtros">${campoNome('Simulado bimestral 1')}${campoBimestre()}${campoQuantidade('Questões', QUANTIDADES, 20)}</div>
  ${htmlEscolherHabs('', '<div class="habilidades-grade"></div>')}
  <p>${botaoGerar} <span class="suave" id="aviso-simulado" role="status"></span></p></form>`;

// ctx: { conteudo, base, titulos, mostrar(id, html, classe), mudou() }, montado em tab-codigos.js.
export function ligar(el, { conteudo, base, titulos, mostrar, mudou }) {
  const form = el.querySelector('#form-simulado');
  const aviso = el.querySelector('#aviso-simulado');
  const { escolhidas } = ligarHabilidades(form, 'hab', (b) => opcoesDoBimestre(conteudo, b));

  function verProva(sim) {
    const area = mostrar('prova', htmlProva(sim, provaDoCodigo(conteudo, sim.codigo)), 'area-prova');
    area.querySelector('#imprimir')?.addEventListener('click', () => window.print());
  }
  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!escolhidas().length) { pedirHabilidade(form, aviso, 'Escolha ao menos uma habilidade com questões.'); return; }
    const sim = novoSimulado({
      nome: form.nome.value, bimestre: Number(form.bimestre.value), escolhidas: escolhidas(), quantidade: Number(form.quantidade.value),
      semente: sementeAleatoria(), conteudo, agora: isoLocal()
    });
    await db.simulados.put(sim);
    aviso.textContent = `Código ${sim.codigo} gerado e guardado.`;
    await mudou();
    verProva(sim);
  });
  return {
    listar: (salvos) => resultadosSimulados(base, salvos.filter((s) => !ehDesafio(s) && !ehRevisao(s))).map((r) => ({
      ...r, tipo: 'Simulado', detalhe: fizeram(r.alunos.length) + (r.alunos.length ? `, média ${pct(r.media)}` : ''), acoes: { ...(r.conhecido && { prova: 'Ver prova' }), resultados: 'Resultados' }
    })),
    prova: verProva,
    resultados: (r) => mostrar('resultado', htmlResultado(r, titulos))
  };
}
