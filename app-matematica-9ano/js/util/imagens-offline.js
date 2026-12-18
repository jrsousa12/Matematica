// Modo avião das imagens (Fase 6, passo 6.1d): com internet, guarda no aparelho as imagens dos bimestres liberados,
// em silêncio e aos poucos; se a rede cair no meio, continua na próxima abertura. O cache não leva a versão do app
// no nome: uma versão nova não apaga o que já foi baixado (só saem as imagens que deixaram de existir no conteúdo).
// O service worker (sw-imagens.js) serve do mesmo cache, pelo mesmo nome.

import { EM_TESTE } from './ambiente.js';
import { planoImagens } from '../motor/imagens-baixar.js';
import { listarHabilidades, liberadasHoje } from '../db/hab-repo.js';

export const NOME_CACHE_IMAGENS = (EM_TESTE ? 'teste-' : '') + 'mat9-imagens';
const PASTA = 'imagens/2027/';
export const MAXIMO_POR_ABERTURA = 40;

const caminhoRelativo = (url) => decodeURIComponent(new URL(url).pathname).split(PASTA).pop();

export async function sincronizarImagens({ maximo = MAXIMO_POR_ABERTURA } = {}) {
  if (typeof caches === 'undefined' || navigator.onLine === false) return { baixadas: 0, apagadas: 0 };
  const resp = await fetch('js/data/2027/indice.json');
  if (!resp.ok) return { baixadas: 0, apagadas: 0 };
  const indice = await resp.json();
  const cache = await caches.open(NOME_CACHE_IMAGENS);
  const guardadas = (await cache.keys()).map((r) => caminhoRelativo(r.url));
  const { liberadas } = await liberadasHoje(await listarHabilidades());
  const { baixar, apagar } = planoImagens({ indice, liberadas: liberadas.map((l) => l.codigo), guardadas });
  for (const c of apagar) await cache.delete(PASTA + c);
  let baixadas = 0;
  for (const c of baixar.slice(0, maximo)) {
    try {
      const r = await fetch(PASTA + c);
      if (!r.ok) break;
      await cache.put(PASTA + c, r);
      baixadas += 1;
    } catch (e) { break; } // a internet caiu: continua na próxima abertura
  }
  return { baixadas, apagadas: apagar.length };
}
