// Aviso de versão nova do painel (mesma ideia de app-matematica-9ano/js/ui/aviso-versao.js).
// Quando a versão nova assume, aparece uma faixa fixa com "Atualizar"; depois de atualizar (pelo botão ou ao
// abrir o painel de novo), aparece uma vez "Painel atualizado para a versão X", com "Ok" para fechar.
// Procura versão nova ao abrir, ao voltar para a aba e quando a internet volta.
import { chave } from '../util/ambiente.js';

const CHAVE = chave('painel_versao_vista');
const curta = (v) => (v ? String(v).replace(/^.*-v/, '') : null); // 'painel-v1.3.2' vira '1.3.2'

function perguntarVersao() {
  const sw = navigator.serviceWorker.controller;
  if (!sw) return Promise.resolve(null);
  return new Promise((resolve) => {
    const canal = new MessageChannel();
    const limite = setTimeout(() => resolve(null), 2000);
    canal.port1.onmessage = (e) => { clearTimeout(limite); resolve(curta(e.data)); };
    sw.postMessage('versao', [canal.port2]);
  });
}

function mostrarFaixa(texto, rotulo, acao) {
  document.getElementById('faixa-versao')?.remove();
  const el = document.createElement('div');
  el.id = 'faixa-versao';
  el.className = 'faixa-versao';
  el.setAttribute('role', 'status');
  el.innerHTML = `<p>${texto}</p><button type="button" class="botao">${rotulo}</button>`;
  el.querySelector('button').addEventListener('click', () => acao(el));
  document.body.appendChild(el);
}

async function conferirSeAtualizou() {
  const versao = await perguntarVersao();
  if (!versao) return;
  let antes = null;
  try {
    antes = localStorage.getItem(CHAVE);
    localStorage.setItem(CHAVE, versao);
  } catch (e) { /* sem armazenamento: só não avisa */ }
  if (antes && antes !== versao) mostrarFaixa(`Painel atualizado para a versão ${versao}.`, 'Ok', (el) => el.remove());
}

export function registrarComAvisoDeVersao() {
  if (!('serviceWorker' in navigator)) return;
  // Já havia uma versão no controle? Então a troca é versão nova; se não, foi a instalação (só guarda).
  let tinhaControle = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange', async () => {
    if (!tinhaControle) { tinhaControle = true; conferirSeAtualizou(); return; }
    const versao = await perguntarVersao();
    mostrarFaixa(`<strong>Versão nova do painel${versao ? ` (${versao})` : ''} pronta.</strong> Termine o que está fazendo e clique em Atualizar.`,
      'Atualizar', () => location.reload());
  });
  window.addEventListener('load', async () => {
    let registro;
    try {
      registro = await navigator.serviceWorker.register('sw.js');
    } catch (e) { return; /* sem service worker o painel segue funcionando online */ }
    conferirSeAtualizou();
    const procurar = () => registro.update().catch(() => { /* sem internet: tenta depois */ });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') procurar(); });
    window.addEventListener('online', procurar);
  });
}
