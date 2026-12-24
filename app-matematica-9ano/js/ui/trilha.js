// Início em trilha (P3e): faixa do bimestre e uma bolinha por habilidade, num caminho em S. Regras em js/motor/trilha.js.

import { esc, formatarNumero, NOME_BIMESTRE } from './comum.js';
import { ICONES } from './icones.js';
import { nomeDoNivel } from './visual.js';
import { nomeCurto } from './nomes-curtos.js';
import { planoContinuar } from '../motor/continuar.js';

const sv = (corpo) => `<svg viewBox="0 0 24 24" aria-hidden="true">${corpo}</svg>`;
const ESTRELA = '<path d="m12 3 2.7 5.6 6.1.8-4.4 4.3 1 6.1L12 17l-5.4 2.8 1-6.1-4.4-4.3 6.1-.8z"/>';
const CADEADO = '<rect x="5" y="11" width="14" height="10" rx="2.5"/><path d="M8 11V8a4 4 0 0 1 8 0v3"/>';
const GLIFO = { feito: sv('<path d="m5 12.5 4.5 4.5L19 7.5"/>'), ouro: sv(ESTRELA), agora: sv(ESTRELA), pratica: sv(ESTRELA),
  aberta: sv(ESTRELA), fechada: sv(CADEADO), chefao: sv('<path d="M12 3 5 6v5c0 4.5 3 8 7 10 4-2 7-5.5 7-10V6z"/>'), chefao_fechado: sv(CADEADO), chefao_feito: sv('<path d="M7 4h10v5a5 5 0 0 1-10 0zM7 6H4v1a3 3 0 0 0 3 3M17 6h3v1a3 3 0 0 1-3 3M12 14v4M8 20h8"/>') };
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
      <span class="pilula pilula--chama">${ICONES.chama}<b>${p.streak_atual}</b> ${p.streak_atual === 1 ? 'dia' : 'dias'}<span class="sr"> seguidos</span></span>
      <span class="pilula pilula--xp">${ICONES.estrela}<b>${formatarNumero(p.xp_total)}</b> XP</span>
      <span class="pilula pilula--nivel">Nível ${r.nivel.nivel} · ${nomeDoNivel(r.nivel.nivel)}</span>
    </div>
    <div class="barra-progresso" role="progressbar" aria-label="Progresso do nível" aria-valuemin="0" aria-valuemax="100"
      aria-valuenow="${r.nivel.percentual}"><span style="width:${r.nivel.percentual}%"></span></div>
    <p class="trilha-topo__nota">${textoStreak(r)} ${r.freezeDisponivel ? 'Proteção da semana disponível.' : 'Proteção da semana já usada.'}</p>
  </section>`;
}

// Aviso do momento (sem liberação, sem questões, sessão em andamento): aparece quando a bolinha de agora não tem botão
// ou quando há uma sessão aberta (o botão CONTINUAR fica no balão da bolinha, o aviso só diz qual é).
export function htmlMomento(r, botao) {
  const andamento = r.sessaoEmAndamento && r.sessaoEmAndamento.tipo !== 'desafio';
  if (botao && !andamento) return '';
  const p = planoContinuar(r);
  const b = p.botao?.href ? `<a class="botao" href="${p.botao.href}">${esc(p.botao.texto)}</a>` : '';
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
    <button type="button" class="no no--${n.estado}" data-no="${esc(idDoNo(n))}" aria-label="${esc(`${rotuloDoNo(n)}, ${TEXTO_ESTADO[n.estado]}`)}">${GLIFO[n.estado]}</button>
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
