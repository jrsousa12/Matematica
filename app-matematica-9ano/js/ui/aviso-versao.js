// Aviso de versão nova. O service worker baixa a versão nova sozinho; quando ela assume, aparece uma faixa
// fixa com "Atualizar" (recarrega a página com os arquivos novos), que só some no toque. Depois de atualizar
// (pelo botão ou ao abrir o app de novo), avisa uma vez: "App atualizado para a versão X".
// Procura versão nova ao abrir o app, ao voltar para ele e quando a internet volta.
import { toast } from './comum.js';
import { chave } from '../util/ambiente.js';

const CHAVE = chave('mat9_versao_vista');
const curta = (v) => (v ? String(v).replace(/^.*-v/, '') : null); // 'mat9-v1.7.1' vira '1.7.1'

// Pergunta ao service worker que está no controle qual é a versão dele (VERSAO do sw.js).
export function perguntarVersao() {
  const sw = typeof navigator !== 'undefined' ? navigator.serviceWorker?.controller : null;
  if (!sw) return Promise.resolve(null);
  return new Promise((resolve) => {
    const canal = new MessageChannel();
    const limite = setTimeout(() => resolve(null), 2000);
    canal.port1.onmessage = (e) => { clearTimeout(limite); resolve(curta(e.data)); };
    sw.postMessage('versao', [canal.port2]);
  });
}

// A versão nova assumiu com esta página ainda na antiga (ver js/router.js).
let trocou = false;
export const versaoTrocou = () => trocou;

function mostrarFaixa(versao) {
  document.getElementById('faixa-versao')?.remove(); // se chegou outra versão, troca o número
  const el = document.createElement('div');
  el.id = 'faixa-versao';
  el.className = 'card faixa-versao';
  el.setAttribute('role', 'status');
  el.innerHTML = `<p><strong>Versão nova${versao ? ` (${versao})` : ''} pronta.</strong>
    Termine o que está fazendo e toque em Atualizar.</p>
    <button type="button" class="botao botao--compacto">Atualizar</button>`;
  el.querySelector('button').addEventListener('click', () => location.reload());
  document.body.appendChild(el);
}

// Guarda a versão em uso; se mudou desde a última vez, avisa. Na primeira instalação só guarda.
async function conferirSeAtualizou() {
  const versao = await perguntarVersao();
  if (!versao) return;
  let antes = null;
  try {
    antes = localStorage.getItem(CHAVE);
    localStorage.setItem(CHAVE, versao);
  } catch (e) { /* sem armazenamento: só não avisa */ }
  if (antes && antes !== versao) toast(`App atualizado para a versão ${versao}.`, 5000);
}

export function registrarComAvisoDeVersao() {
  if (!('serviceWorker' in navigator)) return;
  // Já havia uma versão no controle? Então a troca é versão nova; se não, foi a instalação (só guarda).
  let tinhaControle = Boolean(navigator.serviceWorker.controller);
  navigator.serviceWorker.addEventListener('controllerchange', async () => {
    const eraVersaoNova = tinhaControle;
    tinhaControle = true;
    trocou = trocou || eraVersaoNova;
    if (eraVersaoNova) mostrarFaixa(await perguntarVersao());
    else conferirSeAtualizou();
  });
  window.addEventListener('load', async () => {
    let registro;
    try {
      registro = await navigator.serviceWorker.register('sw.js');
    } catch (e) { return; /* offline continua via cache */ }
    conferirSeAtualizou();
    const procurar = () => registro.update().catch(() => { /* sem internet: tenta depois */ });
    document.addEventListener('visibilitychange', () => { if (document.visibilityState === 'visible') procurar(); });
    window.addEventListener('online', procurar);
  });
}
