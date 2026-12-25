// Perfil (V6.7): brasão do nível, "Seu céu" (miniatura do mapa), estatísticas, conquistas em selos (as que faltam
// em silhueta, com a dica de como ganhar) e exportação (download, compartilhar ou copiar JSON).
// P2a (repaginação): caderno e estudo saíram para as abas Praticar e Estudar; a Loja virou cartão aqui.

import { resumoPerfil, resumoMapa } from '../motor/resumos.js';
import { brasao, selo } from './brasoes.js';
import { htmlCeuMini } from './ceu-mapa.js';
import { abrirExportacao } from './exportar.js';
import { esc, toast, formatarNumero } from './comum.js';
import { formatarDiaBr } from '../util/datas.js';
import { ICONES } from './icones.js';
import { cartaoSobre } from './sobre.js';
import { nomeDoNivel } from './visual.js';
import { avatar } from './avatares.js';
import { GRUPOS_BADGES } from '../motor/gamification.js';
import { htmlSelos, ligarSelos } from './selos.js';
import { bloco } from './blocos-aba.js';
import { obterLoja } from '../db/loja-repo.js';
import { avatarAtual } from '../motor/loja.js';
import { htmlTrofeu } from './chefao-svg.js';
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

function seloHtml(b, streak) {
  const dias = Number(String(b.id).startsWith('streak_') ? String(b.id).slice(7) : 0);
  const falta = !b.conquistada && dias && streak > 0 ? `<span class="suave">Faltam ${dias - streak} dia${dias - streak === 1 ? '' : 's'}</span>` : '';
  if (!b.conquistada) {
    // As que faltam: só o nome à vista; "Como ganhar" abre ao tocar.
    return `<details class="badge selo selo--falta" data-badge="${b.id}">
      <summary>${selo(false)}<strong>${esc(b.titulo)}</strong></summary>
      <span>Como ganhar: ${esc(b.descricao)}</span>${falta}
    </details>`;
  }
  return `
    <div class="badge selo badge--conquistada" data-badge="${b.id}">
      ${selo(true)}<strong>${esc(b.titulo)}</strong>
      <span>${esc(b.descricao)}</span>
      <span class="suave">${formatarDiaBr(b.conquistada_em)}</span>
    </div>`;
}

// Conquistas em grupos (P5e): constância, superação e habilidades/prática.
function badgesHtml(badges, streak) {
  const porId = new Map(badges.map((b) => [b.id, b]));
  return GRUPOS_BADGES.map((g) => {
    const lista = g.ids.map((id) => porId.get(id)).filter(Boolean);
    return `<section class="grupo-badges" data-grupo="${g.id}">
      <h3>${esc(g.titulo)} <span class="pequeno suave">${esc(g.legenda)}</span></h3>
      <div class="badges">${lista.map((b) => seloHtml(b, streak)).join('')}</div>
    </section>`;
  }).join('');
}

export async function render(container, params, ctx) {
  const [r, mapa, loja, par, ganhos] = await Promise.all([resumoPerfil(), resumoMapa(), obterLoja(), htmlPar(), acessoriosGanhos()]);
  const acessorios = await htmlAcessorios(ganhos);
  const nome = nomeDoNivel(r.nivel.nivel);
  const ultima = r.exportacao.ultima_exportacao;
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
        <div class="nivel-perfil">${brasao(r.nivel.nivel, nome)}
          <div class="pilha-sm">
            <strong class="nivel-perfil__nome">${nome} · nível ${r.nivel.nivel}</strong>
            <div class="barra-progresso" aria-hidden="true"><span style="width:${r.nivel.percentual}%"></span></div>
            <span class="pequeno">${r.nivel.faltam ? `Faltam ${formatarNumero(r.nivel.faltam)} XP para o nível ${r.nivel.nivel + 1}` : 'Nível máximo!'}</span>
            <span class="pequeno suave">${formatarNumero(r.progresso.xp_total)} XP · ${formatarNumero(r.progresso.moedas)} moedas</span>
          </div>
        </div>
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

      <section class="card pilha-sm">
        <h2>Enviar progresso ao professor</h2>
        <p class="pequeno suave">${ultima
    ? `Última exportação: ${formatarDiaBr(ultima)} (${r.exportacao.total_exportacoes} no total).`
    : 'Você ainda não exportou nenhuma vez.'}</p>
        <div class="linha"><button class="botao" id="exportar">Exportar progresso</button>
          <button class="botao botao--secundario" id="copiar-link-rel">Enviar link (WhatsApp)</button></div>
      </section>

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
          <div class="trofeu-card ${t.conquistado ? 'trofeu-card--ganho' : 'trofeu-card--falta'}" data-bimestre="${t.bimestre}">
            <div class="trofeu-card__vitrine">${htmlTrofeu(t.bimestre, t.conquistado)}</div>
            <span class="trofeu-card__etiqueta">${t.sub}</span>
            <strong>${esc(t.nome)}</strong>
            <small>${t.conquistado ? `Ganho em ${formatarDiaBr(t.data)}` : 'Vença o chefão'}</small>
          </div>`).join('')}</div>
      </details>

      ${par.concluidos}

      ${htmlSelos(r.selos)}

      <details class="pilha-sm grade-2__inteiro secao-aberta" id="sec-conquistas" ${abertas}>
        <summary><h2>Conquistas (${r.badges.filter((b) => b.conquistada).length} de ${r.badges.length})</h2></summary>
        ${badgesHtml(r.badges, r.progresso.streak_atual || 0)}
      </details>

      ${htmlAlunos()}

      ${cartaoSobre()}
    </div>`;

  const recarregar = () => render(container, [], ctx);
  ligarAlunos(container, r.perfil.nome);
  ligarSelos(container, r.selos);
  ligarAcessorios(container, ganhos);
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
  if (params[0] === 'trofeus') { // "Ver no Perfil" do Resultado do chefão
    const sec = container.querySelector('#sec-trofeus');
    sec.open = true;
    setTimeout(() => sec.scrollIntoView({ block: 'center' }), 50); // depois de o router voltar ao topo
  }
}
