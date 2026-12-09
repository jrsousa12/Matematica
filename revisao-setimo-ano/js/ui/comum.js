// Ajudantes de interface: escapar texto e guardar recordes no aparelho.

export function esc(valor) {
  const d = document.createElement('div');
  d.textContent = valor ?? '';
  return d.innerHTML;
}

// Recordes ficam só neste aparelho. Se o navegador bloquear, o app funciona sem eles.
const CHAVE = 'revisao7-recordes';

function lerTodos() {
  try { return JSON.parse(localStorage.getItem(CHAVE)) || {}; } catch { return {}; }
}

export function lerRecorde(nome) {
  return lerTodos()[nome] ?? null;
}

// Guarda o valor se for melhor que o anterior. maiorMelhor=false para "menos tentativas".
export function salvarRecorde(nome, valor, maiorMelhor = true) {
  const todos = lerTodos();
  const antigo = todos[nome];
  const melhorou = antigo == null || (maiorMelhor ? valor > antigo : valor < antigo);
  if (melhorou) {
    todos[nome] = valor;
    try { localStorage.setItem(CHAVE, JSON.stringify(todos)); } catch { /* sem armazenamento */ }
  }
  return melhorou;
}
