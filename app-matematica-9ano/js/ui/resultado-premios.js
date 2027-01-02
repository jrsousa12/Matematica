// "O que você ganhou" no fim da missão (opção A, a Lista, escolhida pelo professor em 02/01/2027): um cartão só, com XP,
// moedas e dias seguidos e um prêmio por linha. Só monta HTML; quem revela é o resultado-ceu.js.
import { AREAS_SELOS, NIVEIS_SELOS } from '../motor/selos.js';
import { normalizarBrasao } from '../motor/brasao.js';
import { lerBrasao } from '../db/brasao.js';
import { brasao } from './brasao-desenho.js';
import { desenhoCarta } from './cartas-svg.js';
import { desenhoConquista } from './conquistas-desenho.js';
import { desenhoSelo, perfeitas } from './selos.js';
import { nomeDoNivel } from './visual.js';
import { esc } from './comum.js';

const linha = (tipo, desenho, titulo, texto, marca = '') => `<li data-ganho="${tipo}" ${marca}><span class="colecao-arte" aria-hidden="true">${desenho}</span>
  <span><strong>${titulo}</strong><small>${texto}</small></span></li>`;

// Carta: a linha é um botão, porque tocar abre a carta.
const linhaCarta = (c, i) => `<li data-ganho="carta"><button type="button" class="premio-carta" data-carta-nova="${i}"><span class="colecao-arte" aria-hidden="true">${desenhoCarta(c, c.acabamento, 52)}</span>
  <span><strong>Carta nova: ${esc(c.nome)}</strong><small>Toque para ver a carta.</small></span></button></li>`;

function linhaSelo({ area, nivel }) {
  const n = NIVEIS_SELOS[nivel - 1], prox = NIVEIS_SELOS[nivel];
  const nome = AREAS_SELOS.find((a) => a.id === area).nome;
  return linha('selo', desenhoSelo(area, nivel), `Novo selo: ${n.nome} em ${esc(nome)}`,
    `${perfeitas(n.meta)}. ${prox ? `Faltam ${prox.meta - n.meta} para o selo ${prox.nome}.` : 'É o maior selo desta área!'}`);
}

const numeros = (r) => `<div class="indicadores">
    <div class="indicador indicador--xp"><strong>+${r.xp}</strong><span class="pequeno">XP</span></div>
    <div class="indicador indicador--moeda"><strong>+${r.moedas}</strong><span class="pequeno">moedas</span></div>
    <div class="indicador indicador--streak"><strong>${r.streak}</strong><span class="pequeno">dias seguidos</span></div>
  </div>`;

// r: resumo da sessão; titulos: nome de cada habilidade; cartas e badges: as novas desta sessão.
export function blocoPremios(r, { titulos, cartas, badges }) {
  const nome = (c) => esc(titulos.get(c) || c);
  const semNumeros = r.jaFeito || r.refazer || r.repetida || r.relampago;
  const selos = (!r.jaFeito && r.selos) || [];
  const medalhas = r.medalhas.filter((m) => !r.dominadas.includes(m.habilidade) || m.medalha !== 'prata');
  const linhas = [
    r.subiuNivel ? linha('nivel', brasao(r.nivel, nomeDoNivel(r.nivel), normalizarBrasao(lerBrasao(), r.nivel)), `Você chegou ao nível ${r.nivel}!`, 'Veja o seu brasão no Perfil.') : '',
    ...r.dominadas.map((c) => linha('dominada', desenhoConquista('medalha_prata'), 'Habilidade dominada!', `${nome(c)}. Medalha de prata: agora ela volta só na revisão.`)),
    ...cartas.map(linhaCarta),
    ...selos.map(linhaSelo),
    ...medalhas.map((m) => linha('medalha', desenhoConquista(`medalha_${m.medalha}`), `Medalha de ${m.medalha}`, nome(m.habilidade))),
    ...badges.map((b) => linha('conquista', desenhoConquista(b.id), `Nova conquista: ${esc(b.titulo)}`, esc(b.descricao), `data-nova="${b.id}"`))
  ].join('');
  if (semNumeros && !linhas) return '';
  const grande = r.subiuNivel || cartas.length || selos.length;
  const som = grande ? 'nivel' : r.dominadas.length ? 'dominio' : semNumeros ? '' : 'moedas';
  return `<section class="card pilha-sm recompensa" id="premios" ${som ? `data-som="${som}"` : ''} ${grande || r.dominadas.length ? 'data-festa' : ''}>
    <h2>O que você ganhou</h2>${semNumeros ? '' : numeros(r)}${linhas ? `<ul class="premio-lista">${linhas}</ul>` : ''}</section>`;
}
