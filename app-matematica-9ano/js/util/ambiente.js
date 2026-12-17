// Ambiente: app principal (endereço normal) ou app tester (endereço com /teste/, publicado do ramo "teste").
// O tester usa nomes próprios para banco, preferências e caches, para nunca ler nem gravar por cima dos dados
// do app principal no mesmo aparelho (os dois endereços são o mesmo "site" para o navegador).

export const emTeste = (caminho) => /\/teste\//.test(caminho || '');
export const EM_TESTE = typeof location !== 'undefined' && emTeste(location.pathname);

// Nome de uma chave guardada no aparelho (localStorage): no tester ganha o prefixo "teste_".
export const chave = (nome, teste = EM_TESTE) => (teste ? `teste_${nome}` : nome);

// Marca a página como tester: faixa fixa no topo e "TESTE" no título da aba.
export function marcarAmbiente(doc = document) {
  if (!EM_TESTE) return;
  doc.documentElement.dataset.ambiente = 'teste';
  if (!doc.title.startsWith('TESTE')) doc.title = `TESTE · ${doc.title}`;
  if (doc.querySelector('.faixa-teste')) return;
  const faixa = doc.createElement('div');
  faixa.className = 'faixa-teste';
  faixa.setAttribute('role', 'note');
  faixa.textContent = 'Versão de TESTE: os dados daqui não são os do app principal.';
  doc.body.prepend(faixa);
}
