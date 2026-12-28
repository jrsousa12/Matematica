// Atividade aberta (F10.4): escrever, enviar ao professor e ver a correção. Rota #/explicar/9N2.3_a01.
// O rascunho é guardado a cada letra. Regras em motor/abertas.js; banco em db/abertas-repo.js.
import { abertasDaHabilidade, comecarDeNovo, enviarAberta, guardarRascunho } from '../db/abertas-repo.js';
import { listarHabilidades } from '../db/hab-repo.js';
import { lerNuvem } from '../db/nuvem-repo.js';
import { obterProgresso } from '../db/progress-repo.js';
import { MARCAS, MAX_TEXTO, habilidadeDa, podeEnviar, textoDaSituacao } from '../motor/abertas.js';
import { enviarDepois } from '../nuvem/envio.js';
import { nuvemExiste } from '../nuvem/config.js';
import { CORRIGIU } from '../nuvem/correcoes.js';
import { azulejo } from './desenhos-estudo.js';
import { iconeIlustrado } from './icones-ilustrados.js';
import { esc, formatarNumero, toast } from './comum.js';
import { botaoOuvir } from './voz.js';

const SINAIS = [['×', 'vezes'], ['÷', 'dividido por'], ['/', 'barra de fração'], ['%', 'por cento'], ['²', 'ao quadrado'], ['³', 'ao cubo'], ['√', 'raiz quadrada'], ['=', 'igual']];

// Os caminhos "Explicar" da página da habilidade: um por atividade.
export const htmlCaminhos = (atividades, aberta) => atividades.map((a) => `<${aberta ? `a href="#/explicar/${esc(a.id)}"` : 'button disabled'} class="botao botao--secundario caminho ab-caminho">
    ${azulejo(iconeIlustrado('explicar'))}<span>Explicar</span><small>${aberta ? textoDaSituacao(a.situacao) : 'Ainda fechado'}</small></${aberta ? 'a' : 'button'}>`).join('');

const comentario = (c) => (c?.comentario ? `<div class="ab-prof ab-prof--${c.marca}"><h2>Comentário do professor</h2><p>${esc(c.comentario)}</p></div>` : '');
const pergunta = (a, titulo, selo = '') => `<div class="ab-topo"><span class="etiqueta">${esc(titulo)}</span>${selo}${botaoOuvir('Ouvir a pergunta')}</div>
    <h1 data-falar>${esc(a.titulo)}</h1><p class="ab-pergunta" data-falar>${esc(a.enunciado)}</p>`;
const minha = (s) => `<h2>Sua resposta</h2><p class="ab-minha">${esc(s.texto)}</p>`;

const escrever = (a, titulo) => `<section class="card pilha-sm">${pergunta(a, titulo)}${comentario(a.situacao.correcao)}</section>
    <section class="card pilha-sm"><h2><label for="ab-texto">${a.situacao.correcao ? 'Melhore a sua resposta' : 'Sua resposta'}</label></h2>
      <textarea class="ab-campo" id="ab-texto" maxlength="${MAX_TEXTO}" aria-describedby="ab-aviso" placeholder="Escreva as contas e o que você pensou.">${esc(a.situacao.texto)}</textarea>
      <div class="ab-teclas" role="group" aria-label="Sinais de Matemática">${SINAIS.map(([s, n]) => `<button type="button" data-sinal="${s}" aria-label="${n}">${s}</button>`).join('')}</div>
      <div class="ab-conta"><p>Guarda sozinho no celular</p><p id="ab-tamanho"></p></div>
      <p class="ab-aviso" id="ab-aviso">Escreva só sobre a atividade. Não coloque nome, telefone ou endereço.</p>
      <button class="botao" id="ab-enviar">Enviar ao professor</button></section>`;

const enviada = (a, titulo, { ligado, moedas }) => `<section class="card pilha-sm">${pergunta(a, titulo, '<span class="ab-selo">Enviada</span>')}${minha(a.situacao)}
    ${moedas ? `<p class="ab-moedas">Você ganhou ${moedas} moedas por enviar.</p>` : ''}
    <p>${ligado ? 'O professor vai ler. Quando ele corrigir, o comentário aparece aqui.'
    : 'A resposta vai no próximo arquivo que você mandar ao professor, pelo Perfil. Ele comenta na aula.'}</p>
    <a class="botao" href="#/habilidade/${esc(a.habilidade)}">Voltar à habilidade</a></section>`;

const corrigida = (a, titulo) => {
  const { correcao: c, podeMelhorar } = a.situacao;
  return `<section class="card pilha-sm">${pergunta(a, titulo, `<span class="ab-selo ab-selo--${c.marca}">${MARCAS[c.marca]}</span>`)}${comentario(c)}${minha(a.situacao)}
    ${podeMelhorar ? '<button class="botao" id="ab-melhorar">Melhorar a resposta</button>' : ''}
    <a class="botao ${podeMelhorar ? 'botao--secundario' : ''}" href="#/habilidade/${esc(a.habilidade)}">Voltar à habilidade</a></section>`;
};

function ligarCampo(container, id, refazer) {
  const campo = container.querySelector('#ab-texto');
  const botao = container.querySelector('#ab-enviar');
  const mudou = () => {
    container.querySelector('#ab-tamanho').textContent = `${formatarNumero(campo.value.length)} de ${formatarNumero(MAX_TEXTO)}`;
    botao.disabled = !podeEnviar(campo.value);
  };
  mudou();
  campo.addEventListener('input', () => { mudou(); guardarRascunho(id, campo.value); });
  container.querySelector('.ab-teclas').addEventListener('click', (e) => {
    const { sinal } = e.target.dataset;
    if (!sinal || campo.value.length >= MAX_TEXTO) return;
    campo.setRangeText(sinal, campo.selectionStart, campo.selectionEnd, 'end');
    campo.focus();
    campo.dispatchEvent(new Event('input'));
  });
  botao.addEventListener('click', async () => {
    botao.disabled = true;
    const { ok, moedas } = await enviarAberta(id, campo.value);
    if (!ok) return toast('Esta atividade já foi enviada, talvez em outro celular. Seu texto continua aqui: copie se quiser guardar.', 6000);
    enviarDepois();
    refazer(moedas);
  });
}

export async function render(container, params, { navegar }) {
  const codigo = habilidadeDa(params[0]);
  const [atividades, habilidades, nuvem, progresso] = await Promise.all([abertasDaHabilidade(codigo), listarHabilidades(), lerNuvem(), obterProgresso()]);
  const a = atividades.find((x) => x.id === params[0]);
  if (!a) return navegar('mapa');
  const { titulo } = habilidades.find((h) => h.codigo === codigo);
  const desenhar = async (moedas = 0, total = progresso.moedas) => {
    const atual = (await abertasDaHabilidade(codigo)).find((x) => x.id === a.id);
    const { fase } = atual.situacao;
    const telas = { escrever, enviada, corrigida };
    container.innerHTML = `<div class="pilha">${telas[fase](atual, titulo, { ligado: nuvemExiste() && nuvem?.estado === 'ligado', moedas })}</div>`;
    const topo = document.querySelector('#topo-moedas span');
    if (topo) topo.textContent = formatarNumero(total);
    if (fase === 'escrever') ligarCampo(container, a.id, async (ganhou) => { await desenhar(ganhou, (await obterProgresso()).moedas); container.focus(); window.scrollTo(0, 0); });
    container.querySelector('#ab-melhorar')?.addEventListener('click', async () => { await comecarDeNovo(a.id); await desenhar(); container.querySelector('#ab-texto').focus(); });
  };
  await desenhar();
  if (a.situacao.fase === 'enviada') enviarDepois(); // pergunta se a correção já chegou
}

// Chegou correção com o app aberto: avisa e mostra, sem tirar o aluno de um texto pela metade.
export function avisarCorrecoes(renderizar) {
  window.addEventListener(CORRIGIU, () => {
    toast('O professor corrigiu a sua atividade.');
    if (/^#\/(explicar|habilidade)\//.test(location.hash) && !document.getElementById('ab-texto')) renderizar();
  });
}
