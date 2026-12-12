// Provas do ano (F5.1 e F5.2). Funções puras, sem banco nem tela.
// As datas vêm do calendario.json (campo "provas", montado pelo professor na aba Liberação do painel):
//   "provas": [ { "id": "b1", "nome": "a prova do 1º bimestre", "bimestre": 1, "data": "AAAA-MM-DD" } ]
// A contagem aparece até JANELA_CONTAGEM dias antes; na véspera e no dia da prova entra o plano da véspera.

import { diferencaDias } from '../util/datas.js';
import { percentualRecente } from './dominio.js';

export const JANELA_CONTAGEM = 21;
export const MAX_FICHAS_VESPERA = 3;
const DIA = /^\d{4}-\d{2}-\d{2}$/;

// A prova mais próxima que ainda não passou (hoje conta). Devolve { ...prova, faltam } ou null.
export function proximaProva(calendario, dia) {
  const lista = (calendario?.provas ?? [])
    .filter((p) => p && DIA.test(String(p.data)))
    .map((p) => ({ ...p, faltam: diferencaDias(dia, p.data) }))
    .filter((p) => p.faltam >= 0)
    .sort((a, b) => a.faltam - b.faltam);
  return lista[0] ?? null;
}

export const faseDaProva = (faltam) => (faltam === 0 ? 'dia' : faltam === 1 ? 'vespera' : 'contagem');
export const mostrarContagem = (prova) => Boolean(prova) && prova.faltam <= JANELA_CONTAGEM;

export function textoFaltam(prova) {
  const nome = prova.nome || 'a prova';
  if (prova.faltam === 0) return `Hoje é ${nome}`;
  if (prova.faltam === 1) return `Falta 1 dia para ${nome}`;
  return `Faltam ${prova.faltam} dias para ${nome}`;
}

// As habilidades abertas da prova (do bimestre dela; sem bimestre, todas) que mais pedem revisão:
// as de menor acerto recente primeiro; as sem respostas contam como 50%. Só as que têm lição ou questões abertas.
export function habilidadesParaRever({ habilidades, dominio, liberadas, comQuestao }, prova, max = MAX_FICHAS_VESPERA) {
  const abertas = new Set(liberadas.map((l) => l.codigo));
  const dom = new Map(dominio.map((d) => [d.habilidade, d]));
  const nota = (h) => {
    const d = dom.get(h.codigo);
    return (d?.ultimas?.length ? percentualRecente(d.ultimas) : null) ?? 50;
  };
  return habilidades
    .filter((h) => abertas.has(h.codigo) && (!comQuestao || comQuestao.has(h.codigo)) && (!prova?.bimestre || h.bimestre === prova.bimestre))
    .map((h) => ({ ...h, nota: nota(h) }))
    .sort((a, b) => a.nota - b.nota || a.ordem - b.ordem)
    .slice(0, max);
}
