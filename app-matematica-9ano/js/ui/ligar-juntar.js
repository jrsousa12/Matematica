// Depois de ligar o celular (Firebase N4, prévia aprovada em materiais/pranchas-dois-celulares/): traz o que já está com
// o professor, junta com o que há aqui e mostra a conta. No celular novo, pede o nome, que não vai para a nuvem.
import { esc, formatarNumero } from './comum.js';
import { ICONES } from './icones.js';
import { cabeca } from './ligar.js';
import { nomesDoVinculo } from '../motor/nuvem.js';
import { turmaConfigurada, validarCadastro } from '../motor/cadastro.js';
import { lerNuvem } from '../db/nuvem-repo.js';
import { lerAlunos, sincronizarNome } from '../db/alunos-aparelho.js';
import { NUMERO_ATIVO } from '../util/aluno-ativo.js';
import { buscarProgresso, enviar, enviarDepois, juntarProgresso } from '../nuvem/envio.js';

const fim = (astro, titulo, texto, corpo) => `<div class="ligar__fim"><span class="ligar__astro">${astro}</span>
  <h1 tabindex="-1">${titulo}</h1><p>${texto}</p></div><section class="card pilha-sm">${corpo}</section>`;
const SEGUIR = '<a class="botao" href="#/home">Continuar estudando</a>';

// mostrar(pose, html) e container vêm de ligar.js. novo: { aoCadastrar } quando o celular ainda não tem cadastro.
export async function trazerProgresso({ mostrar, container, navegar, novo }) {
  const denovo = () => trazerProgresso({ mostrar, container, navegar, novo });

  async function parou(motivo) {
    if (motivo === 'desligado') { if (container.isConnected) navegar(novo ? 'onboarding' : 'perfil'); return; }
    await mostrar('duvida', (astro) => `${cabeca(astro, { titulo: navigator.onLine === false ? 'A internet caiu no meio' : 'Não deu para trazer agora', frase: 'Nada se perdeu.' })}
      <section class="card pilha-sm"><p>Seu progresso está guardado com o professor. O celular já está ligado, e o código não é mais necessário.</p>
        <button class="botao" type="button" id="continuar-trazendo">Continuar agora</button>
        <p class="pequeno suave">Se preferir, feche o app e tente de novo depois, com internet.</p></section>`);
    container.querySelector('#continuar-trazendo').addEventListener('click', denovo);
  }

  // Nada na nuvem: é a primeira vez deste aluno, e o que está aqui é enviado.
  async function primeiraVez() {
    if (novo) { await novo.aoCadastrar(); return; }
    const foi = (await enviar()) === 'em_dia';
    const { turma, aluno } = nomesDoVinculo(await lerNuvem());
    await mostrar('comemorando', (astro) => fim(astro, 'Celular ligado!', `Turma ${esc(turma)}, ${esc(aluno)}`, `<ul class="ligar__lista">
      <li>${ICONES.certo}<span>${foi ? 'O que você já estudou foi enviado.' : 'O que você já estudou vai assim que a internet deixar.'}</span></li>
      <li>${ICONES.raio}<span>Daqui para a frente, vai sozinho quando você termina uma missão.</span></li></ul>
      <a class="botao" href="#/perfil">Voltar ao Perfil</a>`));
  }

  async function juntar(perfilNovo) {
    const r = await juntarProgresso(perfilNovo);
    if (!r.ok) { await parou(r.motivo); return; }
    enviarDepois();
    const { xp, nivel, dias } = r.agora;
    if (r.daqui) {
      await mostrar('comemorando', (astro) => fim(astro, 'Juntei o seu estudo!', 'Nada foi perdido nem contado duas vezes.', `<ul class="juntar__conta">
        <li><span>Estava com o professor</span><b>${formatarNumero(r.nuvem)} XP</b></li><li><span>Estava neste celular</span><b>${formatarNumero(r.daqui)} XP</b></li>
        <li><span>Agora você tem</span><b>${formatarNumero(xp)} XP</b></li></ul>
        <p class="pequeno suave">Moedas foram somadas. Medalhas, selos e cartas dos dois celulares ficaram com você.</p>${SEGUIR}`));
      return;
    }
    await mostrar('comemorando', (astro) => fim(astro, 'Seu progresso voltou!', 'Você continua de onde parou.', `<div class="juntar__volta">
      <div><strong>${formatarNumero(xp)}</strong>XP</div><div><strong>${nivel}</strong>nível</div><div><strong>${dias}</strong>${dias === 1 ? 'dia' : 'dias'}</div></div>
      <ul class="ligar__lista"><li>${ICONES.certo}<span>Voltaram também medalhas, selos, cartas, moedas e as compras da Loja.</span></li>
      <li>${ICONES.raio}<span>O outro celular continua funcionando. O que você estudar em um aparece no outro.</span></li></ul>${SEGUIR}`));
  }

  async function pedirNome() {
    const daLista = lerAlunos().find((a) => a.n === NUMERO_ATIVO); // celular compartilhado: o nome já foi digitado
    await mostrar('acenando', (astro) => `${cabeca(astro, { titulo: 'Como você se chama?', frase: 'Seu nome fica só neste celular.' })}
      <form class="card pilha-sm" id="form-nome" novalidate><div class="campo"><label for="nome">Seu nome</label>
        <input id="nome" name="nome" autocomplete="name" value="${esc(daLista?.nome)}" required><span class="erro-campo" data-erro="nome" role="alert"></span></div>
        <label class="caixa-check"><input type="checkbox" name="aceite"><span>Li o aviso de privacidade e meu responsável assinou o termo de autorização.</span></label>
        <span class="erro-campo" data-erro="aceite" role="alert"></span>
        <button class="botao" type="submit">Continuar</button></form>`);
    const form = container.querySelector('#form-nome');
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      const turma = await turmaConfigurada();
      const v = validarCadastro({ nome: form.nome.value, aceite: form.aceite.checked }, turma.codigo);
      form.querySelectorAll('[data-erro]').forEach((el) => { el.textContent = v.erros[el.dataset.erro] || ''; });
      if (!v.valido) return;
      form.querySelector('button').disabled = true;
      sincronizarNome(v.dados.nome);
      await juntar({ nome: v.dados.nome, ra: v.dados.ra, turma_codigo: turma.codigo, criado_em: null });
    });
  }

  await mostrar('apontando', (astro) => `${cabeca(astro, { titulo: 'Trazendo o seu progresso', frase: 'Não feche o app agora.' })}
    <section class="card pilha-sm"><p role="status" id="dias-trazidos"><strong>Procurando…</strong></p><div class="juntar__barra" aria-hidden="true"><i></i></div>
      <p class="pequeno suave">Se a internet cair, ele continua depois de onde parou.</p></section>`);
  buscar(); // sem esperar: a tela de abertura do app sai da frente e a barra aparece

  async function buscar() {
    const r = await buscarProgresso((feitos, total) => {
      const texto = container.querySelector('#dias-trazidos strong');
      if (!texto || !total) return;
      texto.textContent = `${feitos} de ${total} ${total === 1 ? 'dia' : 'dias'} de estudo`;
      container.querySelector('.juntar__barra i').style.setProperty('--p', `${Math.round((feitos / total) * 100)}%`);
    });
    if (!r.ok) await parou(r.motivo);
    else if (!r.tinha) await primeiraVez();
    else if (novo) await pedirNome();
    else await juntar(null);
  }
}
