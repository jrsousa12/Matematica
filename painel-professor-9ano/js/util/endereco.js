// Os parâmetros do endereço, depois do "?": #/painel?aluno=123
export const parametros = () => new URLSearchParams(location.hash.split('?')[1] ?? '');

// Lê e tira do endereço: a tela que se refaz sozinha não abre de novo o que o professor já fechou, e tocar outra vez no
// mesmo aluno funciona. Chamar antes de qualquer espera, com o endereço ainda sendo o desta tela.
export function usarParametros() {
  const p = parametros();
  if (location.hash.includes('?')) history.replaceState(history.state, '', location.hash.split('?')[0]);
  return p;
}
