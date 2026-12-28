// "Ligar ao professor" (Firebase N2, prévia aprovada em materiais/pranchas-codigo/): digitar o código, conferir se é o
// aluno certo e ligar. O código só é gasto no "Sim, sou eu". Depois de ligar, ligar-juntar.js traz o progresso (N4).
// Também abre dentro do cadastro, no celular novo: aí vem "novo", com aoVoltar e aoCadastrar (onboarding.js).
import { esc } from './comum.js';
import { ICONES } from './icones.js';
import { carregarPose, htmlMascote } from './mascote.js';
import { limparCodigo, agruparCodigo, acharCodigo, conferirCodigo, nomesDoVinculo } from '../motor/nuvem.js';
import { abrirCodigo, ligarCelular, situacaoDoEnvio } from '../nuvem/envio.js';
import { estudoGuardado } from '../db/juntar-repo.js';
import { trazerProgresso } from './ligar-juntar.js';
import { formatarNumero } from './comum.js';

const ERROS = {
  recusado: { pose: 'duvida', titulo: 'Esse código não abriu', frase: 'Vamos conferir juntos.',
    texto: 'Veja se digitou tudo certo. Se estiver igual ao papel, ele já foi usado ou venceu: peça outro ao professor.' },
  semInternet: { pose: 'duvida', titulo: 'Sem internet agora', frase: 'Seu código continua valendo.', calmo: true,
    texto: 'Para ligar, o celular precisa de internet só desta vez. Conecte e toque em Continuar.' },
  rede: { pose: 'duvida', titulo: 'Não deu para ligar agora', frase: 'Guarde o seu código.', calmo: true,
    texto: 'O serviço não respondeu. Espere um pouco e toque em Continuar.' }
};
const INICIO = { pose: 'apontando', titulo: 'Digite o seu código', frase: 'Ele vale uma vez só e é só seu.' };

const VAI = `<section class="card pilha-sm"><h2>O que vai para o professor</h2><ul class="ligar__lista">
  <li>${ICONES.certo}<span>Suas respostas, seus XP e seus dias de estudo.</span></li>
  <li>${ICONES.certo}<span>O que você escreve nas atividades abertas.</span></li>
  <li>${ICONES.escudo}<span><strong>Seu nome não vai.</strong> Só a turma e o seu número da chamada.</span></li></ul></section>`;

export const cabeca = (astro, { titulo, frase }) => `<div class="ligar__topo"><span class="ligar__astro">${astro}</span>
  <div><h1 tabindex="-1">${titulo}</h1><p>${frase}</p></div></div>`;

const botaoOcupado = (botao, texto) => { botao.disabled = true; botao.innerHTML = `<span class="ligar__gira" aria-hidden="true"></span>${texto}`; };

export async function render(container, params, { navegar, novo = null }) {
  const { estado, recebido } = await situacaoDoEnvio();
  let codigo = '';
  ['duvida', 'acenando', 'comemorando'].forEach(carregarPose); // lidas já, para a tela "Sem internet" sair com o astronauta

  const seguir = () => trazerProgresso({ mostrar, container, navegar, novo });

  async function mostrar(pose, html) {
    const astro = htmlMascote(await carregarPose(pose));
    container.innerHTML = `<div class="pilha ligar${novo ? ' tela-ceu' : ''}">${html(astro)}</div>`;
    window.scrollTo(0, 0);
    container.querySelector('h1').focus({ preventScroll: true });
  }

  async function digitar(erro) {
    const tela = erro || INICIO;
    await mostrar(tela.pose, (astro) => `${cabeca(astro, tela)}
      <form class="card pilha-sm" id="form-ligar" novalidate>
        <div class="campo"><label for="codigo-ligar">Código que o professor passou</label>
          <input class="ligar__codigo" id="codigo-ligar" name="codigo" autocomplete="off" autocapitalize="characters" spellcheck="false"
            placeholder="XXXX-XXXX-XXXX-XXXX" aria-describedby="ajuda-ligar" value="${agruparCodigo(codigo)}"${erro && !erro.calmo ? ' aria-invalid="true"' : ''}>
          <div class="ligar__grupos" aria-hidden="true"><i></i><i></i><i></i><i></i></div></div>
        <p class="pequeno suave" id="ajuda-ligar" role="status"></p>
        ${erro ? `<p class="ligar__erro${erro.calmo ? ' ligar__erro--calmo' : ''}" role="alert">${erro.texto}</p>` : ''}
        <button class="botao" type="submit">Continuar</button></form>${novo ? '<button class="botao botao--secundario" type="button" id="voltar-cadastro">Voltar</button>' : VAI}`);
    container.querySelector('#voltar-cadastro')?.addEventListener('click', () => novo.aoVoltar());
    const form = container.querySelector('#form-ligar');
    const campo = form.codigo;
    const andamento = () => {
      const { completo, ajuda } = conferirCodigo(codigo);
      container.querySelectorAll('.ligar__grupos i').forEach((g, i) => g.style.setProperty('--p', `${Math.max(0, Math.min(4, codigo.length - i * 4)) * 25}%`));
      container.querySelector('#ajuda-ligar').textContent = completo && container.querySelector('.ligar__erro') ? '' : ajuda;
      form.querySelector('button').disabled = !completo;
    };
    campo.addEventListener('input', () => {
      const achado = acharCodigo(campo.value);
      const antes = achado === campo.value ? limparCodigo(campo.value.slice(0, campo.selectionStart)).length : limparCodigo(achado).length;
      codigo = limparCodigo(achado);
      campo.value = agruparCodigo(codigo);
      const lugar = antes + Math.max(0, Math.floor((antes - 1) / 4)); // o cursor pula os traços
      campo.setSelectionRange(lugar, lugar);
      campo.removeAttribute('aria-invalid');
      container.querySelector('.ligar__erro')?.remove();
      andamento();
    });
    form.addEventListener('submit', async (e) => {
      e.preventDefault();
      if (!conferirCodigo(codigo).completo) return;
      campo.readOnly = true;
      botaoOcupado(form.querySelector('button'), 'Conferindo…');
      const r = await abrirCodigo(codigo);
      if (r.ok) await conferir(r); else await falhou(r.motivo);
    });
    andamento();
  }

  const falhou = (motivo) => digitar(motivo === 'rede' && navigator.onLine === false ? ERROS.semInternet : ERROS[motivo]);

  async function conferir(dono) {
    const nomes = nomesDoVinculo(dono);
    const [tipo, ...resto] = nomes.aluno.split(' ');
    const { xp, dias } = await estudoGuardado();
    await mostrar('acenando', (astro) => `${cabeca(astro, { titulo: 'Este é você?', frase: 'Confira antes de ligar.' })}
      <section class="card pilha-sm"><p class="ligar__quem">Turma ${esc(nomes.turma)}<strong>${tipo === 'número' ? 'Número' : 'Código'} ${esc(resto.join(' '))}</strong>${tipo === 'número' ? 'da chamada' : ''}</p>
        ${dias ? `<p class="juntar__tem"><strong>Este celular já tem estudo guardado:</strong> ${formatarNumero(xp)} XP em ${dias} ${dias === 1 ? 'dia' : 'dias'}. Ele vai junto para o seu número.</p>`
    : '<p class="pequeno suave">Se for de outra pessoa, não ligue: o progresso iria para o lugar errado.</p>'}
        <button class="botao" type="button" id="sou-eu">${dias ? 'Sou eu, e o estudo é meu' : 'Sim, sou eu'}</button>
        ${dias ? '<button class="botao botao--secundario" type="button" id="de-outro">O estudo daqui é de outra pessoa</button>' : ''}
        <button class="botao botao--secundario" type="button" id="nao-sou">${dias ? 'Este número não é o meu' : 'Não sou eu'}</button></section>`);
    container.querySelector('#de-outro')?.addEventListener('click', deOutraPessoa);
    container.querySelector('#nao-sou').addEventListener('click', naoSou);
    container.querySelector('#sou-eu').addEventListener('click', async (e) => {
      container.querySelectorAll('#nao-sou, #de-outro').forEach((b) => { b.disabled = true; });
      botaoOcupado(e.currentTarget, 'Ligando…');
      const r = await ligarCelular(codigo, dono);
      if (!r.ok) { await falhou(r.motivo); return; }
      await seguir();
    });
  }

  async function naoSou() {
    await mostrar('duvida', (astro) => `${cabeca(astro, { titulo: 'Tudo bem, nada foi ligado', frase: 'O código continua valendo.' })}
      <section class="card pilha-sm"><p>Devolva este código ao professor e peça o seu.</p>
        <button class="botao" type="button" id="outro-codigo">Digitar outro código</button>
        ${novo ? '' : '<a class="botao botao--secundario" href="#/perfil">Voltar ao Perfil</a>'}</section>`);
    container.querySelector('#outro-codigo').addEventListener('click', () => { codigo = ''; digitar(); });
  }

  // O estudo do irmão fica no espaço dele: o código ainda não foi gasto e vale no espaço novo (celular compartilhado).
  async function deOutraPessoa() {
    await mostrar('duvida', (astro) => `${cabeca(astro, { titulo: 'Tudo bem, nada foi misturado', frase: 'O código continua valendo.' })}
      <section class="card pilha-sm"><p>Crie um espaço só seu neste celular e digite o código lá. O estudo da outra pessoa fica guardado no espaço dela.</p>
        <a class="botao" href="#/adicionar-aluno">Criar o meu espaço</a>
        <button class="botao botao--secundario" type="button" id="voltar-codigo">Voltar</button></section>`);
    container.querySelector('#voltar-codigo').addEventListener('click', () => digitar());
  }

  if (estado === 'ligado' && (novo || recebido === false)) await seguir(); // ligou, mas a internet caiu antes de trazer tudo
  else if (['login', 'desligado'].includes(estado)) await digitar();
  else navegar('perfil');
}
