// Prévia da aba Turma (Firebase N3). Tudo é de mentira: nada sai desta página.
{
const $ = (s, e = document) => e.querySelector(s);
const esc = (t) => String(t).replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
const SITUACOES = { entrar: 'Primeiro acesso', lista: 'Lista da turma', turma: 'Turma em uso', rede: 'Sem internet' };
// [número, nome, termo, estado, último envio, dias sem enviar]
const TURMA = () => [
  [1, 'Alice Moura', 1, 'ligado', 'Hoje, às 19h42', 0], [2, 'Bento Farias', 1, 'ligado', 'Hoje, às 18h10', 0],
  [3, 'Caio Rezende', 1, 'codigo', '', 0], [4, 'Dandara Luz', 1, 'ligado', 'Ontem, às 21h05', 1],
  [5, 'Enzo Prado', 1, 'ligado', 'Hoje, às 07h31', 0], [6, 'Flora Nunes', 0, 'sem', '', 0],
  [7, 'Gael Siqueira', 1, 'ligado', 'Há 9 dias', 9], [8, 'Helena Couto', 1, 'sem', '', 0],
  [9, 'Iago Bastos', 1, 'venceu', '', 0], [10, 'Júlia Tavares', 1, 'ligado', 'Hoje, às 12h20', 0]
].map(([n, nome, termo, estado, envio, dias]) => ({ n, nome, termo: !!termo, estado, envio, dias, codigo: null }));
const ESTADO = { ligado: ['Ligado', 'verde'], codigo: ['Código entregue', 'amarelo'], venceu: ['Código venceu', 'vermelho'], sem: ['Sem código', 'cinza'] };
const FILTROS = { todos: ['Todos', () => true], ligado: ['Ligados', (a) => a.estado === 'ligado'], falta: ['Falta ligar', (a) => a.termo && a.estado !== 'ligado'], termo: ['Sem termo', (a) => !a.termo] };
const pilula = (t, cor) => `<span class="pilula pilula--${cor}">${t}</span>`;
let sit = 'turma'; let alunos = TURMA(); let filtro = 'todos'; let aviso = ''; let recebido = 'Recebido hoje, às 19h45'; let novidade = '3 alunos com novidade: Alice, Bento e Enzo.';
const janela = $('#janela');

const novoCodigo = () => { const l = '23456789ABCDEFGHJKMNPQRSTVWXYZ'; const s = crypto.getRandomValues(new Uint8Array(16)); return [...s].map((x) => l[x % 30]).join('').match(/.{4}/g).join('-'); };
const precisa = (a) => a.termo && ['sem', 'venceu'].includes(a.estado);
const mensagem = (a) => `Olá! Este é o código de ${a.nome.split(' ')[0]} no app de Matemática: ${a.codigo}. Abra o app, toque em Perfil e em "Digitar o código". Ele vale uma vez só.`;

const telaEntrar = () => `<h1>Turma</h1><section class="cartao entrar"><h2>Receber o progresso sozinho</h2>
  <p>Entre com a sua conta Google. Depois disso, o progresso dos alunos ligados chega sempre que você abrir o painel, sem arquivo.</p>
  <ul><li>Só a sua conta vê a turma. Outra conta Google não entra.</li><li>O nome dos alunos fica neste computador e não vai para a nuvem.</li><li>O painel não vê a sua senha.</li></ul>
  <button class="botao botao--principal" type="button" data-faz="entrar">Entrar com o Google</button></section>`;

const telaLista = () => `<h1>Turma</h1><section class="cartao entrar"><h2>Quem é da turma?</h2>
  <label for="chamada">Cole a lista da chamada, um aluno por linha, na ordem dos números.</label>
  <textarea class="lista-chamada" id="chamada" spellcheck="false">Alice Moura\nBento Farias\nCaio Rezende\nDandara Luz\nEnzo Prado</textarea>
  <p class="suave">O número da linha vira o número da chamada. Se a lista já tiver números, eles são usados. Os nomes ficam só neste computador e no arquivo de backup.</p>
  <button class="botao botao--principal" type="button" data-faz="criar">Criar a lista</button> <span role="status">${aviso}</span></section>`;

const faixa = () => (sit === 'rede'
  ? `<section class="cartao recebido recebido--calmo"><div><strong>Sem internet agora</strong><p>Você está vendo o que foi recebido hoje, às 19h45. Nada se perde: os envios esperam na nuvem.</p></div><button class="botao" type="button" data-faz="receber">Tentar de novo</button></section>`
  : `<section class="cartao recebido"><div role="status"><strong>${recebido}</strong><p class="suave">${novidade}</p></div><button class="botao" type="button" data-faz="receber">Receber agora</button><button class="botao" type="button" data-faz="sair">Sair da conta</button></section>`);

function linha(a) {
  const [t, cor] = ESTADO[a.estado];
  const detalhe = a.estado === 'codigo' ? '<br><span class="suave motivos">vale por mais 52 dias</span>' : '';
  const envio = a.estado !== 'ligado' ? '<span class="suave">Ainda não enviou</span>' : a.dias > 7 ? `${pilula(a.envio, 'amarelo')}` : (a.envio || 'Ainda não enviou');
  const botao = precisa(a) || !a.termo
    ? `<button class="botao" type="button" data-codigo="${a.n}" ${a.termo && sit !== 'rede' ? '' : 'disabled'}${a.termo ? '' : ' title="Marque o termo assinado primeiro"'}>Gerar código</button>`
    : `<button class="botao" type="button" data-abrir="${a.n}">${a.estado === 'codigo' ? 'Ver código' : 'Ver celular'}</button>`;
  return `<tr><td class="num">${a.n}</td><td class="c-nome"><strong>${esc(a.nome)}</strong></td>
    <td class="c-termo"><label class="marca-termo"><input type="checkbox" id="termo-${a.n}" data-termo="${a.n}" aria-label="Termo assinado de ${esc(a.nome)}" ${a.termo ? 'checked' : ''}></label></td>
    <td class="c-celular">${pilula(t, cor)}${detalhe}</td><td class="c-envio">${envio}</td><td>${botao}</td></tr>`;
}

function telaTurma() {
  const falta = alunos.filter(precisa).length;
  const lista = alunos.filter(FILTROS[filtro][1]);
  return `<h1>Turma</h1>${faixa()}<section class="cartao">
    <div class="acoes-turma"><div class="filtro-turma" role="group" aria-label="Mostrar">${Object.entries(FILTROS).map(([k, [r, f]]) => `<button class="botao" type="button" data-filtro="${k}" aria-pressed="${k === filtro}">${r} ${alunos.filter(f).length}</button>`).join('')}</div>
      <button class="botao botao--principal" type="button" data-faz="todos" ${falta && sit !== 'rede' ? '' : 'disabled'}>${falta ? `Gerar códigos de quem falta (${falta})` : 'Ninguém espera código'}</button></div>
    ${lista.length ? `<table class="tabela turma"><thead><tr><th class="num">Nº</th><th>Aluno</th><th>Termo</th><th>Celular</th><th>Último envio</th><th></th></tr></thead><tbody>${lista.map(linha).join('')}</tbody></table>` : '<p class="suave">Ninguém nesta situação.</p>'}
    <p class="suave">Marque "Termo" só depois de receber o termo assinado pelo responsável. <button class="link-aluno" type="button" data-faz="lista">Mudar a lista</button></p></section>
    ${alunos.some((a) => a.n === 5 && a.estado === 'ligado') ? `<section class="cartao conferir"><h2>Respostas para conferir</h2>
      <p>${pilula('4 respostas', 'amarelo')} <strong>Enzo Prado</strong>: o celular marcou como certas, mas o gabarito diz que não. Aqui já contam como erradas.</p>
      <p class="suave">É só uma pista. Pode ser um app desatualizado. Vale conversar com o aluno.</p>
      <button class="botao" type="button" data-faz="conferir">Ver as respostas</button></section>` : ''}`;
}

const telaPainel = () => `<h1>Painel</h1>${faixa()}<section class="cartao"><p>O resto desta aba continua como está hoje. Entram a faixa acima e, na tabela, "Última exportação" vira "Último envio", valendo para nuvem e arquivo.</p>
  <table class="tabela"><thead><tr><th>Aluno</th><th>Situação</th><th>Último envio</th></tr></thead><tbody><tr><td>Alice Moura</td><td>${pilula('Em dia', 'verde')}</td><td>Hoje, pela nuvem</td></tr><tr><td>Flora Nunes</td><td>${pilula('Atenção', 'amarelo')}</td><td>12/03, por arquivo</td></tr></tbody></table></section>`;

function desenhar() {
  const aba = location.hash === '#painel' && ['turma', 'rede'].includes(sit) ? 'painel' : 'turma';
  document.querySelectorAll('[data-aba]').forEach((a) => (a.dataset.aba === aba ? a.setAttribute('aria-current', 'page') : a.removeAttribute('aria-current')));
  $('#situacoes').innerHTML = Object.entries(SITUACOES).map(([k, t]) => `<button type="button" data-sit="${k}" aria-pressed="${k === sit}">${t}</button>`).join('');
  $('#conteudo').innerHTML = aba === 'painel' ? telaPainel() : { entrar: telaEntrar, lista: telaLista, turma: telaTurma, rede: telaTurma }[sit]();
}

function abrir(titulo, corpo) {
  janela.innerHTML = `<header class="modal__topo"><h2 id="janela-titulo">${titulo}</h2><button class="botao" type="button" data-faz="fechar">Fechar</button></header>${corpo}<p class="suave" id="janela-aviso" role="status"></p>`;
  if (!janela.open) janela.showModal();
}
const papel = (a) => `<div class="papel"><p><strong>${esc(a.nome)}</strong>, número ${a.n}</p><p class="codigo">${a.codigo}</p><p>No app, toque em Perfil e em "Digitar o código". Vale uma vez, por 60 dias.</p></div>`;
function gerar(quem) {
  quem.forEach((a) => { a.codigo = novoCodigo(); a.estado = 'codigo'; });
  desenhar();
  if (quem.length === 1) { verAluno(quem[0]); return; }
  abrir(`${quem.length} códigos prontos`, `<p>Imprima, recorte e entregue a cada um. Você pode ver o código de novo na lista.</p><div class="codigos">${quem.map(papel).join('')}</div><div class="botoes"><button class="botao botao--principal" type="button" data-faz="imprimir">Imprimir para recortar</button></div>`);
}
function verAluno(a, pergunta) {
  if (a.estado === 'codigo') {
    a.codigo ||= novoCodigo();
    abrir(esc(a.nome), `<div class="codigos">${papel(a)}</div><h3>Mensagem pronta</h3><p class="mensagem">${esc(mensagem(a))}</p>
      <div class="botoes"><button class="botao botao--principal" type="button" data-copiar="${a.n}">Copiar mensagem</button><button class="botao" type="button" data-faz="imprimir">Imprimir</button><button class="botao botao--perigo" type="button" data-cancelar="${a.n}">Cancelar o código</button></div>`);
    return;
  }
  abrir(esc(a.nome), `<p class="suave">Número ${a.n} da chamada</p><section class="celular"><div><p><strong>Celular ligado em 10/03</strong></p><p class="suave">Último envio: ${esc(a.envio)}</p></div>
    ${pergunta ? '' : `<button class="botao botao--perigo" type="button" data-perguntar="${a.n}">Desligar este celular</button>`}</section>
    ${pergunta ? `<div class="mensagem"><p>Desligar o celular de ${esc(a.nome.split(' ')[0])}? Ele para de enviar. O que já chegou continua aqui, e o app segue funcionando.</p><div class="botoes"><button class="botao botao--perigo" type="button" data-desligar="${a.n}">Sim, desligar</button><button class="botao" type="button" data-abrir="${a.n}">Não</button></div></div>`
    : '<p class="suave">Trocou de celular ou perdeu? Desligue este e gere um código novo.</p>'}`);
}

const FAZ = {
  entrar: () => { sit = 'lista'; aviso = ''; desenhar(); },
  sair: () => { sit = 'entrar'; desenhar(); },
  lista: () => { sit = 'lista'; aviso = ''; desenhar(); },
  criar: () => {
    const linhas = $('#chamada').value.split('\n').map((l) => l.trim()).filter(Boolean);
    if (!linhas.length) { aviso = 'Escreva pelo menos um nome.'; desenhar(); return; }
    alunos = linhas.map((l, i) => { const m = l.match(/^(\d{1,3})[\s.)-]+(.+)/); return { n: m ? Number(m[1]) : i + 1, nome: m ? m[2] : l, termo: false, estado: 'sem', envio: '', dias: 0, codigo: null }; });
    recebido = 'Tudo pronto para receber'; novidade = 'Nenhum celular ligado ainda.'; filtro = 'todos'; sit = 'turma'; location.hash = 'turma'; desenhar();
  },
  receber: (b) => { b.disabled = true; b.textContent = 'Recebendo…'; setTimeout(() => { if (sit !== 'rede') { recebido = 'Recebido agora'; novidade = 'Nenhuma novidade desde a última vez.'; } desenhar(); }, 900); },
  todos: () => gerar(alunos.filter(precisa)),
  fechar: () => janela.close(),
  imprimir: () => { $('#janela-aviso').textContent = 'No painel de verdade, a impressão abre aqui.'; },
  conferir: () => abrir('Enzo Prado: 4 respostas para conferir', `<div class="tabela-rolagem"><table class="tabela"><thead><tr><th>Questão</th><th>Respondeu</th><th>Gabarito</th></tr></thead><tbody>${[['9N1.5_q012', 'B', 'D'], ['9N1.5_q018', 'A', 'C'], ['9N2.1_q007', '12', '18'], ['9N2.1_q009', 'C', 'A']].map((l) => `<tr>${l.map((x) => `<td>${x}</td>`).join('')}</tr>`).join('')}</tbody></table></div>`)
};
const achar = (n) => alunos.find((a) => a.n === Number(n));
document.addEventListener('click', (e) => {
  const b = e.target.closest('button'); if (!b) return; const d = b.dataset;
  if (d.sit) { sit = d.sit; alunos = TURMA(); filtro = 'todos'; aviso = ''; recebido = 'Recebido hoje, às 19h45'; novidade = '3 alunos com novidade: Alice, Bento e Enzo.'; desenhar(); }
  else if (d.faz) FAZ[d.faz](b);
  else if (d.filtro) { filtro = d.filtro; desenhar(); $(`[data-filtro=${filtro}]`).focus(); }
  else if (d.codigo) gerar([achar(d.codigo)]);
  else if (d.abrir) verAluno(achar(d.abrir));
  else if (d.perguntar) verAluno(achar(d.perguntar), true);
  else if (d.desligar || d.cancelar) { const a = achar(d.desligar || d.cancelar); a.estado = 'sem'; a.codigo = null; janela.close(); desenhar(); }
  else if (d.copiar) navigator.clipboard.writeText(mensagem(achar(d.copiar))).then(() => { $('#janela-aviso').textContent = 'Mensagem copiada.'; }, () => { $('#janela-aviso').textContent = 'Não deu para copiar. Selecione o texto acima.'; });
});
document.addEventListener('change', (e) => { const n = e.target.dataset?.termo; if (n) { achar(n).termo = e.target.checked; desenhar(); $(`#termo-${n}`)?.focus(); } });
addEventListener('hashchange', desenhar);
desenhar();
}
