// Os parâmetros do endereço, depois do "?": #/painel?aluno=123
export const parametros = () => new URLSearchParams(location.hash.split('?')[1] ?? '');
