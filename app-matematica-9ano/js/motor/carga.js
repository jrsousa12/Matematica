// Tela de abertura (regras puras): qual frase mostrar e quanto do carregamento já passou.

export const FRASES = {
  nova: ['Preparando a versão nova', 'Seu progresso está guardado.'],
  comum: ['Abrindo o seu céu...', ''],
  primeira: ['Preparando as questões', 'Só na primeira vez. Depois abre rápido.']
};

// versaoVista/versaoAtual: a versão da última abertura e a que está no controle agora; abriu: já abriu até o fim antes.
export function situacaoDaCarga({ versaoVista = null, versaoAtual = null, abriu = false } = {}) {
  if (versaoVista && versaoAtual && versaoVista !== versaoAtual) return 'nova';
  return versaoVista || abriu ? 'comum' : 'primeira';
}

// Fim de cada etapa do boot (js/app.js), de 0 a 1.
const ETAPAS = { inicio: 0.08, aparelho: 0.15, conteudo: 0.35, bimestres: 0.85, rotina: 0.93, pronto: 1 };

// "bimestres" avança aos poucos (parte = quantos já chegaram, de 0 a 1).
export function avancoDaCarga(etapa, parte = 1) {
  if (etapa === 'bimestres') return ETAPAS.conteudo + (ETAPAS.bimestres - ETAPAS.conteudo) * Math.min(1, Math.max(0, parte));
  return ETAPAS[etapa] ?? 0;
}
