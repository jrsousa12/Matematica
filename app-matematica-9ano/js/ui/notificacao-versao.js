// Notificação de versão nova (opcional, desligada por padrão; item em Configurações).
// Sem servidor: o próprio celular mostra a notificação quando a versão nova termina de baixar (sw.js), se o
// aluno ligou o item e o app não está na frente (com o app na frente, a faixa de aviso-versao.js já avisa).
// No Android com Chrome e app instalado, pede ao Chrome para procurar versão nova cerca de uma vez por dia,
// mesmo com o app fechado (o Chrome decide quando; no iPhone não existe).
// O service worker não lê o localStorage: a escolha também fica num cache pequeno ('mat9-avisos') que ele lê.
import { lerPreferencia, gravarPreferencia } from '../db/preferencias.js';
import { EM_TESTE } from '../util/ambiente.js';

export const CACHE_AVISOS = (EM_TESTE ? 'teste-' : '') + 'mat9-avisos'; // igual ao sw.js
const ETIQUETA = 'procurar-versao';
const UM_DIA = 24 * 60 * 60 * 1000;

export const notificacaoPossivel = () => typeof Notification !== 'undefined' && 'serviceWorker' in navigator;

async function permissao() {
  try {
    return (await navigator.permissions.query({ name: 'notifications' })).state; // 'granted', 'denied' ou 'prompt'
  } catch (e) {
    return Notification.permission;
  }
}

// Ligado de verdade: o aluno ligou e o celular ainda permite (ele pode ter tirado a permissão depois).
export const notificacaoLigada = async () => notificacaoPossivel() && lerPreferencia('notificacao') && (await permissao()) === 'granted';

async function guardarParaOServiceWorker(ligado) {
  try {
    const cache = await caches.open(CACHE_AVISOS);
    await cache.put('notificar', new Response(ligado ? 'sim' : 'nao'));
  } catch (e) { /* sem cache: o service worker entende como desligado */ }
}

async function procuraDiaria(ligado) {
  try {
    const registro = await navigator.serviceWorker.ready;
    if (!registro.periodicSync) return;
    if (ligado) await registro.periodicSync.register(ETIQUETA, { minInterval: UM_DIA });
    else await registro.periodicSync.unregister(ETIQUETA);
  } catch (e) { /* app não instalado ou Chrome sem essa função: fica só a notificação ao abrir */ }
}

// Liga ou desliga. Ao ligar, o celular pergunta se permite notificações. Devolve true se ficou ligado.
export async function escolherNotificacao(querLigar) {
  let ligado = false;
  if (querLigar && notificacaoPossivel()) {
    // Se já permitiu, responde 'granted' na hora, sem perguntar de novo.
    ligado = (await Notification.requestPermission()) === 'granted';
  }
  gravarPreferencia('notificacao', ligado);
  await guardarParaOServiceWorker(ligado);
  await procuraDiaria(ligado);
  return ligado;
}
