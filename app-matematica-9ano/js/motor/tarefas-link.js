// Tarefas por link do professor (F11.3), relatório por link (F11.2) e resumo da semana (F11.6).

import { diferencaDias } from '../util/datas.js';

function b64uEncode(obj) {
  const bytes = new TextEncoder().encode(JSON.stringify(obj));
  let bin = '';
  bytes.forEach((b) => { bin += String.fromCharCode(b); });
  return btoa(bin).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function b64uDecode(str) {
  const pad = str.replace(/-/g, '+').replace(/_/g, '/') + '==='.slice((str.length + 3) % 4);
  const bin = atob(pad);
  const bytes = Uint8Array.from(bin, (c) => c.charCodeAt(0));
  return JSON.parse(new TextDecoder().decode(bytes));
}

export function extrairTarefaDaUrl(href = location.href) {
  const m = /[?#&]t=([A-Za-z0-9_-]+)/.exec(String(href));
  if (!m) return null;
  try {
    const t = b64uDecode(m[1]);
    return t && t.id && Array.isArray(t.habilidades) ? t : null;
  } catch { return null; }
}

export function gerarLinkRelatorio({ nome, turma, xp, questoes, acertos, streak, dia }) {
  const payload = {
    nome: String(nome || ''),
    turma: String(turma || ''),
    xp: Number(xp || 0),
    questoes: Number(questoes || 0),
    acertos: Number(acertos || 0),
    streak: Number(streak || 0),
    data: dia
  };
  const base = location.href.split('#')[0].replace(/app-matematica-9ano\/?.*$/, 'painel-professor-9ano/');
  return `${base}#/?r=${b64uEncode(payload)}`;
}

// F11.6: últimos 7 dias (dias de uso, questões e % de acerto).
export function resumoSemana(sessoes = [], respostas = [], dia) {
  const recentes = respostas.filter((r) => {
    const d = String(r.respondida_em || '').slice(0, 10);
    return d && diferencaDias(d, dia) >= 0 && diferencaDias(d, dia) < 7 && r.origem !== 'diagnostica';
  });
  const diasUso = new Set(sessoes.map((s) => String(s.data || '').slice(0, 10))
    .filter((d) => d && diferencaDias(d, dia) >= 0 && diferencaDias(d, dia) < 7)).size;
  const acertos = recentes.filter((r) => r.correta).length;
  return {
    dias: diasUso,
    questoes: recentes.length,
    pct: recentes.length ? Math.round((acertos / recentes.length) * 100) : null
  };
}
