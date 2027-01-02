// Desafio do bimestre na tela Códigos (P6c): monta o código D-XXXX-XXXX e mostra tentativas e notas.
// Só desenha; as regras estão em js/planejar/desafios.js.

import { db } from '../db/schema.js';
import { opcoesDoBimestre, sementeAleatoria, QUANTIDADES } from '../planejar/simulados.js';
import { novoDesafioSalvo, folgaDasTentativas, resultadosDesafios, TENTATIVAS } from '../planejar/desafios.js';
import { provasDoEstado } from '../planejar/calendario.js';
import { validoAte } from '../compartilhado/motor/desafio.js';
import { formatarDiaBr, isoLocal } from '../util/datas.js';
import { esc, pilula } from './comum.js';
import { pct, fizeram, campoNome, campoBimestre, campoQuantidade, botaoGerar, htmlEscolherHabs, ligarHabilidades, pedirHabilidade } from './codigos-comum.js';

const SITUACAO = {
  liberou: ['Liberou o par', 'verde'], esgotou: ['Esgotou as 3 tentativas', 'amarelo'],
  tentando: ['Pode tentar de novo', 'amarelo'], nao_fez: ['Não fez', 'cinza']
};

function htmlResultado(r) {
  const linhas = r.alunos.map((a) => {
    const [rotulo, cor] = SITUACAO[a.situacao];
    const nota = a.melhor ? `${a.melhor.acertos}/${a.melhor.total} (${a.percentual}%)` : '-';
    return `<tr><td>${esc(a.nome)}<br><span class="suave">Código ${esc(a.ra)}</span></td><td class="num">${a.tentativas.length} de ${TENTATIVAS}</td>
      <td class="num">${nota}</td><td>${pilula(rotulo, cor)}</td></tr>`;
  }).join('');
  return `<h2>Resultados: ${esc(r.nome)} <code>${esc(r.codigo)}</code></h2>
    <p>${r.alunos.length} aluno(s) importado(s), ${r.fizeram} fizeram, <strong>${r.liberaram} liberaram o par</strong>, ${r.tentando} ainda tentando.
    Nota da turma (média das melhores notas de quem fez): ${pct(r.media)}.</p>
    ${r.alunos.length ? `<div class="tabela-rolagem"><table class="tabela" id="resultado-desafio"><thead><tr><th>Aluno</th><th class="num">Tentativas</th><th class="num">Melhor nota</th><th>Situação</th></tr></thead><tbody>${linhas}</tbody></table></div>`
      : '<p class="suave">Nenhum aluno importado ainda.</p>'}`;
}

export const texto = `Atividade extra: até ${TENTATIVAS} tentativas. Com 80% ou mais, o aluno libera o astronauta com o tatu-bola.`;

export const htmlForm = () => `<form id="form-desafio" class="form-simulado">
  <div class="filtros">${campoNome('Desafio do 1º bimestre')}${campoBimestre()}${campoQuantidade('Questões por tentativa', QUANTIDADES, 10)}</div>
  ${htmlEscolherHabs('', '<div class="habilidades-grade"></div>')}
  <p class="suave" id="folga-desafio" role="status"></p>
  <p>${botaoGerar} <span class="suave" id="aviso-desafio" role="status"></span></p></form>
  <p class="codigo-grande" id="codigo-desafio"></p>`;

export function ligar(el, { conteudo, base, config, mostrar, mudou }) {
  const form = el.querySelector('#form-desafio');
  const aviso = el.querySelector('#aviso-desafio');
  const calendario = { provas: provasDoEstado(config.liberacao ?? {}) };
  const habs = ligarHabilidades(form, 'hab-desafio', (b) => opcoesDoBimestre(conteudo, b), () => {
    const marcadas = [...form.querySelectorAll('input[name=hab-desafio]:checked')].map((c) => c.value);
    const f = folgaDasTentativas(opcoesDoBimestre(conteudo, Number(form.bimestre.value)), marcadas, Number(form.quantidade.value));
    el.querySelector('#folga-desafio').textContent = f.faltam
      ? `Atenção: as habilidades escolhidas têm ${f.disponiveis} questões e as ${TENTATIVAS} tentativas pedem ${f.precisa}. Algumas questões vão repetir (o app repete o mínimo).`
      : `As habilidades escolhidas têm ${f.disponiveis} questões: dá para as ${TENTATIVAS} tentativas sem repetir.`;
  });
  const validade = (r) => { const fim = validoAte(calendario, r.bimestre); return fim ? `vale até ${formatarDiaBr(fim)}` : 'sem data de prova'; };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    if (!habs.escolhidas().length) { pedirHabilidade(form, aviso, 'Escolha ao menos uma habilidade com questões.'); return; }
    const sim = novoDesafioSalvo({
      nome: form.nome.value, bimestre: Number(form.bimestre.value), escolhidas: habs.escolhidas(), quantidade: Number(form.quantidade.value),
      semente: sementeAleatoria(), conteudo, agora: isoLocal()
    });
    await db.simulados.put(sim);
    el.querySelector('#codigo-desafio').textContent = sim.codigo;
    aviso.textContent = `Código ${sim.codigo} gerado e guardado.`;
    await mudou();
  });
  return {
    listar: (salvos) => resultadosDesafios(base, salvos).map((r) => ({
      ...r, tipo: 'Desafio', detalhe: `${validade(r)} · ${fizeram(r.fizeram)}${r.fizeram ? `, ${r.liberaram} ${r.liberaram === 1 ? 'liberou' : 'liberaram'} o par` : ''}`, acoes: { resultados: 'Resultados' }
    })),
    resultados: (r) => mostrar('resultado-desafios', htmlResultado(r))
  };
}
