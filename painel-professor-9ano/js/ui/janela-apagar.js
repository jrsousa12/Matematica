// Janelas de apagar (Firebase N5, prévia aprovada em materiais/pranchas-apagar-dados/): um aluno, a turma inteira, a
// nova entrada com o Google quando a atual tem mais de 1 hora, e a internet que cai no meio.
import { nuvemExiste } from '../nuvem/config.js';
import { irParaGoogle, precisaConfirmar } from '../nuvem/entrada.js';
import { apagarAluno, apagarTurma } from '../nuvem/apagar.js';
import { situacaoDaCopia, baixarCopia } from '../db/backup.js';
import { lerConfig } from '../db/schema.js';
import { lerChamada } from '../db/turma-repo.js';
import { haDias } from './lembrete-copia.js';
import { abrir, ligar } from './janela.js';
import { esc } from './comum.js';

const primeiro = (a) => a.nome.split(' ')[0];
const ERROS = {
  negado: 'A nuvem recusou. Confira a data e a hora deste computador e se a conta do Google é a certa.',
  erro: 'Algo deu errado neste computador. Recarregue a página e tente de novo.'
};
const VOLTAS = { cancelou: 'A entrada foi cancelada. ', rede: 'Não deu para falar com a nuvem. ', recusado: 'O Google não confirmou a entrada. ' };

// ---------- Entrar de novo e voltar à mesma pergunta
let retomada = null; // { aba, apagar: número do aluno ou 'turma', volta }
export const guardarRetomada = (para, volta) => { retomada = { ...para, volta }; };
export function tomarRetomada(aba) {
  const r = retomada?.aba === aba ? retomada : null;
  if (r) retomada = null;
  return r;
}

function entrarDeNovo(para, aviso = '') {
  ligar(abrir('Confirme que é você', `${aviso ? `<p role="alert"><strong>${aviso}</strong></p>` : ''}<p>Para apagar, a entrada com o Google precisa ter menos de 1 hora. A sua é mais antiga.</p>
    <p class="suave">Depois de entrar, você volta para esta mesma pergunta.</p>
    <div class="botoes"><button class="botao botao--principal" type="button" data-faz="entrar">Entrar de novo com o Google</button></div>`), { entrar: () => irParaGoogle(para) });
}

// Mostra a pergunta ou, se a entrada é antiga, pede para entrar de novo antes.
function comEntradaRecente(para, volta, perguntar) {
  if (!nuvemExiste() || !precisaConfirmar()) return perguntar();
  return entrarDeNovo(para, volta?.naoLiberada ? 'Esta conta do Google não está liberada.' : VOLTAS[volta] ?? '');
}

// ---------- Um aluno. terminou(frase): fecha a janela e a aba se redesenha com o aviso.
export function pedirParaApagar(a, terminou, volta) {
  return comEntradaRecente({ aba: 'turma', apagar: a.numero }, volta, () => perguntarAluno(a, terminou));
}

function perguntarAluno(a, terminou) {
  const nome = esc(primeiro(a));
  const nuvem = nuvemExiste();
  const j = abrir(`Apagar os dados de ${primeiro(a)}?`, `${nuvem ? `<fieldset class="escolha"><legend>De onde apagar</legend>
      <label><input type="radio" name="onde" value="tudo" checked><strong>Da nuvem e deste computador</strong><span>A família pediu para apagar, ou o aluno saiu da turma.</span></label>
      <label><input type="radio" name="onde" value="nuvem"><strong>Só da nuvem</strong><span>A família não quer mais a nuvem. ${nome} continua mandando o arquivo.</span></label></fieldset>`
    : '<p>O progresso sai deste computador.</p>'}
    <ul>${nuvem ? '<li>O celular é desligado e para de enviar.</li>' : ''}<li>O app continua funcionando no celular, com tudo o que ele já fez.</li>
      <li>A marca do termo é retirada. O nome continua na lista da chamada.</li></ul>
    <p>Não dá para desfazer. Cópias e arquivos que você já baixou, e outro computador com o painel, ainda têm os dados: apague esses à mão.</p>
    <div class="botoes"><button class="botao botao--confirma" type="button" data-faz="sim">Sim, apagar</button><button class="botao" type="button" data-fechar>Não</button></div>`);
  ligar(j, {
    sim: async (b) => {
      const onde = nuvem ? j.querySelector('[name=onde]:checked').value : 'tudo';
      j.querySelectorAll('button, input').forEach((x) => { x.disabled = true; });
      b.textContent = 'Apagando…';
      const r = await apagarAluno(a.numero, onde);
      if (r.ok) { j.close(); await terminou(`Dados de ${a.nome} apagados ${!nuvem ? 'deste computador' : onde === 'tudo' ? 'da nuvem e deste computador' : 'da nuvem'}.`); return; }
      if (r.motivo === 'confirmar') { entrarDeNovo({ aba: 'turma', apagar: a.numero }); return; }
      ligar(abrir('Não terminou de apagar', `<p>${r.motivo === 'rede' ? '<strong>A internet caiu ou a nuvem não respondeu.</strong>' : ERROS[r.motivo]}
        ${r.cortou ? `O celular de ${nome} já foi desligado, então nada novo chega. Falta apagar uma parte dos dados.` : 'Nada foi apagado do progresso ainda.'}</p>
        <div class="botoes"><button class="botao botao--principal" type="button" data-faz="deNovo">Tentar de novo</button></div>`), { deNovo: () => pedirParaApagar(a, terminou) });
    }
  });
}

// ---------- A turma inteira
export function pedirParaApagarTurma(terminou, volta) {
  return comEntradaRecente({ aba: 'config', apagar: 'turma' }, volta, () => perguntarTurma(terminou));
}

async function perguntarTurma(terminou) {
  const [{ turma_codigo: turma }, chamada, { dias }] = await Promise.all([lerConfig(), lerChamada(), situacaoDaCopia()]);
  const j = abrir(`Apagar a turma ${turma}?`, `<p>Isto apaga, da nuvem e deste computador, o progresso de todos${chamada.length ? ` (${chamada.length} na lista)` : ''}, os códigos e a lista da chamada, e desliga todos os celulares.</p>
    <p>O app continua funcionando no celular de cada um. Não dá para desfazer.</p>
    <div class="mensagem"><p><strong>Precisa das notas?</strong> ${dias === 0 ? 'Cópia baixada hoje.' : `${dias === null ? 'Você ainda não baixou nenhuma cópia.' : `Sua última cópia é de ${haDias(dias)}.`} Baixe uma nova antes.`}</p>
      ${dias === 0 ? '' : '<div class="botoes"><button class="botao" type="button" data-faz="copiar">Baixar cópia</button></div>'}</div>
    <label class="digitar">Para confirmar, digite ${esc(turma)}<input id="confirmar-turma" autocomplete="off" spellcheck="false"></label>
    <div class="botoes"><button class="botao botao--confirma" type="button" data-faz="sim" disabled>Apagar a turma</button><button class="botao" type="button" data-fechar>Desistir</button></div>`);
  j.oninput = () => { j.querySelector('[data-faz=sim]').disabled = j.querySelector('#confirmar-turma').value.trim().toUpperCase() !== turma.toUpperCase(); };
  ligar(j, {
    copiar: async () => { await baixarCopia(turma); await perguntarTurma(terminou); },
    sim: () => andar(terminou, 0)
  });
}

const barra = (feitos, total) => `<p role="status">${feitos} de ${total} alunos apagados.</p><progress value="${feitos}" max="${Math.max(total, 1)}" aria-label="Alunos apagados"></progress>`;

// antes: quantos já tinham saído quando parou no meio.
async function andar(terminou, antes) {
  let [feitos, total] = [antes, antes];
  const j = abrir('Apagando…', '<div id="andamento"><p role="status">Desligando os celulares…</p></div><p class="suave">Primeiro os celulares são desligados, depois os dados são apagados. Deixe esta aba aberta.</p>', { semFechar: true });
  const r = await apagarTurma((f, t) => { [feitos, total] = [antes + f, antes + t]; j.querySelector('#andamento').innerHTML = barra(feitos, total); });
  if (r.ok) { j.close(); await terminou('Turma apagada da nuvem e deste computador.'); return; }
  if (r.motivo === 'confirmar') { entrarDeNovo({ aba: 'config', apagar: 'turma' }); return; }
  ligar(abrir('Parou no meio', `${total ? barra(feitos, total) : ''}<p>${r.motivo === 'rede' ? '<strong>A internet caiu ou a nuvem não respondeu.</strong>' : ERROS[r.motivo]}
    ${r.cortou ? 'Todos os celulares já foram desligados, então nada novo chega.' : ''} Toque em Continuar para apagar o resto.</p>
    <div class="botoes"><button class="botao botao--principal" type="button" data-faz="continuar">Continuar</button></div>`), { continuar: () => andar(terminou, feitos) });
}
