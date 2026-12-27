// Prévia da N5 (apagar aluno, apagar turma e cópia de segurança). Tudo é de mentira: nada sai desta página.
{
const $ = (s, e = document) => e.querySelector(s);
const SITUACOES = { normal: 'Tudo certo', antiga: 'Entrou há mais de 1 hora', cai: 'Internet cai no meio' };
const TURMA = () => [[1, 'Alice Moura', 1, 'Ligado', 'verde', 'Hoje, às 19h42', 41], [2, 'Bento Farias', 1, 'Ligado', 'verde', 'Hoje, às 18h10', 38],
  [3, 'Caio Rezende', 1, 'Código entregue', 'amarelo', '', 0], [4, 'Dandara Luz', 1, 'Ligado', 'verde', 'Ontem, às 21h05', 29],
  [5, 'Enzo Prado', 1, 'Sem código', 'cinza', 'Em 02/03, às 07h31', 12], [6, 'Flora Nunes', 0, 'Sem código', 'cinza', '', 0]]
  .map(([n, nome, termo, estado, cor, envio, dias]) => ({ n, nome, termo, estado, cor, envio, dias }));
let sit = 'normal'; let alunos; let copia; let recado; let confirmado; let parou;
const zerar = () => { alunos = TURMA(); copia = 9; recado = ''; confirmado = sit !== 'antiga'; parou = false; };
const janela = $('#janela');
const botao = (texto, dados, classe = '') => `<button class="botao ${classe}" type="button" ${dados}>${texto}</button>`;
const primeiro = (a) => a.nome.split(' ')[0];

const lembrete = () => (copia >= 7 ? `<section class="cartao recebido recebido--calmo"><div><strong>Última cópia de segurança: há ${copia} dias</strong><p>Baixe uma cópia nova e guarde fora deste computador, em um lugar só seu.</p></div>${botao('Baixar cópia', 'data-faz="copiar"')}</section>` : '');
const aviso = () => (recado ? `<section class="cartao recebido aviso-verde" role="status"><div><strong>${recado}</strong></div></section>` : '');

const telaTurma = () => `<h1>Turma</h1>${aviso()}
  <section class="cartao recebido"><div><strong>Recebido hoje, às 19h45</strong><p class="suave">2 alunos com novidade: Alice e Bento.</p></div>${botao('Receber agora', 'disabled')}${botao('Sair da conta', 'disabled')}</section>${lembrete()}
  <section class="cartao"><p class="suave">Novidade: toque no nome para ver o aluno e apagar os dados dele.</p>
  <table class="tabela turma"><thead><tr><th class="num">Nº</th><th>Aluno</th><th>Termo</th><th>Celular</th><th>Último envio</th></tr></thead><tbody>
  ${alunos.map((a) => `<tr><td class="num">${a.n}</td><td class="c-nome"><button class="link-aluno" type="button" data-aluno="${a.n}">${a.nome}</button></td><td>${a.termo ? 'Assinado' : 'Falta'}</td>
    <td><span class="pilula pilula--${a.cor}">${a.estado}</span></td><td>${a.envio || '<span class="suave">Ainda não enviou</span>'}</td></tr>`).join('')}</tbody></table></section>`;

const telaConfig = () => `<h1>Configurações</h1>${aviso()}
  <section class="cartao"><h2>Cópia de segurança</h2><p><strong>${copia ? `Última cópia: há ${copia} dias` : 'Última cópia: hoje'}</strong></p>
    <p>A cópia guarda alunos, nomes, respostas e configurações em um arquivo. Quem abrir o arquivo vê os nomes: guarde em um lugar só seu.</p>
    <div class="botoes">${botao('Baixar cópia', 'data-faz="copiar"', 'botao--principal')}${botao('Restaurar uma cópia', 'data-faz="restaurar"')}</div></section>
  <section class="cartao"><h2>Limpar este computador</h2><p>Tira os alunos e o histórico só daqui. O que está na nuvem continua lá e volta quando você receber de novo.</p>
    ${botao('Limpar este computador', 'disabled', 'botao--perigo')} <span class="suave">Já existe hoje, só muda o nome.</span></section>
  <section class="cartao"><h2>Apagar a turma</h2><p>Para o fim do ano (janeiro de 2028) ou se a escola pedir. Apaga da nuvem e deste computador o progresso de todos, e desliga todos os celulares.</p>
    ${botao('Apagar a turma', 'data-faz="turma"', 'botao--perigo')}</section>`;

function desenhar() {
  const aba = location.hash === '#config' ? 'config' : 'turma';
  document.querySelectorAll('[data-aba]').forEach((a) => (a.dataset.aba === aba ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  $('#situacoes').innerHTML = Object.entries(SITUACOES).map(([k, t]) => `<button type="button" data-sit="${k}" aria-pressed="${k === sit}">${t}</button>`).join('');
  $('#conteudo').innerHTML = aba === 'config' ? telaConfig() : telaTurma();
}
function abrir(titulo, corpo) {
  janela.innerHTML = `<header class="modal__topo"><h2 id="janela-titulo">${titulo}</h2>${botao('Fechar', 'data-faz="fechar"')}</header>${corpo}`;
  if (!janela.open) janela.showModal();
}

const verAluno = (a) => abrir(a.nome, `<p class="suave">Número ${a.n} da chamada. ${a.envio ? `Último envio: ${a.envio.toLowerCase()}.` : 'Ainda não enviou.'}</p>
  ${a.estado === 'Ligado' ? `<section class="celular"><p><strong>Celular ligado em 10/03</strong></p>${botao('Desligar este celular', 'disabled')}</section>` : ''}
  <section class="zona"><h3>Dados de ${primeiro(a)}</h3><p>${a.dias ? `Na nuvem: ${a.dias} dias de estudo. Neste computador: o mesmo.` : 'Nada foi recebido ainda.'}</p>
  ${botao('Apagar os dados deste aluno', `data-apagar="${a.n}" ${a.dias || a.estado !== 'Sem código' ? '' : 'disabled'}`, 'botao--perigo')}</section>`);

const perguntar = (a) => abrir(`Apagar os dados de ${primeiro(a)}?`, `<fieldset class="escolha"><legend>De onde apagar</legend>
    <label><input type="radio" name="onde" value="tudo" checked><strong>Da nuvem e deste computador</strong><span>A família pediu para apagar, ou o aluno saiu da turma.</span></label>
    <label><input type="radio" name="onde" value="nuvem"><strong>Só da nuvem</strong><span>A família não quer mais a nuvem. ${primeiro(a)} continua mandando o arquivo.</span></label></fieldset>
  <ul><li>O celular é desligado e para de enviar.</li><li>O app continua funcionando no celular, com tudo o que ele já fez.</li><li>A marca do termo é retirada. O nome continua na lista da chamada.</li></ul>
  <p>Não dá para desfazer. Cópias e arquivos que você já baixou ainda têm os dados: apague esses à mão.</p>
  <div class="botoes">${botao('Sim, apagar', `data-sim="${a.n}"`, 'confirma')}${botao('Não', `data-aluno="${a.n}"`)}</div>`);

const entrarDeNovo = (volta) => abrir('Confirme que é você', `<p>Para apagar, a entrada com o Google precisa ter menos de 1 hora. A sua é mais antiga.</p>
  <p class="suave">Depois de entrar, você volta para esta mesma pergunta. Nada foi apagado ainda.</p><div class="botoes">${botao('Entrar de novo com o Google', `data-entrar="${volta}"`, 'botao--principal')}</div>`);

const perguntarTurma = () => abrir('Apagar a turma 9A-2027?', `<p>Isto apaga, da nuvem e deste computador, o progresso dos ${alunos.length} alunos, os códigos e a lista da chamada, e desliga todos os celulares.</p>
  <p>O app continua funcionando no celular de cada um. Não dá para desfazer.</p>
  <section class="mensagem"><p><strong>Precisa das notas?</strong> ${copia ? `Sua última cópia é de ${copia} dias atrás. Baixe uma nova antes.` : 'Cópia baixada hoje.'}</p>${copia ? `<div class="botoes">${botao('Baixar cópia', 'data-faz="copiarTurma"')}</div>` : ''}</section><br>
  <label class="digitar">Para confirmar, digite 9A-2027<input id="confirmar" autocomplete="off" spellcheck="false"></label>
  <div class="botoes">${botao('Apagar a turma', 'id="apagar-turma" data-faz="simTurma" disabled', 'confirma')}${botao('Desistir', 'data-faz="fechar"')}</div>`);

const andamento = (feitos, total, caiu) => abrir(caiu ? 'Parou no meio' : 'Apagando…', `<p role="status">${feitos} de ${total} alunos apagados.</p><progress value="${feitos}" max="${total}" aria-label="Alunos apagados"></progress>
  ${caiu ? `<p><strong>A internet caiu.</strong> Todos os celulares já foram desligados, então nada novo chega. Toque em Continuar para apagar o resto.</p><div class="botoes">${botao('Continuar', 'data-faz="simTurma"', 'botao--principal')}</div>`
    : '<p class="suave">Primeiro os celulares são desligados, depois os dados são apagados. Deixe esta aba aberta.</p>'}`);

function apagarTurma() {
  const total = 6; let i = parou ? 3 : 0;
  const passo = () => {
    if (!janela.open) return;
    if (sit === 'cai' && i === 3 && !parou) { parou = true; andamento(3, total, true); return; }
    andamento(i, total);
    if (i++ < total) { setTimeout(passo, 450); return; }
    alunos = []; janela.close(); recado = 'Turma apagada da nuvem e deste computador.'; location.hash = 'config'; desenhar();
  };
  passo();
}
const achar = (n) => alunos.find((a) => a.n === Number(n));
const baixar = () => { copia = 0; recado = 'Cópia baixada. Guarde o arquivo fora deste computador.'; desenhar(); };
const FAZ = {
  fechar: () => janela.close(),
  copiar: baixar,
  copiarTurma: () => { baixar(); perguntarTurma(); },
  turma: () => { if (!alunos.length) { recado = 'A turma já está vazia. Escolha uma situação lá em cima para recomeçar.'; desenhar(); } else if (confirmado) perguntarTurma(); else entrarDeNovo('turma'); },
  simTurma: apagarTurma,
  restaurar: () => abrir('Restaurar a cópia de 12/03?', `<p>Tudo o que está no painel agora é trocado pelo que está na cópia.</p><p class="mensagem"><strong>1 aluno desta cópia foi apagado depois dela</strong> (número 7). Ele não volta.</p>
    <div class="botoes">${botao('Restaurar', 'data-faz="fechar"', 'botao--principal')}${botao('Desistir', 'data-faz="fechar"')}</div>`)
};
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.sit) { sit = d.sit; zerar(); desenhar(); }
  else if (d.faz) FAZ[d.faz]();
  else if (d.aluno) { recado = ''; verAluno(achar(d.aluno)); }
  else if (d.apagar) { if (confirmado) perguntar(achar(d.apagar)); else entrarDeNovo(d.apagar); }
  else if (d.entrar) { confirmado = true; if (d.entrar === 'turma') perguntarTurma(); else perguntar(achar(d.entrar)); }
  else if (d.sim) {
    const a = achar(d.sim); const tudo = $('[name=onde]:checked').value === 'tudo';
    if (sit === 'cai' && !parou) {
      parou = true;
      abrir('Não terminou de apagar', `<p><strong>A internet caiu.</strong> O celular de ${primeiro(a)} já foi desligado. Falta apagar uma parte dos dias. Tente de novo quando a internet voltar.</p><div class="botoes">${botao('Tentar de novo', `data-apagar="${a.n}"`, 'botao--principal')}</div>`);
      return;
    }
    Object.assign(a, { termo: 0, estado: 'Sem código', cor: 'cinza', envio: tudo ? '' : 'Só por arquivo', dias: 0 });
    janela.close(); recado = tudo ? `Dados de ${a.nome} apagados da nuvem e deste computador.` : `Dados de ${a.nome} apagados da nuvem.`; desenhar();
  }
});
document.addEventListener('input', (e) => { if (e.target.id === 'confirmar') $('#apagar-turma').disabled = e.target.value.trim().toUpperCase() !== '9A-2027'; });
addEventListener('hashchange', desenhar);
zerar(); desenhar();
}
