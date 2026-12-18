// Reduz imagens WebP com o Chromium que os testes já usam (nada para instalar): redesenha na largura alvo e grava de novo em WebP.
// reduzirWebps(lista de Buffer) -> lista de Buffer, na mesma ordem (abre o navegador uma vez só; lista vazia não abre nada).
// O código que roda dentro da página vai como texto (o Node não enxerga o que roda no navegador).
import { chromium } from '../cobertura/navegador.mjs';
import { LARGURA_ALVO } from '../conteudo/regras-imagem.mjs';

export const QUALIDADE = 0.8;

const NA_PAGINA = `async ({ base64, alvo, qualidade }) => {
  const imagem = await createImageBitmap(await (await fetch('data:image/webp;base64,' + base64)).blob());
  const escala = Math.min(1, alvo / imagem.width);
  const tela = document.createElement('canvas');
  tela.width = Math.round(imagem.width * escala);
  tela.height = Math.round(imagem.height * escala);
  tela.getContext('2d').drawImage(imagem, 0, 0, tela.width, tela.height);
  const blob = await new Promise((ok) => tela.toBlob(ok, 'image/webp', qualidade));
  return await new Promise((ok) => { const l = new FileReader(); l.onload = () => ok(String(l.result).split(',')[1]); l.readAsDataURL(blob); });
}`;

export async function reduzirWebps(buffers) {
  if (!buffers.length) return [];
  const navegador = await chromium.launch();
  try {
    const pagina = await navegador.newPage();
    const saida = [];
    for (const buf of buffers) {
      const base64 = await pagina.evaluate(`(${NA_PAGINA})(${JSON.stringify({ base64: buf.toString('base64'), alvo: LARGURA_ALVO, qualidade: QUALIDADE })})`);
      saida.push(Buffer.from(base64, 'base64'));
    }
    return saida;
  } finally { await navegador.close(); }
}
