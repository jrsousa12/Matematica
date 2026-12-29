// Início em trilha (P3e): faixa do bimestre e um símbolo por habilidade, num caminho em S. Regras em js/motor/trilha.js.

import { esc, formatarNumero, NOME_BIMESTRE } from './comum.js';
import { ICONES } from './icones.js';
import { nomeDoNivel } from './visual.js';
import { nomeCurto } from './nomes-curtos.js';
import { simboloHabilidade, seloDoEstado } from './simbolos-habilidade.js';
import { iconeStory } from './stories-icones.js';
import { planoContinuar } from '../motor/continuar.js';

// Chefão: o escudo dos stories; com o troféu ganho, a taça. A situação de tudo vira um selo no canto.
const CHEFAO = { chefao: iconeStory('escudo', 'no__chefao'), chefao_fechado: iconeStory('escudo', 'no__chefao') + seloDoEstado('fechada'),
  chefao_feito: iconeStory('trofeu', 'no__chefao') + seloDoEstado('feito') };
const desenhoDoNo = (n) => (n.tipo === 'chefao' ? CHEFAO[n.estado] : simboloHabilidade(n.codigo) + seloDoEstado(n.estado));
export const TEXTO_ESTADO = { feito: 'dominada', ouro: 'dominada com medalha de ouro', agora: 'a de agora', pratica: 'em prática',
  aberta: 'aberta, ainda sem prática', fechada: 'fechada', chefao: 'chefão liberado', chefao_fechado: 'chefão ainda fechado', chefao_feito: 'troféu do chefão conquistado' };

export const idDoNo = (n) => (n.tipo === 'chefao' ? `chefao-${n.bimestre}` : n.codigo);
export const rotuloDoNo = (n) => (n.tipo === 'chefao' ? `Chefão do ${NOME_BIMESTRE[n.bimestre]}` : n.titulo);

function textoStreak(r) {
  if (r.streak === 'feito_hoje') return 'Missão de hoje concluída. Volte amanhã para manter a sequência.';
  if (r.streak === 'pendente_hoje') return 'Faça a missão de hoje para manter a sequência.';
  return 'Conclua uma missão para começar a sua sequência.';
}

// Botão do balão da bolinha de agora (o mesmo que o antigo "Continuar" da lousa); sem botão, o aviso do momento aparece.
export function botaoAgora(r) {
  const b = planoContinuar(r).botao;
  if (!b) return null;
  if (b.href) return { href: b.href, texto: 'ABRIR O MAPA' };
  return { acao: b.acao, texto: b.acao === 'continuar' ? 'CONTINUAR' : r.sessoesHoje > 0 ? 'NOVA PRÁTICA' : 'COMEÇAR' };
}

export function htmlTopoTrilha(r) {
  const p = r.progresso;
  return `<section class="trilha-topo" aria-label="Seus números">
    <div class="trilha-topo__linha">
      <span class="pilula pilula--nivel">Nível ${r.nivel.nivel} · ${nomeDoNivel(r.nivel.nivel)}</span>
      <span class="pilula pilula--xp">${ICONES.estrela}<b>${formatarNumero(p.xp_total)}</b> XP</span>
    </div>
    <div class="barra-progresso" role="progressbar" aria-label="Progresso do nível" aria-valuemin="0" aria-valuemax="100"
      aria-valuenow="${r.nivel.percentual}"><span style="width:${r.nivel.percentual}%"></span></div>
    <p class="trilha-topo__nota"><span class="pilula pilula--chama">${ICONES.chama}<b>${p.streak_atual}</b> ${p.streak_atual === 1 ? 'dia' : 'dias'}<span class="sr"> seguidos</span></span>${textoStreak(r)} ${r.freezeDisponivel ? 'Proteção da semana disponível.' : 'Proteção da semana já usada.'}</p>
  </section>`;
}

// Aviso do momento (sem liberação, sem questões, sessão em andamento): aparece quando a bolinha de agora não tem botão
// ou quando há uma sessão aberta (com o botão Continuar no próprio cartão: o balão da bolinha pode estar fora da tela).
// jaTemContinuar: o cartão das férias já traz o botão da mesma sessão.
export function htmlMomento(r, botao, jaTemContinuar = false) {
  const andamento = r.sessaoEmAndamento && r.sessaoEmAndamento.tipo !== 'desafio';
  if (botao && !andamento) return '';
  const p = planoContinuar(r);
  const b = p.botao?.href ? `<a class="botao" href="${p.botao.href}">${esc(p.botao.texto)}</a>`
    : andamento && !jaTemContinuar ? '<button type="button" class="botao" data-acao="continuar">Continuar</button>' : '';
  return `<section class="card trilha-momento pilha-sm"><span class="rotulo">${esc(p.rotulo)}</span>
    ${p.titulo ? `<h2>${esc(p.titulo)}</h2>` : ''}<p>${esc(p.texto)}</p>${b}</section>`;
}

function htmlBalao(b) {
  const miolo = `<span class="no__balao-miolo">${b.texto}</span>`;
  return b.href ? `<a class="no__balao" href="${b.href}">${miolo}</a>`
    : `<button type="button" class="no__balao" data-acao="${b.acao}">${miolo}</button>`;
}

function htmlNo(n, balao, mascote) {
  const agora = n.estado === 'agora';
  const oposto = n.lado === 'direita' ? 'esquerda' : 'direita';
  return `<div class="no-linha"><div class="no-caixa" style="--x:${n.x}">
    ${agora && balao ? htmlBalao(balao) : ''}
    <button type="button" class="no no--${n.estado}" data-no="${esc(idDoNo(n))}" aria-label="${esc(`${rotuloDoNo(n)}, ${TEXTO_ESTADO[n.estado]}`)}">${desenhoDoNo(n)}</button>
    <span class="no__nome no__nome--${n.lado}${agora ? ' no__nome--agora' : ''}">${esc(n.tipo === 'chefao' ? rotuloDoNo(n) : nomeCurto(n.codigo, n.titulo))}</span>
    ${agora && mascote ? `<button type="button" class="trilha-mascote trilha-mascote--${oposto}${mascote.par ? ' trilha-mascote--par' : ''}" aria-label="${mascote.par ? 'Astronauta e tatu-bola' : 'Astronauta'}: ouvir de novo">${mascote.svg}${mascote.fala}</button>` : ''}
  </div></div>`;
}

function htmlSecao(s, balao, mascote) {
  const nome = NOME_BIMESTRE[s.numero] || `Bimestre ${s.numero}`;
  const resumo = s.fechada ? (s.abreEm ? `abre em ${s.abreEm}` : 'ainda fechado') : `${s.feitas} de ${s.total} feitas`;
  const nos = s.nos.map((n) => htmlNo(n, balao, mascote)).join('');
  const cab = `<span><small>${esc(nome)}</small><b>${resumo}</b></span>`;
  if (!s.recolhida) return `<section class="trilha-bim" data-bimestre="${s.numero}"><header class="trilha-faixa">${cab}</header><div class="trilha-nos">${nos}</div></section>`;
  return `<section class="trilha-bim trilha-bim--recolhida${s.fechada ? ' trilha-bim--fechada' : ''}" data-bimestre="${s.numero}">
    <button type="button" class="trilha-faixa trilha-faixa--botao" aria-expanded="false" aria-controls="nos-${s.numero}">${cab}${s.fechada ? ICONES.cadeado : '<span class="trilha-faixa__seta" aria-hidden="true">▾</span>'}</button>
    <div class="trilha-nos" id="nos-${s.numero}" hidden>${nos}</div></section>`;
}

// Estrelas de fundo da Início: posições fixas (o céu é o mesmo em todo celular), piscam só pela opacidade.
const POSICOES = Array.from({ length: 36 }, (_, i) => [(i * 37 + 11) % 100, (i * 53 + 7) % 100]);
export const htmlEstrelasFundo = () => `<div class="trilha-estrelas" aria-hidden="true">${POSICOES.map(([x, y], i) =>
  `<i style="left:${x}%;top:${y}%;animation-delay:${((i * 7) % 30) / 10}s;animation-duration:${2.4 + (i % 5) * 0.6}s"></i>`).join('')}</div>`;

export const htmlTrilha = (t, balao, mascote) => `<div class="trilha-s" aria-label="Trilha de habilidades">${t.secoes.map((s) => htmlSecao(s, balao, mascote)).join('')}</div>`;
