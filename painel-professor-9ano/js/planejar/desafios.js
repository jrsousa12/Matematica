// Desafios do bimestre montados pelo professor (P6c). Funções puras, sem banco nem tela.
// O código sai das mesmas funções do app (js/compartilhado/motor/desafio.js, cópia idêntica): o aluno digita no campo do
// simulado e o app reconhece o "D-". O registro vai para a tabela "simulados" com tipo 'desafio' (sem tabela nova).

import { criarCodigoDesafio, lerCodigoDesafio, bateu, TENTATIVAS } from '../compartilhado/motor/desafio.js';
import { mascaraDe, habilidadesDoCodigo } from '../compartilhado/motor/codigo-simulado.js';

export { TENTATIVAS };

export const ehDesafio = (registro) => registro?.tipo === 'desafio';

export function novoDesafioSalvo({ nome, bimestre, escolhidas, quantidade, semente, conteudo, agora }) {
  const mascara = mascaraDe(conteudo.habilidades, bimestre, escolhidas);
  const codigo = criarCodigoDesafio({ bimestre, mascara, quantidade, semente });
  return {
    tipo: 'desafio', codigo, nome: String(nome || '').trim() || `Desafio do ${bimestre}º bimestre`, criado_em: agora,
    bimestre, habilidades: habilidadesDoCodigo(lerCodigoDesafio(codigo), conteudo.habilidades).codigos,
    quantidade, semente, content_version: conteudo.content_version
  };
}

// Quantas questões as habilidades escolhidas têm (opcoes = opcoesDoBimestre) e se dão para as 3 tentativas sem repetir.
export function folgaDasTentativas(opcoes, escolhidas, quantidade) {
  const disponiveis = opcoes.filter((o) => escolhidas.includes(o.codigo)).reduce((t, o) => t + o.questoes, 0);
  const precisa = quantidade * TENTATIVAS;
  return { disponiveis, precisa, faltam: Math.max(0, precisa - disponiveis) };
}

const melhorDe = (tentativas) => tentativas.reduce((m, t) => (t.acertos / t.total > (m ? m.acertos / m.total : -1) ? t : m), null);

// Situação de um aluno neste desafio: liberou | esgotou | tentando | nao_fez.
export function situacaoDoAluno(tentativas) {
  if (tentativas.some((t) => bateu(t.acertos, t.total))) return 'liberou';
  if (tentativas.length >= TENTATIVAS) return 'esgotou';
  return tentativas.length ? 'tentando' : 'nao_fez';
}

// O desafio de um código na exportação do aluno (null se ele nunca abriu).
export const desafioDoAluno = (item, codigo) => (item.liberacao?.desafios ?? []).find((d) => d.codigo === codigo) ?? null;

// Resultados por desafio: um por registro salvo, com TODOS os alunos importados (quem não fez aparece como "nao_fez").
export function resultadosDesafios(base, salvos) {
  return salvos.filter(ehDesafio).map((d) => {
    const alunos = base.map((item) => {
      const tentativas = desafioDoAluno(item, d.codigo)?.tentativas ?? [];
      const melhor = melhorDe(tentativas);
      return {
        ra: item.aluno.ra, nome: item.aluno.nome, tentativas, melhor, situacao: situacaoDoAluno(tentativas),
        percentual: melhor ? Math.round((100 * melhor.acertos) / melhor.total) : null
      };
    }).sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    const fizeram = alunos.filter((a) => a.tentativas.length);
    return {
      ...d, alunos, fizeram: fizeram.length, liberaram: alunos.filter((a) => a.situacao === 'liberou').length,
      tentando: alunos.filter((a) => a.situacao === 'tentando').length,
      media: fizeram.length ? Math.round(fizeram.reduce((t, a) => t + a.percentual, 0) / fizeram.length) : null
    };
  }).sort((a, b) => String(b.criado_em ?? '').localeCompare(String(a.criado_em ?? '')));
}

// Linhas da ficha do aluno: um por desafio que ele abriu.
export function desafiosParaFicha(item) {
  return (item.liberacao?.desafios ?? []).map((d) => ({
    codigo: d.codigo, bimestre: d.bimestre, tentativas: d.tentativas, situacao: situacaoDoAluno(d.tentativas)
  }));
}
