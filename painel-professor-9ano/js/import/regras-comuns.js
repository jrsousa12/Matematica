// Conferências usadas pelos dois formatos de exportação (1.0 e 2.0). Funções puras.

export const ehObjeto = (v) => v !== null && typeof v === 'object' && !Array.isArray(v);
export const ehNumero = (v) => typeof v === 'number' && Number.isFinite(v);
export const ehTexto = (v) => typeof v === 'string' && v.trim() !== '';

const numeroOuNada = (v) => v === undefined || v === null || ehNumero(v);

const NUMEROS_PROGRESSO = ['xp_total', 'nivel', 'moedas', 'streak_atual', 'streak_recorde', 'freezes_usados_semana'];

// Nível 2: perfil, progresso, turma, data e as listas obrigatórias.
export function estruturaBasica(s, listas) {
  const erros = [];
  if (!ehObjeto(s.perfil)) erros.push('Falta o bloco "perfil".');
  else if (!ehTexto(s.perfil.ra)) erros.push('O código do aluno (perfil.ra) está ausente ou vazio.');
  if (!ehObjeto(s.progresso)) erros.push('Falta o bloco "progresso".');
  if (!ehTexto(s.turma_codigo)) erros.push('Falta o código da turma.');
  if (!ehTexto(s.exported_at)) erros.push('Falta a data de exportação.');
  for (const lista of listas) {
    if (!Array.isArray(s[lista])) erros.push(`Falta a lista "${lista}".`);
  }
  return erros;
}

// Nível 3: nome, data de exportação e números do progresso.
export function valoresBasicos(s) {
  const erros = [];
  if (!ehTexto(s.perfil.nome)) erros.push('O nome do aluno está ausente ou vazio.');
  if (Number.isNaN(Date.parse(s.exported_at))) erros.push('A data de exportação não é válida.');
  for (const campo of NUMEROS_PROGRESSO) {
    const v = s.progresso[campo];
    if (!ehNumero(v)) erros.push(`progresso.${campo} deve ser um número (veio ${JSON.stringify(v)}).`);
    else if (v < 0) erros.push(`progresso.${campo} não pode ser negativo (veio ${v}).`);
  }
  const nivel = s.progresso.nivel;
  if (ehNumero(nivel) && (nivel < 1 || nivel > 10)) erros.push(`progresso.nivel deve estar entre 1 e 10 (veio ${nivel}).`);
  // Números que o painel mostra: texto no lugar deles é arquivo adulterado (poderia virar código na tela).
  if (!numeroOuNada(s.export_log?.total_exportacoes)) erros.push('export_log.total_exportacoes deve ser um número.');
  if (s.sessoes?.some((x) => !numeroOuNada(x?.xp_ganho))) erros.push('O XP de uma sessão deve ser um número.');
  s.badges.forEach((x, i) => {
    if (!ehObjeto(x) || !ehTexto(x.id)) erros.push(`Badge ${i + 1} sem identificador.`);
  });
  return erros;
}
