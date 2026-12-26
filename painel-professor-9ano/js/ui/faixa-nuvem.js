// Faixa "Recebido hoje, às 19h45" das abas Turma e Painel: situação do recebimento e os botões dele.
import { nuvemExiste } from '../nuvem/config.js';
import { entrou, sair } from '../nuvem/entrada.js';
import { receber, estadoDoRecebimento, AVISO } from '../nuvem/receber.js';
import { lerNuvemTurma } from '../db/turma-repo.js';
import { textoNovidades } from '../planejar/chamada.js';
import { diferencaDias, formatarDiaBr, hoje } from '../util/datas.js';
import { esc } from './comum.js';

// "hoje, às 19h42", "ontem, às 07h05", "em 02/03, às 07h05" (iso no horário daqui)
export function quandoFoi(iso) {
  const dias = diferencaDias(iso.slice(0, 10), hoje());
  return `${dias === 0 ? 'hoje' : dias === 1 ? 'ontem' : `em ${formatarDiaBr(iso.slice(0, 10)).slice(0, 5)}`}, às ${iso.slice(11, 13)}h${iso.slice(14, 16)}`;
}

function textos({ recebido_em: quando, novidades = [] }) {
  const { recebendo, falha } = estadoDoRecebimento();
  const ultimo = quando ? `Você está vendo o que foi recebido ${quandoFoi(quando)}.` : 'Nada foi recebido ainda neste computador.';
  if (recebendo) return { titulo: 'Recebendo…', texto: ultimo, ocupado: true };
  if (falha === 'negado') return { titulo: 'A nuvem recusou a entrada', texto: 'Saia da conta e entre de novo com a conta certa.', calmo: true };
  if (falha) return { titulo: navigator.onLine === false ? 'Sem internet agora' : 'A nuvem não respondeu', texto: `${ultimo} Nada se perde: os envios esperam na nuvem.`, calmo: true };
  return quando ? { titulo: `Recebido ${quandoFoi(quando)}`, texto: textoNovidades(novidades) } : { titulo: 'Tudo pronto para receber', texto: ultimo };
}

function html(nuvem) {
  const t = textos(nuvem);
  const problemas = nuvem.problemas?.length ? `<p>Não entrou no painel: ${nuvem.problemas.map(esc).join(' ')}</p>` : '';
  return `<section class="cartao recebido${t.calmo ? ' recebido--calmo' : ''}" aria-busy="${Boolean(t.ocupado)}"><div role="status"><strong>${t.titulo}</strong><p>${esc(t.texto)}</p>${problemas}</div>
    <button class="botao" type="button" data-nuvem="receber" ${t.ocupado ? 'disabled' : ''}>${t.calmo ? 'Tentar de novo' : 'Receber agora'}</button>
    <button class="botao" type="button" data-nuvem="sair">Sair da conta</button></section>`;
}

// Desenha a faixa em "area" e a mantém em dia. terminou(detalhe) roda quando um recebimento acaba com a tela aberta.
export async function montarFaixa(area, terminou = () => {}) {
  if (!nuvemExiste()) return;
  const desenhar = async () => {
    area.innerHTML = entrou() ? html(await lerNuvemTurma())
      : '<p class="barra-acao"><a class="botao" href="#/turma">Entrar para receber da nuvem</a></p>';
  };
  let naTela = false; // a aba é montada fora da página: só para de ouvir depois de ter aparecido e saído
  const ouvir = async (e) => {
    naTela ||= area.isConnected;
    if (naTela && !area.isConnected) { window.removeEventListener(AVISO, ouvir); return; }
    await desenhar();
    if (e.detail.fim) terminou(e.detail);
  };
  window.addEventListener(AVISO, ouvir);
  area.addEventListener('click', (e) => {
    const acao = e.target.dataset.nuvem;
    if (acao === 'receber') receber();
    if (acao === 'sair') { sair(); window.dispatchEvent(new CustomEvent(AVISO, { detail: { fim: true, saiu: true } })); }
  });
  await desenhar();
  requestAnimationFrame(() => { naTela ||= area.isConnected; });
}
