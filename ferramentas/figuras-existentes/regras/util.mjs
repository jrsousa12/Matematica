// Peças comuns das regras de figura por habilidade.
// Divide o enunciado em frases (o ponto de "R$ 2.000,00" não separa, porque não é seguido de espaço e maiúscula).
export const frases = (t) => t.split(/(?<=[.?])\s+(?=[A-ZÁÉÍÓÚ(])/);

// Tipos de questão que ganham tabela por regra (os tipos novos ficam de fora).
export const TIPOS_COM_REGRA = ['multipla_escolha', 'numerica', 'verdadeiro_falso'];

// Questões da própria habilidade ("<hab>_qNNN") ainda sem figura. As antigas ("b10_q04") vêm da migração e não se mexem aqui.
export const candidatas = (questoes, hab) => questoes.filter((q) => q.ativa && !q.figura && !q.imagem && q.id.startsWith(`${hab}_q`) && TIPOS_COM_REGRA.includes(q.tipo));
