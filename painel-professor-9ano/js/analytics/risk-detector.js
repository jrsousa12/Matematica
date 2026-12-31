// Quem precisa do professor (função pura). Três níveis, com o motivo em frase simples:
// "risco" (Precisa de você): parou de estudar ou está errando mais do que acerta nesta semana.
// "atencao" (Acompanhar): estuda menos que a meta, acerta pouco ou está sem enviar. "ok" (Em dia).
// Limites da configuração: dias_sem_estudar, meta_sessoes_semana, risco_acerto_minimo, risco_dias_sem_exportar.

export const ACERTO_BOM = 60; // abaixo disso, acompanhar
export const MIN_RESPOSTAS_SEMANA = 10; // com menos que isso, o acerto da semana não acusa ninguém

// diasSemEstudar: desde a última atividade de qualquer tipo (null = nenhuma). missoes7, respostas7 e acerto7: dos últimos 7 dias.
// parado: dias de férias, recesso ou feriado em cada conta. Eles não contam, e a meta da semana encolhe na mesma proporção.
export function detectarRisco({ diasSemEstudar, missoes7, respostas7, acerto7, diasSemExportar }, config, parado = { estudo: 0, envio: 0, semana: 0 }) {
  const estudo = diasSemEstudar - parado.estudo, envio = diasSemExportar - parado.envio;
  const meta = Math.round((config.meta_sessoes_semana * (7 - parado.semana)) / 7);
  const dias = (n, fora) => `${n} dias${fora ? ', sem contar a pausa' : ''}`;
  const graves = [], leves = [];
  const mede = respostas7 >= MIN_RESPOSTAS_SEMANA;
  if (diasSemEstudar === null) graves.push('Ainda não começou a estudar');
  else if (estudo > config.dias_sem_estudar) graves.push(`Sem estudar há ${dias(estudo, parado.estudo)}`);
  else if (missoes7 < meta) leves.push(`${missoes7} de ${meta} ${meta === 1 ? 'missão' : 'missões'} nesta semana`);
  if (mede && acerto7 < config.risco_acerto_minimo) graves.push(`Acerta ${acerto7}% nesta semana`);
  else if (mede && acerto7 < ACERTO_BOM) leves.push(`Acerta ${acerto7}% nesta semana`);
  if (envio > config.risco_dias_sem_exportar) leves.push(`Sem enviar há ${dias(envio, parado.envio)}`);
  const nivel = graves.length ? 'risco' : leves.length ? 'atencao' : 'ok';
  return { motivos: [...graves, ...leves], nivel };
}

// Cor de uma situação de domínio da habilidade (null = sem dados).
export function corSituacao(situacao) {
  return { reforco: 'vermelho', pratica: 'amarelo', dominada: 'verde' }[situacao] ?? 'cinza';
}
