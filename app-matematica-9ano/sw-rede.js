// Parte do service worker (carregada no fim do sw.js): instalar, ativar, avisar versão nova e responder pelo cache.
// Usa VERSAO, PREFIXO, CACHE, ARQUIVOS e imagemPrimeiro, declarados antes do importScripts.

// 'no-cache' confere cada arquivo com o servidor e só baixa o que mudou: na primeira visita, o que a página acabou de
// baixar não é baixado outra vez.
self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ARQUIVOS.map((a) => new Request(a, { cache: 'no-cache' }))))
      .then(() => self.skipWaiting())
  );
});

// A página pergunta a versão (js/ui/aviso-versao.js) para avisar o aluno.
self.addEventListener('message', (event) => {
  if (event.data === 'versao' && event.ports[0]) event.ports[0].postMessage(VERSAO);
});

// Notificação de versão nova (js/ui/notificacao-versao.js): só se o aluno ligou em Configurações.
const CACHE_AVISOS = PREFIXO + 'mat9-avisos';

async function querNotificacao() {
  try {
    const r = await (await caches.open(CACHE_AVISOS)).match('notificar');
    return Boolean(r) && (await r.text()) === 'sim';
  } catch (e) { return false; }
}

async function avisarVersaoNova() {
  if (!(await querNotificacao())) return;
  const abertas = await self.clients.matchAll({ type: 'window' });
  if (abertas.some((c) => c.focused && c.visibilityState === 'visible')) return; // app na frente: a faixa já avisa
  await self.registration.showNotification('Matemática 9º Ano', {
    body: `Versão nova (${VERSAO.replace(/^.*-v/, '')}) pronta. Toque para abrir o app.`,
    icon: 'icons/icone-192.png', tag: 'versao-nova'
  }).catch(() => { /* sem permissão: não avisa */ });
}

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then(async (chaves) => {
    const minhas = chaves.filter((c) => c.startsWith(PREFIXO + 'mat9-v') && c !== CACHE); // versões antigas deste app
    const eraAtualizacao = minhas.length > 0;
    await Promise.all(minhas.map((c) => caches.delete(c)));
    await self.clients.claim();
    // Sem await: a notificação só sai com a versão nova já ativa; esperar aqui travaria a troca de versão.
    if (eraAtualizacao) avisarVersaoNova();
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({ type: 'window' })
    .then((abertas) => (abertas[0] ? abertas[0].focus() : self.clients.openWindow('./'))));
});

// Android com Chrome e app instalado: o Chrome acorda o app cerca de uma vez por dia para procurar versão nova.
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'procurar-versao') event.waitUntil(self.registration.update().catch(() => {}));
});

function comLimite(promessa, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('tempo esgotado')), ms);
    promessa.then((r) => { clearTimeout(t); resolve(r); }, (e) => { clearTimeout(t); reject(e); });
  });
}

async function redePrimeiro(request) {
  const cache = await caches.open(CACHE);
  try {
    const resposta = await comLimite(fetch(request), 3000);
    if (resposta && resposta.ok) cache.put(request, resposta.clone());
    return resposta;
  } catch (e) {
    const salvo = await cache.match(request, { ignoreSearch: true });
    if (salvo) return salvo;
    if (request.mode === 'navigate') return cache.match('index.html');
    throw e;
  }
}

async function cachePrimeiro(request) {
  const salvo = await (await caches.open(CACHE)).match(request, { ignoreSearch: true });
  if (salvo) return salvo;
  const resposta = await fetch(request);
  if (resposta && resposta.ok && new URL(request.url).origin === self.location.origin) {
    const cache = await caches.open(CACHE);
    cache.put(request, resposta.clone());
  }
  return resposta;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes('/imagens/2027/')) { event.respondWith(imagemPrimeiro(request)); return; }
  const ehConteudo = url.pathname.includes('/js/data/') || request.mode === 'navigate';
  event.respondWith(ehConteudo ? redePrimeiro(request) : cachePrimeiro(request));
});
