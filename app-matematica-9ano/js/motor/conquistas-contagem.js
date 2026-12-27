// Contagens das conquistas (27/12/2026): quase tudo sai do histórico (respostas, sessões, domínio, selos). O que o histórico
// não guarda fica em "feitos": lições lidas até o fim, jogos e laboratórios usados e dias com todas as missões. Funções puras.

import { METAS } from './conquistas-lista.js';
import { areaDaHabilidade, normalizarSelos } from './selos.js';
import { diferencaDias } from '../util/datas.js';

export const PARADO = 7; // dias inteiros sem estudar para valer "Volta por cima"
const SIMULADOS = ['mini_simulado', 'simulado_codigo'];
const SEM_CADERNO = ['diagnostica', 'chefao']; // erro aqui não conta como "já tinha errado"
const CAMPOS_FEITOS = ['licoes', 'usados', 'dias'];

// Aceita o que vier do banco ou de um arquivo: { licoes: [ids], usados: [ids], dias: ['2027-03-01'] }.
export const normalizarFeitos = (f) => Object.fromEntries(CAMPOS_FEITOS.map((c) =>
  [c, [...new Set((Array.isArray(f?.[c]) ? f[c] : []).filter((x) => typeof x === 'string'))]]));

export const juntarFeitos = (a, b) => Object.fromEntries(CAMPOS_FEITOS.map((c) =>
  [c, [...new Set([...normalizarFeitos(a)[c], ...normalizarFeitos(b)[c]])]]));

const diaDe = (quando) => String(quando).slice(0, 10);
const areas = (habilidades) => new Set(habilidades.map(areaDaHabilidade).filter(Boolean)).size;
const porData = (lista, campo) => [...lista].sort((a, b) => Date.parse(a[campo]) - Date.parse(b[campo]));

// Questões diferentes que o aluno acertou numa sessão depois daquela em que tinha errado.
function contarViradas(respostas) {
  const erradas = new Map();
  const viradas = new Set();
  for (const r of porData(respostas, 'respondida_em')) {
    if (r.correta) { if (erradas.has(r.questao_id) && erradas.get(r.questao_id) !== r.sessao_id) viradas.add(r.questao_id); }
    else if (!erradas.has(r.questao_id) && !SEM_CADERNO.includes(r.origem)) erradas.set(r.questao_id, r.sessao_id);
  }
  return viradas.size;
}

const vizinhos = (lista, f) => lista.filter((x, i) => i > 0 && f(lista[i - 1], x)).length;

// dificeis: Set com os ids das questões difíceis. cartas: quantas cartas o aluno tem.
export function contarConquistas({ progresso = {}, dominio = [], respostas = [], sessoes = [], selos = null, feitos = null, dificeis = new Set(), cartas = 0 }) {
  const dominadas = dominio.filter((d) => ['prata', 'ouro'].includes(d.medalha)).map((d) => d.habilidade);
  const dias = [...new Set(respostas.map((r) => diaDe(r.respondida_em)))].sort();
  const simulados = porData(sessoes.filter((s) => SIMULADOS.includes(s.tipo) && s.total > 0), 'data').map((s) => s.acertos / s.total);
  const comSelo = Object.entries(normalizarSelos(selos)).filter(([, s]) => s.perfeitas > 0).length;
  const f = normalizarFeitos(feitos);
  return {
    streak: progresso.streak_atual || 0, sequencia: progresso.sequencia_acertos || 0,
    dominadas: dominadas.length, areasDominadas: areas(dominadas), areasComSelo: comSelo,
    questoes: respostas.length, revisoes: respostas.filter((r) => r.correta && r.origem === 'revisao').length,
    dificeis: new Set(respostas.filter((r) => r.correta && dificeis.has(r.questao_id)).map((r) => r.questao_id)).size,
    viradas: contarViradas(respostas), dias: dias.length, voltas: vizinhos(dias, (a, b) => diferencaDias(a, b) > PARADO),
    simulados: simulados.length, subidas: vizinhos(simulados, (a, b) => b > a),
    licoes: f.licoes.length, usados: f.usados.length, diasCompletos: f.dias.length, cartas
  };
}

// Ids das conquistas de contar que já bateram a meta.
export const alcancadas = (contagens) => Object.keys(METAS).filter((id) => (contagens[METAS[id][0]] || 0) >= METAS[id][1]);
