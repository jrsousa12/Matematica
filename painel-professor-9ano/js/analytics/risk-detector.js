// Quem precisa do professor (função pura). Três níveis, com o motivo em frase simples:
// "risco" (Precisa de você): parou de estudar ou está errando mais do que acerta nesta semana.
// "atencao" (Acompanhar): estuda menos que a meta, acerta pouco ou está sem enviar. "ok" (Em dia).
// Limites da configuração: dias_sem_estudar, meta_sessoes_semana, risco_acerto_minimo, risco_dias_sem_exportar.

export const ACERTO_BOM = 60; // abaixo disso, acompanhar
export const MIN_RESPOSTAS_SEMANA = 10; // com menos que isso, o acerto da semana não acusa ninguém

// diasSemEstudar: desde a última missão (null = nunca fez). missoes7, respostas7 e acerto7: dos últimos 7 dias.
export function detectarRisco({ diasSemEstudar, missoes7, respostas7, acerto7, diasSemExportar }, config) {
  const graves = [], leves = [];
  const mede = respostas7 >= MIN_RESPOSTAS_SEMANA;
  if (diasSemEstudar === null) graves.push('Nunca fez uma missão');
  else if (diasSemEstudar > config.dias_sem_estudar) graves.push(`Sem estudar há ${diasSemEstudar} dias`);
  else if (missoes7 < config.meta_sessoes_semana) leves.push(`${missoes7} de ${config.meta_sessoes_semana} missões nesta semana`);
  if (mede && acerto7 < config.risco_acerto_minimo) graves.push(`Acerta ${acerto7}% nesta semana`);
  else if (mede && acerto7 < ACERTO_BOM) leves.push(`Acerta ${acerto7}% nesta semana`);
  if (diasSemExportar > config.risco_dias_sem_exportar) leves.push(`Sem enviar há ${diasSemExportar} dias`);
  const nivel = graves.length ? 'risco' : leves.length ? 'atencao' : 'ok';
  return { motivos: [...graves, ...leves], nivel };
}

// Cor de uma situação de domínio da habilidade (null = sem dados).
export function corSituacao(situacao) {
  return { reforco: 'vermelho', pratica: 'amarelo', dominada: 'verde' }[situacao] ?? 'cinza';
}
