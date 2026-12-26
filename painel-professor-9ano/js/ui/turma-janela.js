// Janelas da aba Turma: códigos para imprimir ou copiar, o aluno (celulares e apagar) e respostas para conferir.
import { codigoDe } from '../nuvem/receber.js';
import { mensagemDoCodigo } from '../planejar/chamada.js';
import { respostaCerta } from '../compartilhado/motor/avaliar.js';
import { formatarDiaBr, isoLocal } from '../util/datas.js';
import { quandoFoi } from './faixa-nuvem.js';
import { abrir, ligar } from './janela.js';
import { esc } from './comum.js';

const local = (iso) => isoLocal(new Date(iso));

const papel = (a) => `<div class="papel"><p><strong>${esc(a.nome)}</strong>, número ${a.numero}</p><p class="codigo">${esc(codigoDe(a.numero))}</p>
  <p>No app, toque em Perfil e em "Digitar o código". Vale uma vez, por ${a.diasDoCodigo} ${a.diasDoCodigo === 1 ? 'dia' : 'dias'}.</p></div>`;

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

// O que há deste aluno, em uma frase.
function textoDosDados(a, { dias, registros, temOutros }) {
  if (a.enviado_em) return `Na nuvem: ${dias} ${dias === 1 ? 'dia' : 'dias'} de estudo. Neste computador: o mesmo.`;
  if (registros.length) return `Neste computador: ${registros.map((r) => `${esc(r.nome)} (código ${esc(r.ra)})`).join(', ')}, por arquivo.`;
  return `Nada foi recebido ainda.${temOutros ? ' Se ele já mandou um arquivo, o nome lá está diferente: deixe o nome da lista igual ao da aba Painel.' : ''}`;
}

// Janela do aluno: celulares ligados e apagar os dados. acoes: { desligar(celular), apagar() }
export function janelaAluno(a, dados, { desligar, apagar }) {
  const primeiro = esc(a.nome.split(' ')[0]);
  const itens = a.celulares.map((c) => `<section class="celular"><p><strong>Celular ligado em ${formatarDiaBr(local(c.criado_em).slice(0, 10))}</strong></p>
    <button class="botao" type="button" data-faz="perguntar" data-celular="${esc(c.id)}">Desligar este celular</button></section>`).join('');
  const temAlgo = a.estado !== 'sem' || a.enviado_em || dados.registros.length;
  const j = abrir(a.nome, `<p class="suave">Número ${a.numero} da chamada. ${a.enviado_em ? `Último envio: ${quandoFoi(local(a.enviado_em))}.` : 'Ainda não enviou.'}</p>${itens}
    <div class="mensagem" id="pergunta-desligar" hidden><p>Desligar o celular de ${primeiro}? Ele para de enviar. O que já chegou continua aqui, e o app segue funcionando.</p>
      <div class="botoes"><button class="botao botao--perigo" type="button" data-faz="desligar">Sim, desligar</button><button class="botao" type="button" data-faz="desistir">Não</button></div></div>
    ${itens ? '<p class="suave">Trocou de celular ou perdeu? Desligue este e gere um código novo.</p>' : ''}
    <section class="zona"><h3>Dados de ${primeiro}</h3><p>${textoDosDados(a, dados)}</p>
      <button class="botao botao--perigo" type="button" data-faz="apagar" ${temAlgo ? '' : 'disabled'}>Apagar os dados deste aluno</button></section>`);
  const pergunta = j.querySelector('#pergunta-desligar');
  let alvo = null;
  ligar(j, {
    perguntar: (b) => { alvo = b.dataset.celular; pergunta.hidden = false; pergunta.querySelector('button').focus(); },
    desistir: () => { pergunta.hidden = true; },
    desligar: () => desligar(alvo),
    apagar
  });
}

export function janelaConferir({ nome, respostas }, questoes) {
  ligar(abrir(`${nome}: ${respostas.length === 1 ? '1 resposta' : `${respostas.length} respostas`} para conferir`, `<div class="tabela-rolagem"><table class="tabela">
    <thead><tr><th>Data</th><th>Questão</th><th>Respondeu</th><th>Gabarito</th></tr></thead><tbody>${respostas.map((r) => `<tr><td>${formatarDiaBr(r.respondida_em.slice(0, 10))}</td>
      <td>${esc(r.questao_id)}</td><td>${esc(r.resposta)}</td><td>${esc(questoes.has(r.questao_id) ? respostaCerta(questoes.get(r.questao_id)) : '-')}</td></tr>`).join('')}</tbody></table></div>`));
}
