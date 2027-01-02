// A tela "Hoje": a turma por nível, o que retomar em aula, o que está para fazer e o resumo da semana. Funções puras.
// base: a de lerBase(); turma: a de calcularTurma() (alunos com nivel e motivos).
import { somarDias } from '../util/datas.js';

export const MIN_RETOMAR = 8; // respostas da turma para a habilidade entrar na lista
export const ACERTO_FIRME = 80; // daqui para cima a turma domina: não precisa retomar
const dia = (iso) => String(iso).slice(0, 10);
const PESO = { risco: 0, atencao: 1, ok: 2 };

export const compararNivel = (a, b) => PESO[a.risco.nivel] - PESO[b.risco.nivel]
  || b.risco.motivos.length - a.risco.motivos.length || a.nome.localeCompare(b.nome, 'pt-BR');
export const porNivel = (alunos) => [...alunos].sort(compararNivel);

function contar(respostas) {
  const por = new Map();
  for (const r of respostas) {
    const h = por.get(r.habilidade) ?? { total: 0, acertos: 0, erros: new Map(), alunos: new Set() };
    h.total += 1;
    h.alunos.add(r.ra);
    if (r.correta) h.acertos += 1;
    else h.erros.set(r.questao_id, (h.erros.get(r.questao_id) ?? 0) + 1);
    por.set(r.habilidade, h);
  }
  return por;
}

// As habilidades em que a turma mais errou nos últimos 7 dias (sem respostas na semana: desde o começo).
export function retomar(base, hojeDia, quantas = 3) {
  const todas = base.flatMap((i) => i.respostas.map((r) => ({ ...r, ra: i.aluno.ra }))).filter((r) => dia(r.respondida_em) <= hojeDia);
  const desde = somarDias(hojeDia, -6);
  let semana = true;
  let conta = contar(todas.filter((r) => dia(r.respondida_em) >= desde));
  if (![...conta.values()].some((h) => h.total >= MIN_RETOMAR)) { conta = contar(todas); semana = false; }
  const lista = [...conta].filter(([, h]) => h.total >= MIN_RETOMAR)
    .map(([codigo, h]) => ({
      codigo, respostas: h.total, alunos: h.alunos.size, acerto: Math.round((100 * h.acertos) / h.total),
      questoes: [...h.erros].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, 5).map(([id]) => id)
    }))
    .filter((h) => h.acerto < ACERTO_FIRME)
    .sort((a, b) => a.acerto - b.acerto || b.respostas - a.respostas);
  return { semana, medidas: [...conta.values()].filter((h) => h.total >= MIN_RETOMAR).length, lista: lista.slice(0, quantas) };
}

// O que espera uma ação do professor, cada um com o lugar onde se resolve. Só entra o que tem número.
export function pendencias({ paraCorrigir, avisos, semEnviar }) {
  return [
    { id: 'abertas', n: paraCorrigir, texto: paraCorrigir === 1 ? 'resposta aberta para corrigir' : 'respostas abertas para corrigir', onde: '#/abertas' },
    { id: 'avisos', n: avisos, texto: avisos === 1 ? 'aviso de erro em questão' : 'avisos de erro em questões', onde: '#/turma?ver=avisos' },
    { id: 'envio', n: semEnviar, texto: semEnviar === 1 ? 'aluno sem enviar o progresso' : 'alunos sem enviar o progresso', onde: '#/painel?situacao=alerta' }
  ].filter((p) => p.n > 0);
}

// Resumo da semana em texto, para copiar, compartilhar ou imprimir. comNomes: false não leva nome de aluno.
export function resumoDaSemana({ turmaNome, turma, retomar: r, titulos, hojeDia, comNomes = false }) {
  const desde = somarDias(hojeDia, -6).split('-').reverse().slice(0, 2).join('/'), fim = hojeDia.split('-').reverse().slice(0, 2).join('/');
  const estudaram = turma.alunos.filter((a) => a.missoes7 > 0).length;
  const respostas = turma.alunos.reduce((t, a) => t + a.respostas7, 0);
  const acertos = turma.alunos.reduce((t, a) => t + Math.round((a.respostas7 * (a.acerto7 ?? 0)) / 100), 0);
  const precisam = porNivel(turma.alunos).filter((a) => a.risco.nivel === 'risco');
  const linhas = [`${turmaNome}: semana de ${desde} a ${fim}`,
    `Estudaram: ${estudaram} de ${turma.alunos.length} alunos.`,
    respostas ? `Acerto da turma: ${Math.round((100 * acertos) / respostas)}% em ${respostas} respostas.` : 'Ninguém respondeu nesta semana.'];
  if (r.lista.length) linhas.push('Retomar em aula:', ...r.lista.map((h) => `- ${h.codigo} ${titulos.get(h.codigo) ?? ''}: ${h.acerto}% de acerto`));
  if (precisam.length) {
    linhas.push(comNomes ? 'Precisam de atenção:' : `Precisam de atenção: ${precisam.length} ${precisam.length === 1 ? 'aluno' : 'alunos'}.`);
    if (comNomes) linhas.push(...precisam.map((a) => `- ${a.nome}: ${a.risco.motivos.join(', ').toLowerCase()}`));
  }
  return linhas.join('\n');
}
