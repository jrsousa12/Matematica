// Perfil (V6.7): brasão do nível, "Seu céu" (miniatura do mapa), estatísticas, conquistas (conquistas.js)
// e exportação (download, compartilhar ou copiar JSON).
// P2a (repaginação): caderno e estudo saíram para as abas Praticar e Estudar; a Loja virou cartão aqui.

import { resumoPerfil, resumoMapa } from '../motor/resumos.js';
import { htmlBrasao, ligarBrasao } from './perfil-brasao.js';
import { htmlCeuMini } from './ceu-mapa.js';
import { abrirExportacao } from './exportar.js';
import { esc, toast, formatarNumero } from './comum.js';
import { formatarDiaBr } from '../util/datas.js';
import { ICONES } from './icones.js';
import { cartaoSobre } from './sobre.js';
import { nomeDoNivel } from './visual.js';
import { avatar } from './avatares.js';
import { contagensDasConquistas } from '../db/conquistas-repo.js';
import { htmlConquistas, ligarConquistas } from './conquistas.js';
import { htmlSelos, ligarSelos } from './selos.js';
import { bloco } from './blocos-aba.js';
import { obterLoja } from '../db/loja-repo.js';
import { avatarAtual } from '../motor/loja.js';
import { htmlTrofeu } from './chefao-svg.js';
import { abrirTrofeu } from './trofeu-tela.js';
import { chaveDoAluno } from '../util/aluno-ativo.js';

// Seções longas do Perfil abertas só na primeira visita (P7b-2); depois, fechadas até o aluno abrir.
const CHAVE_SECOES = chaveDoAluno('mat9_perfil_secoes');
function primeiraVisita() {
  try { if (localStorage.getItem(CHAVE_SECOES)) return false; localStorage.setItem(CHAVE_SECOES, '1'); } catch { /* sem armazenamento */ }
  return true;
}
import { gerarLinkRelatorio } from '../motor/tarefas-link.js';
import { hoje } from '../util/datas.js';
import { htmlPar } from './perfil-par.js';
import { acessoriosGanhos } from '../db/bau-repo.js';
import { htmlAcessorios, ligarAcessorios } from './perfil-acessorios.js';
import { htmlAlunos, ligarAlunos } from './perfil-alunos.js';
import { htmlEnvio, ligarEnvio } from './perfil-nuvem.js';

export async function render(container, params, ctx) {
  const [r, mapa, loja, par, ganhos, contagens] = await Promise.all([resumoPerfil(), resumoMapa(), obterLoja(), htmlPar(), acessoriosGanhos(), contagensDasConquistas()]);
  const acessorios = await htmlAcessorios(ganhos);
  const nome = nomeDoNivel(r.nivel.nivel);
  const envio = await htmlEnvio(r.exportacao);
  const abertas = primeiraVisita() ? 'open' : '';
  container.innerHTML = `
    <div class="pilha grade-2">
      <section class="card pilha-sm">
        <div class="linha-titulo">
          <div class="linha-nome"><a class="avatar-perfil" href="#/loja" aria-label="Trocar o símbolo, na Loja">${avatar(avatarAtual(loja))}</a>
            <h1>${esc(r.perfil.nome)}</h1></div>
          <a class="botao botao--secundario botao--compacto botao--icone" href="#/configuracoes"
            aria-label="Configurações">${ICONES.engrenagem}</a>
        </div>
        <p class="pequeno suave">Turma ${esc(r.perfil.turma_codigo)}</p>
        ${htmlBrasao(r.nivel, nome, `${formatarNumero(r.progresso.xp_total)} XP · ${formatarNumero(r.progresso.moedas)} moedas`)}
      </section>

      ${acessorios}

      ${par.cartao}

      <section class="card pilha-sm">
        <h2>Seu céu</h2>
        ${htmlCeuMini(mapa.bimestres)}
        <a class="botao botao--secundario botao--compacto" href="#/mapa">Ver o mapa</a>
      </section>

      ${bloco({ href: '#/loja', icone: 'loja', cor: 'amarelo', titulo: 'Loja', id: 'bloco-loja',
    texto: `${formatarNumero(r.progresso.moedas)} moedas para símbolos, temas e dicas` })}

      <section class="card pilha-sm">
        <h2>Álbum de figurinhas</h2>
        <p class="pequeno suave">${r.album.coladas} de ${r.album.total} figurinhas coladas (1 por habilidade com medalha).</p>
        <div class="linha"><a class="botao botao--secundario botao--compacto" href="#/album">Álbum</a>
          <a class="botao botao--secundario botao--compacto" href="#/cartas">Cartas</a>
          <a class="botao botao--secundario botao--compacto" href="#/ranking">Recordes</a></div>
      </section>

      ${envio}

      <section class="card pilha-sm">
        <h2>Estatísticas</h2>
        <div class="indicadores indicadores--pares">
          <div class="indicador"><strong>${r.estatisticas.questoes}</strong><span class="pequeno">${r.estatisticas.questoes === 1 ? 'questão' : 'questões'}</span></div>
          <div class="indicador"><strong>${r.estatisticas.percentual === null ? '-' : `${r.estatisticas.percentual}%`}</strong>
            <span class="pequeno">de acerto</span></div>
          <div class="indicador"><strong>${r.estatisticas.missoes}</strong><span class="pequeno">${r.estatisticas.missoes === 1 ? 'missão' : 'missões'}</span></div>
          <div class="indicador"><strong>${r.estatisticas.dominadas}</strong><span class="pequeno">${r.estatisticas.dominadas === 1 ? 'dominada' : 'dominadas'}</span></div>
        </div>
        <p class="pequeno suave">Maior sequência: ${r.progresso.streak_recorde} ${r.progresso.streak_recorde === 1 ? 'dia' : 'dias'} ·
          Desafios feitos: ${r.estatisticas.desafios}</p>
      </section>

      <details class="pilha-sm grade-2__inteiro secao-aberta" id="sec-trofeus" ${abertas}>
        <summary><h2>Troféus dos bimestres (${r.trofeus.filter((t) => t.conquistado).length} de ${r.trofeus.length})</h2></summary>
        <div class="trofeus-grade">${r.trofeus.map((t) => `
          <button type="button" class="trofeu-card ${t.conquistado ? 'trofeu-card--ganho' : 'trofeu-card--falta'}" data-bimestre="${t.bimestre}">
            <div class="trofeu-card__vitrine">${htmlTrofeu(t.bimestre, t.conquistado)}</div>
            <span class="trofeu-card__etiqueta">${t.sub}</span>
            <strong>${esc(t.nome)}</strong>
            <small>${t.conquistado ? `Ganho em ${formatarDiaBr(t.data)}` : 'Vença o chefão'}</small>
            <span class="ver" aria-hidden="true">Ver</span>
          </button>`).join('')}</div>
      </details>

      ${par.concluidos}

      ${htmlSelos(r.selos)}

      ${htmlConquistas(r.badges, contagens, abertas)}

      ${htmlAlunos()}

      ${cartaoSobre()}
    </div>`;

  const recarregar = () => render(container, [], ctx);
  ligarAlunos(container, r.perfil.nome);
  ligarSelos(container, r.selos);
  ligarConquistas(container, r.badges, contagens);
  ligarBrasao(container, r.nivel, nome);
  container.querySelectorAll('.trofeu-card').forEach((b, i) => b.addEventListener('click', () => abrirTrofeu(r.trofeus[i])));
  ligarAcessorios(container, ganhos);
  ligarEnvio(container);
  container.querySelector('#exportar').addEventListener('click', () => abrirExportacao(recarregar));
  container.querySelector('#copiar-link-rel')?.addEventListener('click', async () => {
    const link = gerarLinkRelatorio({ nome: r.perfil.nome, turma: r.perfil.turma_codigo, xp: r.progresso.xp_total,
      questoes: r.estatisticas.questoes, acertos: Math.round((r.estatisticas.percentual || 0) * r.estatisticas.questoes / 100),
      streak: r.progresso.streak_atual, dia: hoje() });
    try { await navigator.clipboard.writeText(link); toast('Link copiado para enviar ao professor.'); }
    catch { toast(link); }
  });
  if (params[0] === 'exportar') {
    history.replaceState(null, '', '#/perfil');
    abrirExportacao(recarregar);
  }
  if (params[0] === 'trofeus' && !ctx.voltando) { // "Ver no Perfil" do Resultado do chefão
    const sec = container.querySelector('#sec-trofeus');
    sec.open = true;
    setTimeout(() => sec.scrollIntoView({ block: 'center' }), 50); // depois de o router voltar ao topo
  }
}
