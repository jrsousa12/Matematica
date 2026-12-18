// Imagens de um lote na hora de aprovar (plano materiais/plano-fase6-motores.md, passo 6.1b).
// O rascunho guarda as imagens em conteudo-2027/rascunho/imagens/<lote>/<id do rascunho>.webp e a conferência do Claude (passo 6.1f)
// em conferencia.json: { "<id do rascunho>": { "estado": "ok" | "problema", "motivo": "..." } }.
// A aprovação renomeia cada imagem para o id definitivo e a move para conteudo-2027/imagens/<habilidade>/; as das questões
// que o professor tirou são apagadas junto com a pasta do rascunho.
import { existsSync, readFileSync, readdirSync, copyFileSync, mkdirSync, rmSync } from 'node:fs';
import { join } from 'node:path';

// { ids: Set dos ids com arquivo de imagem no rascunho, conferencia: objeto lido do conferencia.json (vazio se não existe) }.
export function lerEstadoImagens(pasta) {
  if (!existsSync(pasta)) return { ids: new Set(), conferencia: {} };
  const arquivo = join(pasta, 'conferencia.json');
  return {
    ids: new Set(readdirSync(pasta).filter((f) => f.endsWith('.webp')).map((f) => f.slice(0, -5))),
    conferencia: existsSync(arquivo) ? JSON.parse(readFileSync(arquivo, 'utf8')) : {},
  };
}

// Copia cada imagem das questões que entraram para <destino>/<habilidade>/<id definitivo>.webp e apaga a pasta do rascunho.
export function moverImagens(pasta, entram, mapa, destino) {
  entram.forEach((q, i) => {
    if (!q.imagem) return;
    mkdirSync(join(destino, q.habilidade), { recursive: true });
    copyFileSync(join(pasta, `${mapa[i].de}.webp`), join(destino, q.habilidade, `${q.id}.webp`));
  });
  rmSync(pasta, { recursive: true, force: true });
}
