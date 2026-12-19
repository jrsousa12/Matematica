// Céu da Constelação (repaginação P1c, 19/12/2026): o aluno escolhe "céu escuro" (sempre estrelado)
// ou "dia e noite" (claro das 6h às 18h, estrelado no resto). Função pura, sem tela: js/ui/ceu-dia.js aplica.

export const MODOS_CEU = ['escuro', 'dia-noite'];
export const HORA_DIA = 6;   // a partir das 6h o céu clareia
export const HORA_NOITE = 18; // a partir das 18h volta o céu estrelado

// 'dia' ou 'noite' no momento pedido (hora local do aparelho).
export function ceuDoMomento(modo, data = new Date()) {
  if (modo !== 'dia-noite') return 'noite';
  const h = data.getHours();
  return h >= HORA_DIA && h < HORA_NOITE ? 'dia' : 'noite';
}
