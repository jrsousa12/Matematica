// Aba Turma (Firebase N3, prévia aprovada em materiais/pranchas-painel-nuvem/): entrar com o Google, lista da chamada,
// termo assinado, códigos de acesso, celulares ligados e respostas para conferir.
import { cartaoSenhaEsquecida } from './senha-esquecida.js';
import { nuvemExiste } from '../nuvem/config.js';
import { entrou, irParaGoogle } from '../nuvem/entrada.js';
import { gerarCodigos, cancelarCodigo, desligar } from '../nuvem/codigos.js';
import * as repo from '../db/turma-repo.js';
import { dadosDoAluno } from '../db/apagar-repo.js';
import { lerLista, juntarLista, situacaoDaTurma, precisaDeCodigo, FILTROS, DIAS_DE_ALERTA } from '../planejar/chamada.js';
import { carregarConteudo } from '../conteudo/carregar.js';
import { diferencaDias, hoje, isoLocal } from '../util/datas.js';
import { esc, pilula } from './comum.js';
import { montarFaixa, quandoFoi } from './faixa-nuvem.js';
import { janelaCodigo, janelaCodigos, janelaAluno, janelaConferir } from './turma-janela.js';
import { pedirParaApagar, tomarRetomada } from './janela-apagar.js';
import { htmlLembrete, htmlRecado, copiarAgora } from './lembrete-copia.js';
import { montarAvisos } from './avisos-erro.js';
import { parametros } from '../util/endereco.js';

const ESTADO = { ligado: ['Ligado', 'verde'], codigo: ['Código entregue', 'amarelo'], venceu: ['Código venceu', 'vermelho'], sem: ['Sem código', 'cinza'] };
const VOLTAS = {
  cancelou: 'A entrada foi cancelada. Toque no botão para tentar de novo.',
  rede: 'Não deu para falar com a nuvem. Confira a internet e tente de novo.',
  recusado: 'O Google não confirmou a entrada. Tente de novo.'
};
let filtro = 'todos';
let volta = null; // como terminou a última ida ao Google (app.js)
export const definirVolta = (v) => { volta = v === 'ok' ? null : v; };

function htmlEntrar() {
  const aviso = volta?.naoLiberada
    ? `<p role="alert"><strong>Esta conta ainda não está liberada.</strong> Se é a sua, copie o número dela para a lista "professores" do Firebase: <code>${esc(volta.naoLiberada)}</code></p>`
    : volta ? `<p role="alert">${VOLTAS[volta]}</p>` : '';
  return `<h1>Chamada</h1><section class="cartao entrar"><h2>Receber o progresso sozinho</h2>
    <p>Entre com a sua conta Google. Depois disso, o progresso dos alunos ligados chega sempre que você abrir o painel, sem arquivo.</p>
    <ul><li>Só a sua conta vê a turma. Outra conta Google não entra.</li><li>O nome dos alunos fica neste computador e não vai para a nuvem.</li>
      <li>O painel não vê a sua senha. Ao fechar a aba, você sai da conta.</li></ul>${aviso}
    <button class="botao botao--principal" type="button" id="entrar-google">Entrar com o Google</button></section>`;
}

const htmlLista = (chamada) => `<h1>Chamada</h1><section class="cartao entrar"><h2>Quem é da turma?</h2>
  <label for="chamada">Cole a lista da chamada, um aluno por linha, na ordem dos números.</label>
  <textarea class="lista-chamada" id="chamada" spellcheck="false">${esc(chamada.map((a) => `${a.numero} ${a.nome}`).join('\n'))}</textarea>
  <p class="suave">O número da linha vira o número da chamada. Se a lista já tiver números, eles são usados. Os nomes ficam só neste computador e no arquivo de backup.</p>
  <p id="aviso-lista" role="alert"></p>
  <div class="botoes"><button class="botao botao--principal" type="button" id="salvar-lista">${chamada.length ? 'Salvar a lista' : 'Criar a lista'}</button>
    ${chamada.length ? '<button class="botao" type="button" id="desistir-lista">Voltar</button>' : ''}</div></section>`;

function htmlEnvio(a) {
  if (!a.enviado_em) return `<span class="suave">${a.soArquivo ? 'Só por arquivo' : 'Ainda não enviou'}</span>`;
  const quando = isoLocal(new Date(a.enviado_em));
  const dias = diferencaDias(quando.slice(0, 10), hoje());
  if (dias > DIAS_DE_ALERTA) return pilula(`Há ${dias} dias`, 'amarelo');
  const texto = quandoFoi(quando);
  return texto[0].toUpperCase() + texto.slice(1);
}

function linha(a, comNuvem) {
  const botao = !comNuvem ? ''
    : ['ligado', 'codigo'].includes(a.estado) ? `<button class="botao" type="button" data-abrir="${a.numero}">${a.estado === 'codigo' ? 'Ver código' : 'Ver celular'}</button>`
      : `<button class="botao" type="button" data-codigo="${a.numero}" ${a.termo ? '' : 'disabled title="Marque o termo assinado primeiro"'}>Gerar código</button>`;
  const validade = a.estado === 'codigo' ? `<br><span class="suave motivos">vale por mais ${a.diasDoCodigo} ${a.diasDoCodigo === 1 ? 'dia' : 'dias'}</span>` : '';
  return `<tr><td class="num">${a.numero}</td><td class="c-nome"><button class="link-aluno" type="button" data-aluno="${a.numero}">${esc(a.nome)}</button></td>
    <td class="c-termo"><label class="marca-termo"><input type="checkbox" id="termo-${a.numero}" data-termo="${a.numero}" aria-label="Termo assinado de ${esc(a.nome)}" ${a.termo ? 'checked' : ''}></label></td>
    <td class="c-celular">${pilula(...ESTADO[a.estado])}${validade}</td><td class="c-envio">${htmlEnvio(a)}</td><td>${botao}</td></tr>`;
}

function htmlTurma(alunos, conferir, avisos) {
  const comNuvem = nuvemExiste();
  const falta = alunos.filter(precisaDeCodigo).length;
  const lista = alunos.filter(FILTROS[filtro][1]);
  const filtros = Object.entries(FILTROS).map(([k, [nome, f]]) => `<button class="botao" type="button" data-filtro="${k}" aria-pressed="${k === filtro}">${nome} ${alunos.filter(f).length}</button>`).join('');
  return `<h1>Chamada</h1>${avisos.recado}<div id="faixa"></div>${avisos.lembrete}
    ${comNuvem ? '' : '<section class="cartao recebido"><div><strong>A nuvem ainda não está ligada</strong><p class="suave">Você já pode montar a lista e marcar os termos. Os códigos aparecem quando os projetos do Firebase existirem.</p></div></section>'}
    <section class="cartao"><div class="acoes-turma"><div class="filtro-turma" role="group" aria-label="Mostrar">${filtros}</div>
      ${comNuvem ? `<button class="botao botao--principal" type="button" id="gerar-todos" ${falta ? '' : 'disabled'}>${falta ? `Gerar códigos de quem falta (${falta})` : 'Ninguém espera código'}</button>` : ''}</div>
      <p id="aviso-turma" role="alert"></p>
      ${lista.length ? `<table class="tabela turma"><thead><tr><th class="num">Nº</th><th>Aluno</th><th>Termo</th><th>Celular</th><th>Último envio</th><th></th></tr></thead>
        <tbody>${lista.map((a) => linha(a, comNuvem)).join('')}</tbody></table>` : '<p class="suave">Ninguém nesta situação.</p>'}
      <p class="suave">Marque "Termo" só depois de receber o termo assinado pelo responsável. Toque no nome para ver o aluno ou apagar os dados dele. <button class="link-aluno" type="button" id="mudar-lista">Mudar a lista</button></p></section>
    ${conferir.length ? `<section class="cartao conferir"><h2>Respostas para conferir</h2>
      ${conferir.map((c) => `<p>${pilula(c.respostas.length === 1 ? '1 resposta' : `${c.respostas.length} respostas`, 'amarelo')} <button class="link-aluno" type="button" data-conferir="${esc(c.ra)}">${esc(c.nome)}</button></p>`).join('')}
      <p>O celular marcou como certas, mas o gabarito diz que não. Aqui já contam como erradas.</p>
      <p class="suave">É só uma pista. Pode ser um app desatualizado. Vale conversar com o aluno.</p></section>` : ''}`;
}

async function lerTurma() {
  const [chamada, nuvem, recebidos] = await Promise.all([repo.lerChamada(), repo.lerNuvemTurma(), repo.lerRecebidos()]);
  return situacaoDaTurma(chamada, nuvem, recebidos);
}

// O aluno que esqueceu a senha costuma avisar na hora da aula: a dobra fica logo abaixo do título.
// Quando a tela se refaz (chegou envio da nuvem, termo marcado), o cartão é o mesmo: o código gerado e o que se digita ficam.
function desenhar(el, html) {
  const cartao = el.querySelector('#cartao-senha-esquecida') ?? cartaoSenhaEsquecida();
  const foco = cartao.contains(document.activeElement) ? document.activeElement : null;
  el.innerHTML = html;
  el.querySelector('h1').after(cartao);
  foco?.focus();
}

export async function renderizar(el, recado = '') {
  const redesenhar = () => renderizar(el);
  const terminou = async (frase) => { await renderizar(el, esc(frase)); el.querySelector('#recado')?.focus(); };
  if (nuvemExiste() && !entrou()) {
    desenhar(el, htmlEntrar());
    el.querySelector('#entrar-google').onclick = () => irParaGoogle();
    await montarAvisos(el); // os avisos que vieram por arquivo aparecem mesmo sem entrar
    return;
  }
  const alunos = await lerTurma();
  if (!alunos.length) { telaLista(el, alunos, redesenhar); await montarAvisos(el); return; }
  const [conferir, lembrete] = await Promise.all([repo.respostasParaConferir(), htmlLembrete()]);
  desenhar(el, htmlTurma(alunos, conferir, { recado: htmlRecado(recado), lembrete }));
  await montarFaixa(el.querySelector('#faixa'), redesenhar);
  await montarAvisos(el);
  // Da tela Hoje ("avisos de erro"): desce até o cartão quando a tela entrar na página.
  if (parametros().get('ver') === 'avisos') setTimeout(() => el.querySelector('#avisos-erro')?.scrollIntoView({ block: 'start' }));
  const achar = (n) => alunos.find((a) => a.numero === Number(n));
  const tentar = async (acao) => { const erro = await acao(); if (!erro) await redesenhar(); return erro; };
  const avisar = (texto) => { el.querySelector('#aviso-turma').textContent = texto ?? ''; };

  async function gerar(numeros, botao) {
    botao.disabled = true;
    const erro = await gerarCodigos(numeros);
    if (erro) { botao.disabled = false; avisar(erro); return; }
    await redesenhar();
    const prontos = (await lerTurma()).filter((a) => numeros.includes(a.numero) && a.estado === 'codigo');
    if (!prontos.length) avisar('Não foi preciso gerar código: o celular já está ligado.');
    else if (numeros.length > 1) janelaCodigos(prontos); else janelaCodigo(prontos[0], () => tentar(() => cancelarCodigo(prontos[0].numero)));
  }

  const verAluno = async (a) => janelaAluno(a, await dadosDoAluno(a.numero), {
    desligar: (celular) => tentar(() => desligar(a.numero, celular)), apagar: () => pedirParaApagar(a, terminou) });

  el.onclick = async (e) => {
    const b = e.target.closest('button');
    if (!b) return;
    if (b.dataset.filtro) { filtro = b.dataset.filtro; await redesenhar(); el.querySelector(`[data-filtro="${filtro}"]`).focus(); }
    else if (b.dataset.aluno) await verAluno(achar(b.dataset.aluno));
    else if (b.id === 'baixar-copia') await terminou(await copiarAgora());
    else if (b.id === 'mudar-lista') telaLista(el, alunos, redesenhar);
    else if (b.id === 'gerar-todos') await gerar(alunos.filter(precisaDeCodigo).map((a) => a.numero), b);
    else if (b.dataset.codigo) await gerar([Number(b.dataset.codigo)], b);
    else if (b.dataset.conferir) janelaConferir(conferir.find((c) => c.ra === b.dataset.conferir), new Map((await carregarConteudo()).questoes.map((q) => [q.id, q])));
    else if (b.dataset.abrir) {
      const a = achar(b.dataset.abrir);
      if (a.estado === 'codigo') janelaCodigo(a, () => tentar(() => cancelarCodigo(a.numero)));
      else await verAluno(a);
    }
  };
  el.onchange = async (e) => {
    const a = achar(e.target.dataset.termo);
    if (!a) return;
    if (!e.target.checked && a.estado !== 'sem') {
      if (!confirm(`Sem o termo, ${a.nome} não pode usar a nuvem: o código é cancelado e o celular é desligado. Continuar?`)) { e.target.checked = true; return; }
      const erro = await desligar(a.numero);
      if (erro) { e.target.checked = true; avisar(erro); return; }
    }
    await repo.marcarTermo(a.numero, e.target.checked);
    await redesenhar();
    el.querySelector(`#termo-${a.numero}`)?.focus();
  };

  const volta = tomarRetomada('turma'); // voltou do Google para terminar de apagar
  if (volta && achar(volta.apagar)) pedirParaApagar(achar(volta.apagar), terminou, volta.volta);
}

function telaLista(el, alunos, voltar) {
  desenhar(el, htmlLista(alunos));
  el.onclick = async (e) => {
    if (e.target.id === 'desistir-lista') { await voltar(); return; }
    if (e.target.id !== 'salvar-lista') return;
    const lida = lerLista(el.querySelector('#chamada').value);
    const emUso = new Set(alunos.filter((a) => a.estado !== 'sem' || a.enviado_em || a.soArquivo).map((a) => a.numero));
    const r = lida.erro ? lida : juntarLista(alunos, lida.alunos, emUso);
    if (r.erro) { el.querySelector('#aviso-lista').textContent = r.erro; return; }
    if (r.confirmar && !confirm(r.confirmar)) return;
    await repo.salvarChamada(r.alunos);
    await voltar();
  };
}
