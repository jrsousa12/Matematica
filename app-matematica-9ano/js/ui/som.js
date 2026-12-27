// Sons e vibração do app (V6.3a e V6.8, guia V6.1): sons feitos no próprio aparelho com o Web Audio, sem arquivos
// de áudio; vibração curtinha no acerto, no nível e no domínio (só onde o aparelho vibra, como o Android).
// Ligados por padrão (Configurações). Simulado e diagnóstica ficam sempre em silêncio. Volume baixo.
// `planoDoSom` e `planoVibracao` são puras (testadas com node --test); `tocar` e `vibrar` usam o navegador.

import { lerPreferencia } from '../db/preferencias.js';

const SEMITOM = 2 ** (1 / 12);
const BASE_ACERTO = 659.25; // mi 5

// Notas de cada evento: { f: frequência em Hz, t: início em segundos, d: duração, tipo: forma da onda }.
// Acerto: "plim" de duas notas; a cada acerto seguido sobe meio tom (até 6 vezes).
export function planoDoSom(evento, seguidas = 1) {
  const sobe = SEMITOM ** Math.min(Math.max(seguidas - 1, 0), 6);
  if (evento === 'acerto') {
    const f = BASE_ACERTO * sobe;
    return [{ f, t: 0, d: 0.14, tipo: 'sine' }, { f: f * 1.5, t: 0.09, d: 0.22, tipo: 'sine' }];
  }
  if (evento === 'erro') return [{ f: 196, t: 0, d: 0.32, tipo: 'triangle' }, { f: 165, t: 0.12, d: 0.36, tipo: 'triangle' }];
  if (evento === 'moedas') return [0, 1, 2].map((i) => ({ f: 1318.5 + i * 160, t: i * 0.07, d: 0.12, tipo: 'sine' }));
  if (evento === 'nivel') return [523.25, 659.25, 783.99, 1046.5].map((f, i) => ({ f, t: i * 0.12, d: i === 3 ? 0.5 : 0.18, tipo: 'triangle' }));
  if (evento === 'bau') return [523.25, 659.25, 783.99, 1046.5, 1318.5].map((f, i) => ({ f, t: i * 0.08, d: i === 4 ? 0.45 : 0.14, tipo: 'triangle' }));
  if (evento === 'dominio') {
    return [[523.25, 0], [783.99, 0.1], [1046.5, 0.2], [1318.5, 0.3], [1568, 0.42]].map(([f, t], i) => ({ f, t, d: i === 4 ? 0.6 : 0.16, tipo: 'sine' }));
  }
  if (evento === 'toque') return [{ f: 880, t: 0, d: 0.05, tipo: 'sine', g: 0.05 }];
  if (evento === 'missao') return [[698.46, 0], [880, 0.1], [1046.5, 0.2], [1396.9, 0.32]].map(([f, t], i) => ({ f, t, d: i === 3 ? 0.4 : 0.14, tipo: 'triangle' }));
  if (evento === 'vitoria') {
    return [[523.25, 0], [523.25, 0.12], [523.25, 0.24], [659.25, 0.36], [783.99, 0.5], [659.25, 0.66], [783.99, 0.78], [1046.5, 0.92]]
      .map(([f, t], i) => ({ f, t, d: i === 7 ? 0.7 : 0.13, tipo: 'triangle' }));
  }
  return [];
}

// Vibração (milissegundos ligado, desligado, ligado...): curtinha no acerto; nada no erro (sem punir).
export function planoVibracao(evento) {
  return { acerto: [25], nivel: [40, 60, 40], bau: [30, 40, 60], dominio: [50, 50, 50, 50, 120],
    moedas: [15, 60, 15], missao: [30, 50, 30], parte: [15], vitoria: [40, 40, 40, 40, 150] }[evento] || [];
}

// Só toca se o aluno deixou o som ligado e a sessão não é uma prova.
export const somPermitido = (sessao) => lerPreferencia('som') && !['diagnostica', 'mini_simulado', 'simulado_codigo', 'desafio_bimestre'].includes(sessao?.tipo);

let contexto = null;
function pegarContexto() {
  if (contexto) return contexto;
  const Classe = globalThis.AudioContext || globalThis.webkitAudioContext;
  if (!Classe) return null;
  try { contexto = new Classe(); } catch (e) { contexto = null; }
  return contexto;
}

export function tocar(evento, seguidas = 1) {
  const ctx = pegarContexto();
  if (!ctx) return;
  if (ctx.state === 'suspended') ctx.resume().catch(() => {});
  const agora = ctx.currentTime;
  for (const n of planoDoSom(evento, seguidas)) {
    const osc = ctx.createOscillator();
    const ganho = ctx.createGain();
    osc.type = n.tipo;
    osc.frequency.value = n.f;
    ganho.gain.setValueAtTime(0.0001, agora + n.t);
    ganho.gain.exponentialRampToValueAtTime(n.g || 0.12, agora + n.t + 0.015);
    ganho.gain.exponentialRampToValueAtTime(0.0001, agora + n.t + n.d);
    osc.connect(ganho).connect(ctx.destination);
    osc.start(agora + n.t);
    osc.stop(agora + n.t + n.d + 0.05);
  }
}

const ehProva = (sessao) => ['diagnostica', 'mini_simulado', 'simulado_codigo', 'desafio_bimestre'].includes(sessao?.tipo);
export const vibracaoPermitida = (sessao) => lerPreferencia('vibracao') && !ehProva(sessao);

export function vibrar(evento) {
  const padrao = planoVibracao(evento);
  if (!padrao.length || typeof navigator === 'undefined' || !navigator.vibrate) return;
  try { navigator.vibrate(padrao); } catch (e) { /* aparelho sem vibração */ }
}

// Toca e vibra só quando permitido; `sessao` decide o silêncio do simulado.
export function tocarSe(sessao, evento, seguidas) {
  if (somPermitido(sessao)) tocar(evento, seguidas);
  if (vibracaoPermitida(sessao)) vibrar(evento);
}
