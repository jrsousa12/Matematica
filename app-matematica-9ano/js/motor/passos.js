// Resolução passo a passo (F10.2): regra pura do quadro que abre na correção.
// questao.resolucao = [{ texto, conta?, figura? }]; o aluno avança e volta no próprio ritmo.

export const temPassos = (q) => Array.isArray(q?.resolucao) && q.resolucao.length > 1;

export const ehUltimo = (passos, i) => i === passos.length - 1;

// A figura mais recente vale até outro passo trazer uma nova (null = nenhuma até aqui).
export const figuraNoPasso = (passos, i) => passos.slice(0, i + 1).filter((p) => p.figura).at(-1)?.figura ?? null;

// No último passo, "voltar" recomeça do primeiro (Ver de novo).
export const passoAnterior = (passos, i) => (ehUltimo(passos, i) ? 0 : Math.max(0, i - 1));

// Conta com um só sinal de igual: os dois lados, para alinhar pelo igual como no caderno (senão null).
export function ladosDaConta(conta) {
  const lados = String(conta ?? '').split(' = ');
  return lados.length === 2 ? lados : null;
}
