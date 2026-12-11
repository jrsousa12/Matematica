// Sons do app (V6.3a, guia V6.1): feitos no próprio aparelho com o Web Audio, sem arquivos de áudio.
// Ligados por padrão (Configurações). Simulado e diagnóstica ficam sempre em silêncio. Volume baixo.
// `planoDoSom` é pura (testada com node --test); `tocar` é a única parte que usa o navegador.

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
  return [];
}

// Só toca se o aluno deixou o som ligado e a sessão não é uma prova.
export const somPermitido = (sessao) => lerPreferencia('som') && !['diagnostica', 'mini_simulado', 'simulado_codigo'].includes(sessao?.tipo);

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
    ganho.gain.exponentialRampToValueAtTime(0.12, agora + n.t + 0.015);
    ganho.gain.exponentialRampToValueAtTime(0.0001, agora + n.t + n.d);
    osc.connect(ganho).connect(ctx.destination);
    osc.start(agora + n.t);
    osc.stop(agora + n.t + n.d + 0.05);
  }
}

// Toca só quando permitido; `sessao` decide o silêncio do simulado.
export function tocarSe(sessao, evento, seguidas) {
  if (somPermitido(sessao)) tocar(evento, seguidas);
}
