// Resultado de uma tentativa do desafio do bimestre (P6d, prévia aprovada em materiais/pranchas-p6/, telas 4 a 6):
// venceu (par comemorando, som e confete), faltou pouco (régua até os 80% e a próxima tentativa) ou fim das tentativas.
// "Ver o que errei" abre a revisão das erradas, a mesma do simulado (decisão 1 A).

import { carregarPose, htmlMascote } from './mascote.js';
import { blocoSimulado } from './resultado-simulado.js';
import { revelarRecompensas } from './resultado-ceu.js';
import { htmlTentativas, dataCurta } from './desafio.js';
import { esc } from './comum.js';

const pct = (x) => `${Math.round(x * 100)}%`;

function textos(r, d) {
  if (d.venceu) {
    return { pose: 'par', titulo: 'Desafio vencido!',
      fala: `Agora somos dois! Eu fico com você ${d.fim ? `até a prova, dia ${dataCurta(d.fim)}` : 'até o fim do bimestre'}.` };
  }
  if (d.restantes > 0 && d.prazo) {
    const faltam = Math.ceil(r.total * 0.8) - r.acertos;
    return { pose: 'consolando', titulo: 'Ainda não foi desta vez!', regua: true,
      fala: `${faltam === 1 ? 'Só mais 1 acerto e o tatu-bola viria com você.' : `Faltaram ${faltam} acertos para chegar aos 80%.`} Revise os erros e tente de novo!` };
  }
  return { pose: 'pensando', titulo: d.restantes > 0 ? 'Fim do prazo' : 'Fim das tentativas',
    fala: `Você treinou ${d.treinadas} questões! Isso ajuda muito na prova. O professor vê a sua melhor nota.` };
}

const regua = (r) => `<div class="desafio-regua" role="img" aria-label="Você: ${pct(r.acertos / r.total)}. Meta: 80%.">
  <div class="desafio-regua__trilho"><i style="width:${pct(r.acertos / r.total)}"></i><u></u></div>
  <small><span>você: ${pct(r.acertos / r.total)}</span><span>meta: 80%</span></small></div>`;

// r = último resultado (com r.desafio de fecharTentativa); titulos/bimestres como no simulado.
export async function renderDesafio(container, r, titulos, bimestres) {
  const d = r.desafio;
  const t = textos(r, d);
  const desenho = htmlMascote(await carregarPose(t.pose), d.venceu ? 'mascote--respira desafio-pula' : 'mascote--respira');
  const erradas = r.simulado?.erradas?.length ?? 0;
  const proxima = !d.venceu && d.restantes > 0 && d.prazo;
  container.innerHTML = `<div class="pilha tela-ceu centro desafio-tela" data-resultado="${d.venceu ? 'venceu' : proxima ? 'faltou' : 'fim'}">
    <div class="desafio-par${d.venceu ? ' recompensa' : ''}"${d.venceu ? ' data-som="vitoria" data-festa' : ''}>${desenho}</div>
    <span class="rotulo">Desafio · tentativa ${d.tentativa} de 3</span>
    <h1>${t.titulo}</h1>
    <p class="desafio-nota"><strong>${r.acertos}</strong> de ${r.total}</p>
    ${t.regua ? regua(r) : ''}
    ${!d.venceu && !proxima ? `<p class="suave">Sua melhor nota: <strong>${pct(d.melhor)}</strong></p>` : ''}
    <p class="fala-card__balao desafio-balao" role="status">${esc(t.fala)}</p>
    ${d.venceu ? '' : htmlTentativas(d.tentativas, null, proxima ? `${d.restantes === 1 ? 'resta 1 tentativa' : `restam ${d.restantes} tentativas`}` : '')}
    ${erradas ? '<button class="botao" id="ver-erros" aria-expanded="false" aria-controls="erros-desafio">Ver o que errei</button>' : ''}
    ${proxima ? `<a class="botao${erradas ? ' botao--fantasma' : ''}" href="#/desafio/${esc(d.codigo)}">Fazer a tentativa ${d.tentativa + 1}</a>` : ''}
    <a class="botao botao--secundario botao--voltar" href="${d.venceu ? '#/home' : '#/praticar/simulado'}">${d.venceu ? 'Voltar para a Início' : 'Voltar'}</a>
    <div id="erros-desafio" class="pilha desafio-erros" hidden>${erradas ? await blocoSimulado(r, titulos, bimestres) : ''}</div>
  </div>`;
  // O desafio é silencioso como uma prova, mas a vitória toca e vibra (como o baú): por isso o tipo próprio aqui.
  revelarRecompensas(container, 'desafio_vencido');
  container.querySelector('#ver-erros')?.addEventListener('click', (e) => {
    const area = container.querySelector('#erros-desafio');
    area.hidden = !area.hidden;
    e.currentTarget.setAttribute('aria-expanded', String(!area.hidden));
    if (!area.hidden) area.scrollIntoView({ behavior: 'smooth', block: 'start' });
  });
}
