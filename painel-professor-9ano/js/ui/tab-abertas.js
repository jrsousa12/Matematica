// Aba Abertas (F10.4): ler o que os alunos escreveram, marcar, comentar e devolver.
// Celular ligado: a correção volta no app do aluno. Sem ligação: fica guardada aqui, para comentar na aula.
import { lerBase } from '../db/teacher-repo.js';
import { alunosLigados, guardarCorrecao } from '../db/abertas-repo.js';
import { carregarAbertas } from '../conteudo/carregar.js';
import { quadroDasAbertas } from '../analytics/abertas.js';
import { MARCAS } from '../compartilhado/motor/abertas.js';
import { nuvemExiste } from '../nuvem/config.js';
import { devolver } from '../nuvem/correcoes.js';
import { AVISO } from '../nuvem/receber.js';
import { quandoFoi } from './faixa-nuvem.js';
import { esc, pilula, SITUACAO_ABERTA } from './comum.js';

const MAX_COMENTARIO = 300;
const PRONTOS = ['Mostre a conta que você fez.', 'Explique por que deu esse valor.', 'Muito bem explicado!'];

const corrigir = (x, r, pronto, ligado) => `<div class="ab-marcas" role="group" aria-label="Correção de ${esc(x.nome)}">${Object.entries(MARCAS).map(([k, n]) =>
  `<button type="button" class="botao" data-marca="${k}" aria-pressed="${r.marca === k}">${n}</button>`).join('')}</div>
  <label>Comentário (opcional)<textarea maxlength="${MAX_COMENTARIO}">${esc(r.comentario)}</textarea></label>
  <div class="ab-prontos" role="group" aria-label="Comentários prontos">${[pronto, ...PRONTOS].filter(Boolean).map((p) => `<button type="button" data-pronto>${esc(p)}</button>`).join('')}</div>
  <div class="ab-fim"><button type="button" class="botao botao--cheio" data-devolver ${r.marca ? '' : 'disabled'}>${ligado ? 'Devolver ao aluno' : 'Guardar a correção'}</button>
    <p class="suave">${r.marca ? '' : 'Escolha uma das três marcas.'}</p></div>`;

const corrigida = (x, ligado) => `<p><strong>Seu comentário:</strong> ${esc(x.correcao.comentario) || 'nenhum'}</p>
  <div class="ab-fim"><button type="button" class="botao" data-mudar>Mudar a correção</button>
    <p class="suave">${!ligado ? 'Este aluno manda arquivo: comente na aula.' : x.correcao.pendente ? 'Guardada. Vai ao aluno quando o painel receber da nuvem.' : 'Devolvida ao aluno.'}</p></div>`;

const cartao = (x, r, pronto, ligado) => `<article class="cartao" data-ra="${esc(x.ra)}"><div class="ab-cab"><h2>${esc(x.nome)}</h2>
    <span class="suave">enviou ${esc(quandoFoi(x.ultimo.enviada_em))}${x.envios > 1 ? ` · ${x.envios}ª resposta` : ''}</span>${pilula(...SITUACAO_ABERTA[x.situacao])}</div>
  <p class="ab-txt">${esc(x.ultimo.texto)}</p>${r ? corrigir(x, r, pronto, ligado) : corrigida(x, ligado)}</article>`;

export async function renderizar(el) {
  const atividades = await carregarAbertas();
  el.innerHTML = `<h1>Atividades abertas</h1><section class="cartao">${atividades.length ? `<div class="filtros"><label>Atividade<select id="sel-aberta"></select></label></div>
    <div id="ab-pergunta"></div>` : '<p>Nenhuma atividade publicada ainda. As que você aprovar aparecem aqui e no app dos alunos.</p>'}</section>
    <p class="so-leitor" role="status" id="ab-recado"></p><div class="ab-lista" id="ab-lista"></div>`;
  if (!atividades.length) return;
  const sel = el.querySelector('#sel-aberta');
  const lista = el.querySelector('#ab-lista');
  const abertos = new Map(); // o que está sendo corrigido: não se perde quando a tela é refeita
  let quadro, ligados, total;

  const chave = (x) => `${sel.value} ${x.ra} ${x.ultimo.enviada_em}`;
  const rascunho = (x) => {
    if (!abertos.has(chave(x)) && x.situacao === 'corrigir') abertos.set(chave(x), { marca: null, comentario: '' });
    return abertos.get(chave(x));
  };
  const atual = () => quadro.find((a) => a.id === sel.value);
  const html = (x) => cartao(x, rascunho(x), atual().pronto, ligados.has(x.ra));

  const ler = async () => {
    const [base, mapa] = await Promise.all([lerBase(), nuvemExiste() ? alunosLigados() : new Map()]);
    [quadro, ligados, total] = [quadroDasAbertas(atividades, base), mapa, base.length];
  };
  const desenhar = () => {
    const escolhida = sel.value || (quadro.find((a) => a.paraCorrigir) ?? quadro[0]).id;
    sel.innerHTML = quadro.map((a) => `<option value="${esc(a.id)}">${esc(a.habilidade)} · ${esc(a.titulo)}${a.paraCorrigir ? ` (${a.paraCorrigir} para corrigir)` : ''}</option>`).join('');
    sel.value = escolhida;
    const a = atual();
    el.querySelector('#ab-pergunta').innerHTML = `<p>${esc(a.enunciado)}</p>
      <details class="ab-gab"><summary>Resposta esperada e o que observar</summary><p>${esc(a.esperada)}</p><ul>${a.criterios.map((c) => `<li>${esc(c)}</li>`).join('')}</ul></details>
      <p class="ab-resumo">${a.alunos.length} de ${total} ${a.alunos.length === 1 ? 'enviou' : 'enviaram'} · ${a.paraCorrigir} para corrigir</p>`;
    lista.innerHTML = a.alunos.map(html).join('') || '<p class="suave">Nenhuma resposta ainda.</p>';
  };
  const cartaoDe = (ra) => [...lista.children].find((c) => c.dataset.ra === ra);
  const refazer = (x, foco) => { cartaoDe(x.ra).outerHTML = html(x); cartaoDe(x.ra).querySelector(foco).focus(); };

  sel.addEventListener('change', desenhar);
  lista.addEventListener('input', (e) => {
    const x = atual().alunos.find((i) => i.ra === e.target.closest('[data-ra]').dataset.ra);
    rascunho(x).comentario = e.target.value;
  });
  lista.addEventListener('click', async (e) => {
    const botao = e.target.closest('button');
    if (!botao) return;
    const x = atual().alunos.find((i) => i.ra === botao.closest('[data-ra]').dataset.ra);
    const r = rascunho(x);
    if (botao.dataset.marca) { r.marca = botao.dataset.marca; refazer(x, `[data-marca=${r.marca}]`); }
    if ('mudar' in botao.dataset) { abertos.set(chave(x), { marca: x.correcao.marca, comentario: x.correcao.comentario }); refazer(x, 'textarea'); }
    if ('pronto' in botao.dataset) {
      const junto = `${r.comentario} ${botao.textContent}`.trim();
      if (!r.comentario.includes(botao.textContent) && junto.length <= MAX_COMENTARIO) r.comentario = junto;
      refazer(x, 'textarea');
    }
    if ('devolver' in botao.dataset) {
      botao.disabled = true;
      await guardarCorrecao({ ra: x.ra, atividade: sel.value, marca: r.marca, comentario: r.comentario.trim(), resposta_em: x.ultimo.enviada_em });
      abertos.delete(chave(x));
      const foi = ligados.has(x.ra) && await devolver();
      await ler(); desenhar();
      el.querySelector('#ab-recado').textContent = foi ? `Correção de ${x.nome} devolvida.` : `Correção de ${x.nome} guardada.`;
      const agora = atual().alunos.find((i) => i.ra === x.ra);
      if (agora && agora.ultimo.enviada_em !== x.ultimo.enviada_em) el.querySelector('#ab-recado').textContent = `Chegou uma resposta nova de ${x.nome}: a correção ficou na anterior.`;
      cartaoDe(x.ra)?.querySelector('[data-mudar], textarea').focus();
    }
  });

  // Chegou resposta nova da nuvem com a aba aberta: entra na lista, sem interromper quem está digitando.
  const ouvir = async (e) => {
    if (!el.isConnected) { window.removeEventListener(AVISO, ouvir); return; }
    if (!e.detail.fim || document.activeElement?.tagName === 'TEXTAREA') return;
    await ler(); desenhar();
  };
  requestAnimationFrame(() => window.addEventListener(AVISO, ouvir)); // a aba é montada fora da página
  await ler(); desenhar();
}
