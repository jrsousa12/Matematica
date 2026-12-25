// Gera as 4 imagens paradas do troféu (icons/trofeus/trofeu-N.webp) a partir do desenho 3D do app.
// Rodar de novo se js/ui/trofeu-3d.js ou js/motor/trofeu-modelo.js mudar.
// Uso: servidor do app na porta 8080 e  node materiais/pranchas-trofeu/gerar-imagens.mjs
import { createRequire } from 'node:module';
import { writeFileSync } from 'node:fs';
const { chromium } = createRequire(import.meta.url)('playwright');
const navegador = await chromium.launch();
const page = await navegador.newPage();
await page.goto('http://localhost:8080/manifest.webmanifest');
for (const b of [1, 2, 3, 4]) {
  const url = await page.evaluate(async (bim) => {
    const { criarTrofeu3d } = await import('/js/ui/trofeu-3d.js');
    const { FRENTE, INCLINACAO } = await import('/js/motor/trofeu-animacao.js');
    const tela = Object.assign(document.createElement('canvas'), { width: 1152, height: 1152 });
    criarTrofeu3d(tela, bim).desenhar(FRENTE, INCLINACAO);
    const foto = Object.assign(document.createElement('canvas'), { width: 288, height: 288 });
    const x = foto.getContext('2d');
    x.imageSmoothingQuality = 'high';
    x.drawImage(tela, 0, 0, 288, 288);
    return foto.toDataURL('image/webp', 0.9);
  }, b);
  writeFileSync(new URL(`../../app-matematica-9ano/icons/trofeus/trofeu-${b}.webp`, import.meta.url), Buffer.from(url.split(',')[1], 'base64'));
}
await navegador.close();
