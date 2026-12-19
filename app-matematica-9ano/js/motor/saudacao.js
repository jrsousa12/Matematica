// Saudação da Início (P3a): cumprimento pela hora e frase curta do momento. Função pura, sem tela.

export function periodo(hora) {
  if (hora < 5) return 'Boa noite';
  if (hora < 12) return 'Bom dia';
  if (hora < 18) return 'Boa tarde';
  return 'Boa noite';
}

// r: o resumo da Início (resumoHome). Devolve a frase do balão, sempre curta e sem bronca.
export function fraseDoMomento(r) {
  const s = r.sessaoEmAndamento;
  if (s && s.tipo !== 'desafio') return 'Você deixou uma sessão aberta. Bora terminar?';
  if (r.semLiberacao) return 'O professor ainda vai liberar as habilidades. Já já começa!';
  if (!r.podeMissao) return 'As questões chegam em breve. Dá uma olhada no Estudar enquanto isso.';
  if (r.sessoesHoje > 0) return 'Missão de hoje feita. Quer praticar mais um pouco?';
  if (r.streak === 'pendente_hoje') return `Sua sequência de ${r.progresso.streak_atual} dias depende da missão de hoje.`;
  return 'Bora? A missão de hoje já está pronta.';
}

export const saudacao = (nome, hora) => `${periodo(hora)}, ${nome}!`;
