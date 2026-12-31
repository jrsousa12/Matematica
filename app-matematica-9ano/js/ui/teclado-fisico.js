// Teclado do computador nas questões (parte V5d): A, B, C, D (ou 1 a 4; E ou 5 nas de olimpíada) escolhem a alternativa; V e F no
// verdadeiro ou falso; na numérica, números, vírgula, sinal de menos e barra vão para o visor, Backspace apaga e
// Enter confere. Depois da correção, o Enter aperta "Próxima questão" (o botão já recebe o foco em pratica.js).
// O ouvinte fica no documento e se desliga sozinho quando a questão sai da tela.

const LETRAS = { a: 'A', b: 'B', c: 'C', d: 'D', e: 'E', 1: 'A', 2: 'B', 3: 'C', 4: 'D', 5: 'E' };
const VF = { v: 'V', f: 'F' };
const DIGITAVEIS = /^[0-9,/-]$/;

function ignorar(e, campo) {
  if (e.ctrlKey || e.metaKey || e.altKey || e.repeat) return true;
  if (document.querySelector('.modal-fundo')) return true; // janela aberta: as teclas são dela
  const alvo = e.target;
  if (alvo === campo) return true; // digitando no próprio visor: o navegador já cuida
  return alvo instanceof HTMLElement && (alvo.matches('input, textarea, select') || alvo.isContentEditable);
}

export function ligarTecladoFisico(container, q) {
  const secao = container.querySelector('[data-formato]') || container;
  const campo = container.querySelector('#digitado');
  const ouvinte = (e) => {
    if (!secao.isConnected) { document.removeEventListener('keydown', ouvinte); return; }
    if (ignorar(e, campo)) return;
    const tecla = e.key.length === 1 ? e.key.toLowerCase() : e.key;
    let botao = null;
    if (q.tipo === 'numerica' && campo && !campo.readOnly) {
      if (tecla === 'Enter') botao = container.querySelector('#conferir');
      else if (tecla === 'Backspace') botao = container.querySelector('[data-tecla="apagar"]');
      else if (DIGITAVEIS.test(tecla) || tecla === '.') botao = container.querySelector(`[data-tecla="${tecla === '.' ? ',' : tecla}"]`);
    } else {
      const valor = q.tipo === 'verdadeiro_falso' ? VF[tecla] : LETRAS[tecla];
      if (valor) botao = container.querySelector(`.alternativa[data-valor="${valor}"]`);
    }
    if (!botao || botao.disabled) return;
    e.preventDefault();
    botao.click();
  };
  document.addEventListener('keydown', ouvinte);
}
