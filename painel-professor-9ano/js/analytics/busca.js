// Busca única do painel: telas e ações, alunos, habilidades e questões. Funções puras.
export const ACOES = [
  ['Liberar habilidades', '#/liberacao', 'liberar abrir conteudo calendario codigo'],
  ['Montar um simulado', '#/codigos?parte=simulado', 'simulado prova codigo'],
  ['Montar um desafio', '#/codigos?parte=desafio', 'desafio codigo atividade extra par'],
  ['Montar uma revisão', '#/codigos?parte=revisao', 'revisao codigo projetar sala habilidades'],
  ['Projetar uma questão', '#/questoes', 'projetor projetar questao sala'],
  ['Corrigir atividades abertas', '#/abertas', 'corrigir abertas respostas explicar'],
  ['Lista da chamada e códigos dos alunos', '#/turma', 'chamada codigos ligar termo senha esqueceu'],
  ['Situação por habilidade', '#/habilidades', 'habilidades dominio reforco'],
  ['Contas do dia', '#/contas', 'contas tabuada degrau'],
  ['Receber arquivos dos alunos', '#/arquivos?parte=receber', 'importar arquivo json receber'],
  ['Relatórios em PDF e planilha', '#/arquivos?parte=relatorios', 'relatorio exportar pdf csv'],
  ['Documentos para imprimir', '#/arquivos?parte=imprimir', 'documentos termo lgpd diagnostica'],
  ['Configurações, PIN e cópia de segurança', '#/config', 'configuracoes ajustes pin backup copia tema apagar']
];

// Sem acento, e "frações" igual a "fração".
export const simplificar = (t) => String(t ?? '').normalize('NFD').replace(/[\u0300-\u036f]/g, '').toLowerCase().replace(/oes\b/g, 'ao');
const semTags = (html) => String(html ?? '').replace(/<[^>]*>/g, ' ');

// Devolve [{ grupo, titulo, detalhe, onde }]. Sem texto, só as ações. Cada grupo traz no máximo 6.
export function buscar(texto, { alunos = [], habilidades = [], questoes = [] } = {}) {
  const termos = simplificar(texto).split(/\s+/).filter(Boolean);
  const tem = (alvo) => { const s = simplificar(alvo); return termos.every((t) => s.includes(t)); };
  const acoes = ACOES.filter(([t, , chaves]) => tem(`${t} ${chaves}`))
    .map(([titulo, onde]) => ({ grupo: 'Ir para', titulo, detalhe: '', onde }));
  if (!termos.length) return acoes;
  const grupo = (lista, filtro, montar) => lista.filter(filtro).slice(0, 6).map(montar);
  const longo = termos.join('').length >= 3; // questão só com 3 letras ou mais, senão aparece tudo
  return [
    ...grupo(alunos, (a) => tem(`${a.nome} ${a.ra}`), (a) => ({ grupo: 'Alunos', titulo: a.nome, detalhe: `Código ${a.ra}`, onde: `#/painel?aluno=${encodeURIComponent(a.ra)}` })),
    ...grupo(habilidades, (h) => tem(`${h.codigo} ${h.titulo}`), (h) => ({ grupo: 'Habilidades', titulo: `${h.codigo} ${h.titulo}`, detalhe: `${h.bimestre}º bimestre`, onde: `#/habilidades?hab=${h.codigo}` })),
    ...acoes,
    ...grupo(questoes, (q) => longo && tem(`${q.id} ${semTags(q.enunciado)}`), (q) => ({ grupo: 'Questões', titulo: q.id, detalhe: semTags(q.enunciado).slice(0, 80), onde: `#/questoes?q=${encodeURIComponent(q.id)}` }))
  ];
}
