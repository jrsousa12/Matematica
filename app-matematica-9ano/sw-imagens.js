// Imagens das questões no service worker (Fase 6, passo 6.1d). Carregado pelo sw.js com importScripts.
// O cache das imagens NÃO leva a versão no nome (versão nova do app não apaga as imagens baixadas);
// o nome é o mesmo de js/util/imagens-offline.js: no tester ganha o prefixo "teste-".
const CACHE_IMAGENS = (self.location.pathname.includes('/teste/') ? 'teste-' : '') + 'mat9-imagens';

// Primeiro o que já está guardado; senão busca na rede e guarda para a próxima vez.
async function imagemPrimeiro(request) {
  const cache = await caches.open(CACHE_IMAGENS);
  const salvo = await cache.match(request, { ignoreSearch: true });
  if (salvo) return salvo;
  const resposta = await fetch(request);
  if (resposta && resposta.ok) cache.put(request, resposta.clone());
  return resposta;
}
