// Service worker da Revisão 7º ano: deixa o app instalável e funcionando sem internet (mesmo modelo do painel).
// Biblioteca (vendor/) e ícones: cache primeiro. Página e código: rede primeiro (limite de 3 s), depois cache,
// assim uma atualização publicada chega ao aluno sem precisar mexer em nada.
// Todo arquivo novo do app entra em ARQUIVOS (o teste tests/motor.test.js confere).

const VERSAO = 'revisao7-v1.0.2';

const ARQUIVOS = [
  './',
  'css/componentes.css',
  'css/jogos.css',
  'css/layout.css',
  'css/tokens.css',
  'icons/icone-192.png',
  'icons/icone-512.png',
  'icons/icone-maskable-512.png',
  'icons/icone-maskable.svg',
  'icons/icone.svg',
  'index.html',
  'js/app.js',
  'js/dados/conteudo.js',
  'js/dados/pares-memoria.js',
  'js/dados/questoes.js',
  'js/motor/corrigir.js',
  'js/motor/gerador.js',
  'js/motor/util.js',
  'js/ui/comum.js',
  'js/ui/jogo-memoria.js',
  'js/ui/jogo-relampago.js',
  'js/ui/questao-tela.js',
  'js/ui/tela-atividades.js',
  'js/ui/tela-conteudo.js',
  'js/ui/tela-inicio.js',
  'js/ui/tela-jogos.js',
  'manifest.webmanifest',
  'vendor/qrcode.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(VERSAO)
      .then((cache) => cache.addAll(ARQUIVOS.map((a) => new Request(a, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

// Ao ativar uma versão nova: apaga as antigas e recarrega as telas abertas (inclusive as da versão anterior,
// que não sabem se recarregar sozinhas), para o aluno não ficar vendo conteúdo velho.
self.addEventListener('activate', (event) => {
  event.waitUntil((async () => {
    const antigas = (await caches.keys()).filter((c) => c !== VERSAO);
    await Promise.all(antigas.map((c) => caches.delete(c)));
    await self.clients.claim();
    if (!antigas.length) return;
    const telas = await self.clients.matchAll({ type: 'window' });
    // Sem await: a tela só recarrega depois que esta ativação termina (esperar aqui travaria as duas).
    telas.forEach((t) => t.navigate(t.url).catch(() => null));
  })());
});

function comLimite(promessa, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('tempo esgotado')), ms);
    promessa.then((r) => { clearTimeout(t); resolve(r); }, (e) => { clearTimeout(t); reject(e); });
  });
}

async function redePrimeiro(request) {
  const cache = await caches.open(VERSAO);
  try {
    // no-cache: sempre pergunta ao servidor se há versão nova (o GitHub Pages manda guardar por 10 min).
    const resposta = await comLimite(fetch(request, { cache: 'no-cache' }), 3000);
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
  const salvo = await caches.match(request, { ignoreSearch: true });
  if (salvo) return salvo;
  const resposta = await fetch(request);
  if (resposta && resposta.ok) (await caches.open(VERSAO)).put(request, resposta.clone());
  return resposta;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const estatico = url.pathname.includes('/vendor/') || url.pathname.includes('/icons/');
  event.respondWith(estatico ? cachePrimeiro(request) : redePrimeiro(request));
});
