// Tour da primeira vez (P4c): 3 telas contadas pelo astronauta. Só texto e pose; o desenho está em js/ui/tour.js.
import { primeiroNome } from './falas.js';

export function telasDoTour(nome) {
  const primeiro = primeiroNome(nome);
  return [
    { pose: 'acenando', titulo: primeiro ? `Oi, ${primeiro}! Eu sou o seu guia.` : 'Oi! Eu sou o seu guia.',
      texto: 'O céu é o seu ano: cada estrela é uma habilidade de Matemática e acende quando você a domina.' },
    { pose: 'flutuando', titulo: 'Uma missão por dia',
      texto: '8 questões, cerca de 10 minutos. Acertos dão XP e moedas, e a sua sequência de dias cresce.' },
    { pose: 'feliz', titulo: 'A folha é o estudo',
      texto: 'Lições curtas, exemplos passo a passo e uma ficha-resumo para revisar antes da prova. Vamos lá?' }
  ];
}
