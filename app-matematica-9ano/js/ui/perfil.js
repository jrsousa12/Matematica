// Perfil (V6.7): brasão do nível, "Seu céu" (miniatura do mapa), estatísticas, conquistas em selos (as que faltam
// em silhueta, com a dica de como ganhar) e exportação (download, compartilhar ou copiar JSON).
// P2a (repaginação): caderno e estudo saíram para as abas Praticar e Estudar; a Loja virou cartão aqui.

import { resumoPerfil, resumoMapa } from '../motor/resumos.js';
import { brasao, selo } from './brasoes.js';
import { htmlCeuMini } from './ceu-mapa.js';
import * as snap from '../export/snapshot.js';
import { esc, abrirModal, toast, formatarNumero } from './comum.js';
import { formatarDiaBr } from '../util/datas.js';
import { ICONES } from './icones.js';
import { cartaoSobre } from './sobre.js';
import { nomeDoNivel } from './visual.js';
import { avatar } from './avatares.js';
import { GRUPOS_BADGES } from '../motor/gamification.js';
import { bloco } from './blocos-aba.js';
import { obterLoja } from '../db/loja-repo.js';
import { avatarAtual } from '../motor/loja.js';
import { svgTrofeu } from './chefao-svg.js';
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

async function abrirExportacao(aoConcluir) {
  const snapshot = await snap.gerarSnapshot();
  const nome = snap.nomeArquivo(snapshot);
  const compartilhavel = snap.podeCompartilhar(snapshot);
  let registrado = false;
  const registrar = async (meio) => {
    if (registrado) return;
    registrado = true;
    await snap.confirmarExportacao(snapshot, meio);
  };

  const { el, fechar } = abrirModal(`
    <h2>Exportar progresso</h2>
    <p class="pequeno">Arquivo: <strong>${esc(nome)}</strong></p>
    <p class="pequeno suave">Entregue este arquivo ao professor (por exemplo, pelo WhatsApp da turma
      ou pelo cabo USB na sexta-feira).</p>
    ${compartilhavel ? '<button class="botao" data-acao="compartilhar">Enviar arquivo</button>' : ''}
    <button class="botao ${compartilhavel ? 'botao--secundario' : ''}" data-acao="baixar">Baixar arquivo</button>
    <button class="botao botao--fantasma" data-acao="mostrar">Não baixou? Mostrar o texto do arquivo</button>
    <div class="campo oculto" id="area-json">
      <label for="json-exportado">Copie o texto abaixo e envie ao professor</label>
      <textarea id="json-exportado" readonly>${esc(snap.serializar(snapshot))}</textarea>
      <button class="botao" data-acao="copiar">Copiar JSON</button>
    </div>
    <button class="botao botao--fantasma" data-acao="fechar">Fechar</button>`, { aoFechar: aoConcluir });

  el.addEventListener('click', async (e) => {
    const acao = e.target.closest('[data-acao]')?.dataset.acao;
    if (!acao) return;
    if (acao === 'fechar') fechar();
    if (acao === 'baixar') {
      if (snap.baixar(snapshot)) {
        await registrar('download');
        toast('Download iniciado. Confira a pasta Downloads.');
      } else {
        el.querySelector('#area-json').classList.remove('oculto');
        toast('Não foi possível baixar. Use o botão Copiar JSON.');
      }
    }
    if (acao === 'compartilhar') {
      try {
        await snap.compartilhar(snapshot);
        await registrar('compartilhar');
        toast('Arquivo enviado.');
      } catch (erro) {
        if (erro && erro.name !== 'AbortError') el.querySelector('#area-json').classList.remove('oculto');
      }
    }
    if (acao === 'mostrar') el.querySelector('#area-json').classList.remove('oculto');
    if (acao === 'copiar') {
      const area = el.querySelector('#json-exportado');
      const ok = await snap.copiarTexto(area.value, area);
      if (ok) await registrar('copiar');
      toast(ok ? 'Texto copiado. Cole na conversa com o professor.' : 'Selecione o texto e copie manualmente.');
    }
  });
}

export async function render(container, params, ctx) {
  const [r, mapa, loja, par] = await Promise.all([resumoPerfil(), resumoMapa(), obterLoja(), htmlPar()]);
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
        <p class="pequeno suave">${r.album.coladas} de ${r.album.total} figurinhas coladas (1 por habilidade dominada).</p>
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
        <div class="indicadores">
          <div class="indicador"><strong>${r.estatisticas.questoes}</strong><span class="pequeno">questões</span></div>
          <div class="indicador"><strong>${r.estatisticas.percentual === null ? '-' : `${r.estatisticas.percentual}%`}</strong>
            <span class="pequeno">de acerto</span></div>
          <div class="indicador"><strong>${r.estatisticas.missoes}</strong><span class="pequeno">missões</span></div>
          <div class="indicador"><strong>${r.estatisticas.dominadas}</strong><span class="pequeno">dominadas</span></div>
        </div>
        <p class="pequeno suave">Maior sequência: ${r.progresso.streak_recorde} dias ·
          Desafios feitos: ${r.estatisticas.desafios}</p>
      </section>

      <details class="pilha-sm grade-2__inteiro secao-aberta" id="sec-trofeus" ${abertas}>
        <summary><h2>Troféus dos bimestres (${r.trofeus.filter((t) => t.conquistado).length} de ${r.trofeus.length})</h2></summary>
        <div class="trofeus-grade">${r.trofeus.map((t) => `
          <div class="trofeu-card ${t.conquistado ? 'trofeu-card--ganho' : 'trofeu-card--falta'}" data-bimestre="${t.bimestre}">
            ${svgTrofeu(t.conquistado)}<strong>${esc(t.nome)}</strong>
            <span class="pequeno">${t.sub}</span>
            <span class="pequeno suave">${t.conquistado ? `Conquistado em ${formatarDiaBr(t.data)}` : 'Vença o chefão do bimestre'}</span>
          </div>`).join('')}</div>
      </details>

      ${par.concluidos}

      <details class="pilha-sm grade-2__inteiro secao-aberta" id="sec-conquistas" ${abertas}>
        <summary><h2>Conquistas (${r.badges.filter((b) => b.conquistada).length} de ${r.badges.length})</h2></summary>
        ${badgesHtml(r.badges, r.progresso.streak_atual || 0)}
      </details>

      ${htmlAlunos()}

      ${cartaoSobre()}
    </div>`;

  const recarregar = () => render(container, [], ctx);
  ligarAlunos(container, r.perfil.nome);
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
}
