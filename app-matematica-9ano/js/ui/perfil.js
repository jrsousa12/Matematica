// Perfil (V6.7): brasão do nível, "Seu céu" (miniatura do mapa), estatísticas, conquistas em selos (as que faltam
// em silhueta, com a dica de como ganhar) e exportação (download, compartilhar ou copiar JSON).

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
import { listarRevisao } from '../db/hab-repo.js';
import { obterLoja } from '../db/loja-repo.js';
import { avatarAtual } from '../motor/loja.js';
import { svgTrofeu } from './chefao-svg.js';
import { gerarLinkRelatorio } from '../motor/tarefas-link.js';
import { hoje } from '../util/datas.js';

function badgesHtml(badges) {
  return `<div class="badges">${badges.map((b) => `
    <div class="badge selo ${b.conquistada ? 'badge--conquistada' : 'selo--falta'}">
      ${selo(b.conquistada)}<strong>${esc(b.titulo)}</strong>
      <span>${b.conquistada ? esc(b.descricao) : `Como ganhar: ${esc(b.descricao)}`}</span>
      ${b.conquistada ? `<span class="suave">${formatarDiaBr(b.conquistada_em)}</span>` : ''}
    </div>`).join('')}</div>`;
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
  const [r, mapa, loja, fila] = await Promise.all([resumoPerfil(), resumoMapa(), obterLoja(), listarRevisao()]);
  const erros = fila.filter((f) => f.tipo_item === 'questao').length;
  const nome = nomeDoNivel(r.nivel.nivel);
  const ultima = r.exportacao.ultima_exportacao;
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

      <section class="card pilha-sm">
        <h2>Seu céu</h2>
        ${htmlCeuMini(mapa.bimestres)}
        <a class="botao botao--secundario botao--compacto" href="#/mapa">Ver o mapa</a>
      </section>

      <section class="card pilha-sm">
        <h2>Álbum de figurinhas</h2>
        <p class="pequeno suave">${r.album.coladas} de ${r.album.total} figurinhas coladas (1 por habilidade dominada).</p>
        <div class="linha"><a class="botao botao--secundario botao--compacto" href="#/album">Álbum</a>
          <a class="botao botao--secundario botao--compacto" href="#/cartas">Cartas</a>
          <a class="botao botao--secundario botao--compacto" href="#/ranking">Recordes</a></div>
      </section>

      <section class="card pilha-sm">
        <h2>Caderno de erros</h2>
        <p class="pequeno suave">${erros ? `${erros} ${erros === 1 ? 'questão para rever' : 'questões para rever'}, com a resposta e a explicação.` : 'Nenhum erro por enquanto.'}</p>
        <a class="botao botao--secundario botao--compacto" href="#/caderno">Abrir o caderno</a>
      </section>

      <section class="card pilha-sm">
        <h2>Para estudar</h2>
        <p class="pequeno suave">As fichas das habilidades abertas e os termos do ano, com explicação curta.</p>
        <a class="botao botao--secundario botao--compacto" href="#/colinhas">Minhas colinhas</a>
        <a class="botao botao--secundario botao--compacto" href="#/glossario">Glossário</a>
        <a class="botao botao--secundario botao--compacto" href="#/tabelas">Tabelas</a>
        <a class="botao botao--secundario botao--compacto" href="#/labs">Laboratórios interativos</a>
        <a class="botao botao--secundario botao--compacto" href="#/flashcards">Flashcards</a>
        <a class="botao botao--secundario botao--compacto" href="#/extras">Materiais extras</a>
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

      <section class="pilha-sm grade-2__inteiro">
        <h2>Troféus dos bimestres (${r.trofeus.filter((t) => t.conquistado).length} de ${r.trofeus.length})</h2>
        <div class="trofeus-grade">${r.trofeus.map((t) => `
          <div class="trofeu-card ${t.conquistado ? 'trofeu-card--ganho' : 'trofeu-card--falta'}" data-bimestre="${t.bimestre}">
            ${svgTrofeu(t.conquistado)}<strong>${esc(t.nome)}</strong>
            <span class="pequeno">${t.sub}</span>
            <span class="pequeno suave">${t.conquistado ? `Conquistado em ${formatarDiaBr(t.data)}` : 'Vença o chefão do bimestre'}</span>
          </div>`).join('')}</div>
      </section>

      <section class="pilha-sm grade-2__inteiro">
        <h2>Conquistas (${r.badges.filter((b) => b.conquistada).length} de ${r.badges.length})</h2>
        ${badgesHtml(r.badges)}
      </section>

      ${cartaoSobre()}
    </div>`;

  const recarregar = () => render(container, [], ctx);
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
