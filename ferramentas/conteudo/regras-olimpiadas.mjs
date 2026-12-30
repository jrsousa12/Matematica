// Regras das questões de olimpíada (B3 e C1): conteudo-2027/olimpiadas/obmep.json e olitef.json.
// Formato: { id: "obmep_q01", prova, tema, parte (só OLITEF), caderno: 1 | 2 | 3, dificuldade, tipo: "multipla_escolha", enunciado, figura?,
// alternativas (5), correta, explicacao_alternativas, explicacao_acerto, explicacao_erro, resolucao (obrigatória) }.
// Os cadernos 1 e 2 são simulados completos e o 3 é só de treino; a distribuição da OLITEF é a do regulamento de 2025 (6.4 e 6.6).
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { validar } from '../../app-matematica-9ano/js/figuras/figuras.js';
import { CADERNOS, DIFICULDADES, POR_SIMULADO, PROVAS, SO_TREINO, corrigirSimulado, doSimulado } from '../../app-matematica-9ano/js/motor/olimpiadas.js';
import { LETRAS, problemasDoTipo } from './regras-questao.mjs';
import { problemasDaResolucao } from './regras-resolucao.mjs';
import { palavras, problemasDeTexto } from './regras-texto.mjs';
import { conferirConta } from '../calculo/olimpiadas.mjs';

export const PASTA_OLIMPIADAS = 'olimpiadas';
const MAX_ENUNCIADO = 70;
const CAMPOS = ['id', 'prova', 'tema', 'parte', 'caderno', 'dificuldade', 'tipo', 'enunciado', 'figura', 'alternativas', 'correta',
  'explicacao_alternativas', 'explicacao_acerto', 'explicacao_erro', 'resolucao'];
// Fáceis, médias e difíceis de cada parte, em cada simulado
export const COMPOSICAO = { obmep: { '': [6, 8, 6] }, olitef: { basica: [5, 3, 2], fixa: [3, 3, 2], variavel: [2, 0, 0] } };
const TOTAL_DE_PONTOS = { obmep: 20, olitef: 74 };

export function lerOlimpiadas(pasta) {
  return Object.keys(PROVAS).flatMap((p) => {
    const caminho = join(pasta, PASTA_OLIMPIADAS, `${p}.json`);
    return existsSync(caminho) ? JSON.parse(readFileSync(caminho, 'utf8')) : [];
  });
}

export function problemasDaQuestao(q) {
  const prova = PROVAS[q.prova];
  if (!prova) return [`"prova" precisa ser ${Object.keys(PROVAS).join(' ou ')}`];
  const p = [];
  if (!new RegExp(`^${q.prova}_q\\d{2,3}$`).test(q.id)) p.push(`"id" precisa ser como ${q.prova}_q01`);
  if (!prova.temas.some((t) => t.id === q.tema)) p.push(`tema "${q.tema}" não existe`);
  if (!COMPOSICAO[q.prova][q.parte ?? '']) p.push(`"parte" "${q.parte ?? ''}" não existe na prova`);
  if (![...CADERNOS, SO_TREINO].includes(q.caderno)) p.push('"caderno" precisa ser 1, 2 ou 3 (só treino)');
  if (!DIFICULDADES.includes(q.dificuldade)) p.push('"dificuldade" fora do padrão');
  const estranhos = Object.keys(q).filter((k) => !CAMPOS.includes(k));
  if (estranhos.length) p.push(`campo(s) que não existem: ${estranhos.join(', ')}`);
  for (const c of ['enunciado', 'explicacao_acerto', 'explicacao_erro']) if (typeof q[c] !== 'string' || !q[c].trim()) p.push(`sem "${c}"`);
  if (palavras(q.enunciado) > MAX_ENUNCIADO) p.push(`enunciado com ${palavras(q.enunciado)} palavras (máximo ${MAX_ENUNCIADO})`);
  problemasDeTexto(JSON.stringify({ ...q, figura: null }).replace(/\\"/g, '"')).forEach((e) => p.push(e));
  if (q.figura) validar(q.figura).forEach((e) => p.push(`figura: ${e}`));
  if (q.tipo !== 'multipla_escolha') return [...p, '"tipo" precisa ser multipla_escolha'];
  p.push(...problemasDoTipo(q));
  p.push(...(q.resolucao ? problemasDaResolucao(q) : ['sem "resolucao" (a solução comentada)']));
  return p;
}

// Lista inteira: cada questão, a conta independente e a montagem de cada simulado.
export function problemasDasOlimpiadas(lista) {
  const vistos = new Set();
  const p = lista.flatMap((q) => {
    const repetido = vistos.has(q.id) ? ['ID repetido'] : [];
    vistos.add(q.id);
    const defeitos = [...repetido, ...problemasDaQuestao(q)];
    return [...defeitos, ...(defeitos.length ? [] : conferirConta(q))].map((x) => `${q.id}: ${x}`);
  });
  if (p.length) return p;
  for (const prova of new Set(lista.map((q) => q.prova))) for (const c of CADERNOS) p.push(...problemasDoSimulado(doSimulado(lista, prova, c), prova).map((x) => `${prova}, simulado ${c}: ${x}`));
  return p;
}

function problemasDoSimulado(qs, prova) {
  if (qs.length !== POR_SIMULADO) return [`${qs.length} questões (precisa de ${POR_SIMULADO})`];
  const p = [];
  for (const [parte, certo] of Object.entries(COMPOSICAO[prova])) {
    const tem = DIFICULDADES.map((d) => qs.filter((q) => (q.parte ?? '') === parte && q.dificuldade === d).length);
    if (String(tem) !== String(certo)) p.push(`${parte || 'prova'}: ${tem.join('/')} fáceis/médias/difíceis (precisa de ${certo.join('/')})`);
  }
  for (const t of PROVAS[prova].temas) { const n = qs.filter((q) => q.tema === t.id).length; if (n !== 4) p.push(`tema ${t.id}: ${n} questões (precisa de 4)`); }
  for (const l of LETRAS) { const n = qs.filter((q) => q.correta === l).length; if (n < 2 || n > 6) p.push(`letra ${l} é a certa em ${n} questões (de 2 a 6)`); }
  const { maximo } = corrigirSimulado(qs, {});
  if (maximo !== TOTAL_DE_PONTOS[prova]) p.push(`vale ${maximo} pontos (precisa de ${TOTAL_DE_PONTOS[prova]})`);
  return p;
}
