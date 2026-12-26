// Janela da aba Turma: códigos para imprimir ou copiar, celulares ligados e respostas para conferir.
import { codigoDe } from '../nuvem/receber.js';
import { mensagemDoCodigo } from '../planejar/chamada.js';
import { respostaCerta } from '../compartilhado/motor/avaliar.js';
import { formatarDiaBr, isoLocal } from '../util/datas.js';
import { quandoFoi } from './faixa-nuvem.js';
import { esc } from './comum.js';

const local = (iso) => isoLocal(new Date(iso));

function abrir(titulo, corpo) {
  let j = document.getElementById('janela-turma');
  if (!j) {
    j = document.createElement('dialog');
    j.id = 'janela-turma';
    j.className = 'modal';
    j.setAttribute('aria-labelledby', 'janela-turma-titulo');
    document.body.append(j);
  }
  j.innerHTML = `<header class="modal__topo nao-imprimir"><h2 id="janela-turma-titulo">${esc(titulo)}</h2><button class="botao" type="button" data-fechar>Fechar</button></header>
    ${corpo}<p class="suave nao-imprimir" id="janela-aviso" role="status"></p>`;
  if (!j.open) j.showModal();
  return j;
}
const dizer = (j, texto) => { j.querySelector('#janela-aviso').textContent = texto; };

const papel = (a) => `<div class="papel"><p><strong>${esc(a.nome)}</strong>, número ${a.numero}</p><p class="codigo">${esc(codigoDe(a.numero))}</p>
  <p>No app, toque em Perfil e em "Digitar o código". Vale uma vez, por ${a.diasDoCodigo} ${a.diasDoCodigo === 1 ? 'dia' : 'dias'}.</p></div>`;

// Liga os cliques comuns. acoes: { nome: async (botao) => frase de erro ou null }; deu certo, a janela fecha.
function ligar(j, acoes = {}) {
  j.onclick = async (e) => {
    const b = e.target.closest('button');
    if (e.target === j || b?.hasAttribute('data-fechar')) { j.close(); return; }
    if (b?.hasAttribute('data-imprimir')) { window.print(); return; }
    const acao = acoes[b?.dataset.faz];
    if (!acao) return;
    b.disabled = true;
    const erro = await acao(b);
    b.disabled = false;
    if (erro) dizer(j, erro); else if (erro === null) j.close();
  };
}

export function janelaCodigos(alunos) {
  ligar(abrir(`${alunos.length} códigos prontos`, `<p class="nao-imprimir">Imprima, recorte e entregue a cada um. Você pode ver o código de novo na lista.</p>
    <div class="codigos">${alunos.map(papel).join('')}</div>
    <div class="botoes nao-imprimir"><button class="botao botao--principal" type="button" data-imprimir>Imprimir para recortar</button></div>`));
}

export function janelaCodigo(a, cancelar) {
  if (!codigoDe(a.numero)) { ligar(abrir(a.nome, '<p>Para ver o código, conecte à internet e toque em "Receber agora".</p>')); return; }
  const mensagem = mensagemDoCodigo(a.nome, codigoDe(a.numero));
  const j = abrir(a.nome, `<div class="codigos">${papel(a)}</div><div class="nao-imprimir"><h3>Mensagem pronta</h3><p class="mensagem">${esc(mensagem)}</p>
    <div class="botoes"><button class="botao botao--principal" type="button" data-faz="copiar">Copiar mensagem</button><button class="botao" type="button" data-imprimir>Imprimir</button>
      <button class="botao botao--perigo" type="button" data-faz="cancelar">Cancelar o código</button></div></div>`);
  ligar(j, { cancelar,
    copiar: () => navigator.clipboard.writeText(mensagem).then(() => 'Mensagem copiada.', () => 'Não deu para copiar. Selecione o texto acima.') });
}

export function janelaCelular(a, desligar) {
  const primeiro = esc(a.nome.split(' ')[0]);
  const itens = a.celulares.map((c) => `<section class="celular"><p><strong>Celular ligado em ${formatarDiaBr(local(c.criado_em).slice(0, 10))}</strong></p>
    <button class="botao botao--perigo" type="button" data-faz="perguntar" data-celular="${esc(c.id)}">Desligar este celular</button></section>`).join('');
  const j = abrir(a.nome, `<p class="suave">Número ${a.numero} da chamada. ${a.enviado_em ? `Último envio: ${quandoFoi(local(a.enviado_em))}.` : 'Ainda não enviou.'}</p>${itens}
    <div class="mensagem" id="pergunta-desligar" hidden><p>Desligar o celular de ${primeiro}? Ele para de enviar. O que já chegou continua aqui, e o app segue funcionando.</p>
      <div class="botoes"><button class="botao botao--perigo" type="button" data-faz="desligar">Sim, desligar</button><button class="botao" type="button" data-faz="desistir">Não</button></div></div>
    <p class="suave">Trocou de celular ou perdeu? Desligue este e gere um código novo.</p>`);
  const pergunta = j.querySelector('#pergunta-desligar');
  let alvo = null;
  ligar(j, {
    perguntar: (b) => { alvo = b.dataset.celular; pergunta.hidden = false; pergunta.querySelector('button').focus(); },
    desistir: () => { pergunta.hidden = true; },
    desligar: () => desligar(alvo)
  });
}

export function janelaConferir({ nome, respostas }, questoes) {
  ligar(abrir(`${nome}: ${respostas.length === 1 ? '1 resposta' : `${respostas.length} respostas`} para conferir`, `<div class="tabela-rolagem"><table class="tabela">
    <thead><tr><th>Data</th><th>Questão</th><th>Respondeu</th><th>Gabarito</th></tr></thead><tbody>${respostas.map((r) => `<tr><td>${formatarDiaBr(r.respondida_em.slice(0, 10))}</td>
      <td>${esc(r.questao_id)}</td><td>${esc(r.resposta)}</td><td>${esc(questoes.has(r.questao_id) ? respostaCerta(questoes.get(r.questao_id)) : '-')}</td></tr>`).join('')}</tbody></table></div>`));
}
