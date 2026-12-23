// Liberação montada pelo professor (Fase 5, parte 5c). Funções puras, sem banco nem tela.
// Regra validada: a liberação segue sempre a ordem do ano. O professor abre "as N primeiras habilidades",
// cada uma com a data em que abre. Assim o calendario.json e o código curto L-XXXX (que só guarda N) concordam.
// Estado salvo na configuração do painel (chave "liberacao"): { ate: N, datas: { '9N1.5': 'AAAA-MM-DD' } }.

import { codigoLiberacao, ordenarHabilidades, habilidadesLiberadas } from '../compartilhado/motor/liberacao.js';

export const LIBERACAO_PADRAO = { ate: 0, datas: {}, provas: {}, pausas: [] };

// Provas do ano (F5.1): o aluno vê "Faltam N dias para ..." na tela inicial. O nome já traz o artigo.
export const PROVAS = [
  { id: 'b1', nome: 'a prova do 1º bimestre', bimestre: 1 }, { id: 'b2', nome: 'a prova do 2º bimestre', bimestre: 2 },
  { id: 'b3', nome: 'a prova do 3º bimestre', bimestre: 3 }, { id: 'b4', nome: 'a prova do 4º bimestre', bimestre: 4 },
  { id: 'saeb', nome: 'o SAEB', bimestre: null }
];

// Só as provas com data preenchida (AAAA-MM-DD), na ordem do ano.
export function provasDoEstado(estado) {
  return PROVAS.filter((p) => /^\d{4}-\d{2}-\d{2}$/.test(estado.provas?.[p.id] ?? ''))
    .map((p) => ({ ...p, data: estado.provas[p.id] })).sort((a, b) => a.data.localeCompare(b.data));
}

// Férias, recessos e feriados válidos, em ordem. Sem "até" (ou "até" antes do "de"), vale um dia.
export function pausasDoEstado(estado) {
  const data = (d) => /^\d{4}-\d{2}-\d{2}$/.test(d ?? '');
  return (estado.pausas ?? []).filter((p) => data(p.de))
    .map((p) => ({ nome: String(p.nome ?? '').trim() || 'Feriado', de: p.de, ate: data(p.ate) && p.ate >= p.de ? p.ate : p.de }))
    .sort((a, b) => a.de.localeCompare(b.de));
}

// As N primeiras habilidades do ano, cada uma com a data (a de hoje, se o professor não escolheu).
export function abertasNaOrdem(habilidades, estado, hojeDia) {
  return ordenarHabilidades(habilidades).slice(0, estado.ate)
    .map((h) => ({ ...h, desde: estado.datas?.[h.codigo] || hojeDia }));
}

// Conteúdo do calendario.json que o app baixa (mesmo formato de app-matematica-9ano/js/data/calendario.json).
export function montarCalendario(habilidades, estado, hojeDia) {
  return {
    versao: hojeDia,
    origem: 'gerado pelo painel do professor (aba Liberação); publicar em app-matematica-9ano/js/data/calendario.json',
    habilidades: abertasNaOrdem(habilidades, estado, hojeDia).map(({ codigo, desde }) => ({ codigo, desde })),
    provas: provasDoEstado(estado),
    pausas: pausasDoEstado(estado)
  };
}

export const textoCalendario = (calendario) => `${JSON.stringify(calendario, null, 2)}\n`;

export const codigoDoEstado = (estado) => codigoLiberacao(estado.ate);

// Avisos leves: habilidade que abre antes da anterior (o código abre tudo de uma vez, o calendário não).
export function avisosDatas(abertas) {
  const avisos = [];
  for (let i = 1; i < abertas.length; i++) {
    if (abertas[i].desde < abertas[i - 1].desde) {
      avisos.push(`${abertas[i].codigo} abre em data anterior à de ${abertas[i - 1].codigo}, que vem antes na ordem do ano.`);
    }
  }
  return avisos;
}

// Põe a mesma data em todas as habilidades abertas (devolve um estado novo).
export function mesmaData(habilidades, estado, dia) {
  const datas = { ...estado.datas };
  for (const h of ordenarHabilidades(habilidades).slice(0, estado.ate)) datas[h.codigo] = dia;
  return { ...estado, datas };
}

// Alunos cujo celular tem menos habilidades abertas do que o calendário do professor abre até hoje
// (último arquivo exportado). Devolve [{ ra, nome, noCelular, esperado }].
export function alunosAtrasados(itens, habilidades, calendario, hojeDia) {
  const esperado = habilidadesLiberadas({ habilidades, calendario, dia: hojeDia }).map((h) => h.codigo);
  if (!esperado.length) return [];
  return itens.map((i) => {
    const lista = i.liberacao?.habilidades ?? [];
    const noCelular = new Set(lista.map((h) => h.codigo ?? h.habilidade));
    return { ra: i.aluno.ra, nome: i.aluno.nome, convertido: i.aluno.convertido_de === '1.0', noCelular: noCelular.size, esperado: esperado.length,
      faltam: esperado.filter((c) => !noCelular.has(c)).length };
  }).filter((a) => !a.convertido && a.faltam > 0).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
}
