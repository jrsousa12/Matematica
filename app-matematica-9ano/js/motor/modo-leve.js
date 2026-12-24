// Modo leve (repaginação P1d): decide se o app corta as animações pesadas num celular lento.
// Duas pistas: o que o aparelho diz de si (núcleos, memória, economia de dados) e a fluidez medida
// nos primeiros segundos de uso (intervalo entre quadros). "Reduzir movimento" do celular não passa por
// aqui: ele corta tudo (css/configuracoes.css). Função pura, sem navegador.

export const LIMITES = {
  nucleos: 2, // até 2 núcleos de processador
  memoria: 1, // até 1 GB de memória (o navegador arredonda: 0,25, 0,5, 1, 2...)
  quadroLento: 50, // quadro que levou mais de 50 ms (menos de 20 por segundo)
  fracaoLenta: 0.25, // 1 em cada 4 quadros lentos já trava a olho nu
  minQuadros: 20 // com menos quadros que isso não deu para medir (aba escondida, por exemplo)
};

export const ESCOLHAS_MODO_LEVE = ['auto', 'completo'];

// O aparelho se declara fraco? Valores ausentes (iPhone não informa a memória) não contam.
export function sinaisLentos({ nucleos, memoria, economia } = {}) {
  if (economia === true) return true;
  if (Number.isFinite(nucleos) && nucleos > 0 && nucleos <= LIMITES.nucleos) return true;
  return Number.isFinite(memoria) && memoria > 0 && memoria <= LIMITES.memoria;
}

// Intervalos entre quadros (ms). Ruim quando 1 em cada 4 passa de 50 ms.
export function fluidezRuim(intervalos = []) {
  const validos = intervalos.filter((v) => Number.isFinite(v) && v > 0);
  if (validos.length < LIMITES.minQuadros) return false;
  const lentos = validos.filter((v) => v > LIMITES.quadroLento).length;
  return lentos / validos.length >= LIMITES.fracaoLenta;
}

// "completo" (o aluno pediu as animações completas) vence tudo; no automático, basta uma das pistas.
export function decidirLeve({ escolha = 'auto', sinais = {}, medidoLento = false } = {}) {
  if (escolha === 'completo') return false;
  return sinaisLentos(sinais) || medidoLento === true;
}
