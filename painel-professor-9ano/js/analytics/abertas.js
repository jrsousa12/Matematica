// Atividades abertas (F10.4): o que cada aluno escreveu, junto com a correção. Funções puras.
// item = item de lerBase(): { aluno, abertas: [{ atividade, texto, enviada_em }], correcoes: [{ atividade, marca, comentario, resposta_em, pendente }] }.

const porHora = (a, b) => String(a.enviada_em).localeCompare(String(b.enviada_em));

// Uma linha por atividade que o aluno enviou. situacao: 'corrigir' ou a marca; a correção só vale para o último envio.
export function abertasDoAluno(item) {
  const por = new Map();
  for (const e of [...(item.abertas ?? [])].sort(porHora)) por.set(e.atividade, [...(por.get(e.atividade) ?? []), e]);
  return [...por].map(([atividade, lista]) => {
    const ultimo = lista.at(-1);
    const correcao = (item.correcoes ?? []).find((c) => c.atividade === atividade) ?? null;
    const vale = correcao?.resposta_em === ultimo.enviada_em;
    return { atividade, ultimo, envios: lista.length, correcao, situacao: vale ? correcao.marca : 'corrigir' };
  });
}

// Cada atividade publicada com quem respondeu: primeiro o que falta corrigir, do envio mais antigo para o mais novo.
export function quadroDasAbertas(atividades, base) {
  const linhas = base.flatMap((item) => abertasDoAluno(item).map((x) => ({ ...x, ra: item.aluno.ra, nome: item.aluno.nome })));
  return atividades.map((a) => {
    const alunos = linhas.filter((l) => l.atividade === a.id)
      .sort((x, y) => (x.situacao !== 'corrigir') - (y.situacao !== 'corrigir') || porHora(x.ultimo, y.ultimo));
    return { ...a, alunos, paraCorrigir: alunos.filter((l) => l.situacao === 'corrigir').length };
  });
}
