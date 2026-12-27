// Cartões do Perfil sobre o envio ao professor: convite para ligar, envio por arquivo (de sempre) e, com o celular
// ligado, a situação do envio automático (Firebase N2). Sem projeto configurado, só aparece o envio por arquivo.
import { ICONES } from './icones.js';
import { formatarDiaBr, hoje } from '../util/datas.js';
import { nomesDoVinculo, quandoFoi, textoDoQueChegou } from '../motor/nuvem.js';
import { AVISO, enviarDepois, situacaoDoEnvio } from '../nuvem/envio.js';
import { esc } from './comum.js';

const botoes = (classe) => `<div class="linha"><button class="botao ${classe}" id="exportar">Exportar progresso</button>
  <button class="botao botao--secundario" id="copiar-link-rel">Enviar link (WhatsApp)</button></div>`;

const porArquivo = ({ ultima_exportacao: ultima, total_exportacoes: total }, classe = '') => `<section class="card pilha-sm">
    <h2>Enviar progresso ao professor</h2>
    <p class="pequeno suave">${ultima ? `Última exportação: ${formatarDiaBr(ultima)} (${total} no total).` : 'Você ainda não exportou nenhuma vez.'}</p>
    ${botoes(classe)}</section>`;

const CONVITE = `<section class="card pilha-sm" id="cartao-ligar"><h2>Ligar ao professor</h2>
    <p class="pequeno suave">O professor passou um código para você? Digite uma vez, e o seu progresso passa a ir sozinho.</p>
    <a class="botao" href="#/ligar">Digitar o código</a></section>`;

function textoDoEnvio({ estado, dias, turma, aluno, recebido, chegou, ultimo_envio: ultimo }) {
  if (estado === 'desligado') {
    return { icone: 'cadeado', titulo: 'Este celular não está mais ligado',
      texto: 'Seu progresso continua guardado aqui. Peça um código novo ao professor.', botao: '<a class="botao" href="#/ligar">Digitar código novo</a>' };
  }
  if (recebido === false) {
    return { icone: 'escudo', titulo: 'Falta trazer o seu progresso', texto: 'O celular já está ligado, e o código não é mais necessário. Precisa de internet só para isso.',
      botao: '<a class="botao" href="#/ligar">Continuar agora</a>' };
  }
  if (dias || !ultimo) {
    return { icone: 'escudo', titulo: dias === 1 ? '1 dia guardado neste celular' : `${dias} dias guardados neste celular`,
      texto: `${dias === 1 ? 'Vai sozinho' : 'Vão sozinhos'} quando a internet deixar. Pode continuar estudando.`,
      botao: '<button class="botao botao--secundario botao--compacto" type="button" id="enviar-agora">Tentar agora</button>' };
  }
  const nomes = nomesDoVinculo({ turma, aluno });
  return { icone: 'certo', titulo: `Enviado ${quandoFoi(ultimo, hoje())}`,
    texto: `Turma ${esc(nomes.turma)}, ${esc(nomes.aluno)}. ${chegou ? `Chegou do outro celular ${quandoFoi(chegou.em, hoje())}: ${textoDoQueChegou(chegou)}.` : 'Vai sozinho quando você termina uma missão.'}`, botao: '' };
}

const estadoHtml = (t) => `<div class="ligar__estado">${ICONES[t.icone]}<div><p><strong>${t.titulo}</strong></p>
  <p class="pequeno suave">${t.texto}</p></div></div>${t.botao}`;

export async function htmlEnvio(exportacao) {
  const s = await situacaoDoEnvio();
  if (s.estado === 'sem_nuvem') return porArquivo(exportacao);
  if (s.estado === 'login') return CONVITE + porArquivo(exportacao, 'botao--secundario');
  return `<section class="card pilha-sm" id="cartao-nuvem"><h2>Progresso com o professor</h2>
    <div class="pilha-sm" id="estado-nuvem" role="status">${estadoHtml(textoDoEnvio(s))}</div>
    <details class="ligar__outras"><summary>Outras formas de enviar</summary>${botoes('botao--secundario')}</details></section>`;
}

export function ligarEnvio(container) {
  const area = container.querySelector('#estado-nuvem');
  if (!area) return;
  const atualizar = async () => {
    if (!area.isConnected) { window.removeEventListener(AVISO, atualizar); return; }
    area.innerHTML = estadoHtml(textoDoEnvio(await situacaoDoEnvio()));
  };
  window.addEventListener(AVISO, atualizar);
  atualizar(); // o envio pode ter terminado enquanto a tela abria
  area.addEventListener('click', (e) => {
    if (e.target.id !== 'enviar-agora') return;
    e.target.disabled = true;
    e.target.textContent = 'Enviando…';
    enviarDepois();
  });
}
