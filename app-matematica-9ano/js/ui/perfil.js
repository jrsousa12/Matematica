// Perfil (V6.7): brasão do nível, cartão "Minha coleção" (os prêmios ficam em colecao-tela.js), "Seu céu" (miniatura
// do mapa), Loja, estatísticas e exportação (download, compartilhar ou copiar JSON).
// P2a (repaginação): caderno e estudo saíram para as abas Praticar e Estudar; a Loja virou cartão aqui.

import { resumoPerfil, resumoMapa } from '../motor/resumos.js';
import { htmlBrasao, ligarBrasao } from './perfil-brasao.js';
import { htmlCeuMini } from './ceu-mapa.js';
import { abrirExportacao } from './exportar.js';
import { esc, toast, formatarNumero } from './comum.js';
import { ICONES } from './icones.js';
import { cartaoSobre } from './sobre.js';
import { nomeDoNivel } from './visual.js';
import { avatar } from './avatares.js';
import { bloco } from './blocos-aba.js';
import { obterLoja } from '../db/loja-repo.js';
import { avatarAtual } from '../motor/loja.js';
import { dadosDaColecao, cartaoColecao } from './colecao-peca.js';
import { gerarLinkRelatorio } from '../motor/tarefas-link.js';
import { hoje } from '../util/datas.js';
import { htmlPar } from './perfil-par.js';
import { htmlAlunos, ligarAlunos } from './perfil-alunos.js';
import { htmlEnvio, ligarEnvio } from './perfil-nuvem.js';

export async function render(container, params, ctx) {
  const [r, mapa, loja, par] = await Promise.all([resumoPerfil(), resumoMapa(), obterLoja(), htmlPar()]);
  const colecao = await dadosDaColecao(r);
  const nome = nomeDoNivel(r.nivel.nivel);
  const envio = await htmlEnvio(r.exportacao);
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

      ${cartaoColecao(colecao)}

      ${par.cartao}

      <section class="card pilha-sm">
        <h2>Seu céu</h2>
        ${htmlCeuMini(mapa.bimestres)}
        <a class="botao botao--secundario botao--compacto" href="#/mapa">Ver o mapa</a>
      </section>

      ${bloco({ href: '#/loja', icone: 'loja', titulo: 'Loja', id: 'bloco-loja',
    texto: `${formatarNumero(r.progresso.moedas)} moedas para símbolos, temas e dicas` })}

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
        <a class="botao botao--secundario botao--compacto" href="#/ranking">Ver meus recordes</a>
      </section>

      ${htmlAlunos()}

      ${cartaoSobre()}
    </div>`;

  const recarregar = () => render(container, [], ctx);
  ligarAlunos(container, r.perfil.nome);
  ligarBrasao(container, r.nivel, nome);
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
}
