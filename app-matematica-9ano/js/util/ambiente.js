// Ambiente: app principal (endereço normal) ou app tester (endereço com /teste/, publicado do ramo "teste").
// O tester usa nomes próprios para banco, preferências e caches, para nunca ler nem gravar por cima dos dados
// do app principal no mesmo aparelho (os dois endereços são o mesmo "site" para o navegador).

export const emTeste = (caminho) => /\/teste\//.test(caminho || '');
export const EM_TESTE = typeof location !== 'undefined' && emTeste(location.pathname);

// O tester tem dois modos, cada um com dados próprios: "tudo liberado" (o de sempre) e "aluno começando" (do zero,
// com as travas de um aluno). A escolha fica nesta chave; o modo é lido ao abrir, e trocar recarrega o app.
export const CHAVE_MODO = 'teste_mat9_modo_comum';
const lerModo = () => { try { return localStorage.getItem(CHAVE_MODO) === '1'; } catch { return false; } };
export const MODO_COMUM = EM_TESTE && lerModo();
export const TUDO_LIBERADO = EM_TESTE && !MODO_COMUM;

// Nome de uma chave guardada no aparelho (localStorage): no tester ganha o prefixo "teste_" (ou "teste_comum_").
export const chave = (nome, teste = EM_TESTE, comum = MODO_COMUM) => (teste ? `teste_${comum ? 'comum_' : ''}${nome}` : nome);

export function trocarModo(comum) {
  if (comum) localStorage.setItem(CHAVE_MODO, '1');
  else localStorage.removeItem(CHAVE_MODO);
  history.replaceState(null, '', '#/home');
  location.reload();
}

// Cartão "Modo de teste" das Configurações (só no tester).
export function cartaoModoTeste(teste = EM_TESTE, comum = MODO_COMUM) {
  if (!teste) return '';
  const botao = (modo, texto, ligado) => `<button type="button" data-modo-teste="${modo}" aria-pressed="${ligado}">${texto}</button>`;
  return `<section class="card pilha-sm grade-2__inteiro"><h2>Modo de teste</h2>
    <p class="pequeno suave">Cada modo guarda o seu próprio progresso. Trocar não apaga nada.</p>
    <div class="meta-barra" role="group" aria-label="Modo de teste">${botao('tudo', 'Tudo liberado', !comum)}${botao('comum', 'Aluno começando', comum)}</div></section>`;
}

export function ligarModoTeste(container) {
  container.querySelectorAll('[data-modo-teste]').forEach((b) => b.addEventListener('click', () => {
    if (b.getAttribute('aria-pressed') !== 'true') trocarModo(b.dataset.modoTeste === 'comum');
  }));
}

// Marca a página como tester: faixa fixa no topo e "TESTE" no título da aba.
export function marcarAmbiente(doc = document) {
  if (!EM_TESTE) return;
  doc.documentElement.dataset.ambiente = 'teste';
  if (!doc.title.startsWith('TESTE')) doc.title = `TESTE · ${doc.title}`;
  if (doc.querySelector('.faixa-teste')) return;
  const faixa = doc.createElement('div');
  faixa.className = 'faixa-teste';
  faixa.setAttribute('role', 'note');
  faixa.textContent = MODO_COMUM ? 'TESTE · Aluno começando' : 'TESTE: dados separados do app principal';
  if (MODO_COMUM) { // o botão de volta aparece em todas as telas, até no cadastro
    const voltar = doc.createElement('button');
    voltar.type = 'button';
    voltar.textContent = 'Voltar ao tudo liberado';
    voltar.addEventListener('click', () => trocarModo(false));
    faixa.append(voltar);
  }
  doc.body.prepend(faixa);
  // A barra de cima (e o brasão preso na montagem) para logo abaixo da faixa, com qualquer altura e tamanho de letra.
  new ResizeObserver(() => doc.documentElement.style.setProperty('--alto-faixa', `${faixa.offsetHeight}px`)).observe(faixa);
}
