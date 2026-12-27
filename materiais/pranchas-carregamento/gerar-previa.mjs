// Monta a prévia da animação de carregamento: põe o astronauta e a foto da Início no molde.
// Uso: node materiais/pranchas-carregamento/gerar-previa.mjs <foto-da-inicio.jpg>   (grava previa.html nesta pasta)
import { readFileSync, writeFileSync } from 'node:fs';
const aqui = (n) => new URL(n, import.meta.url);
const dado = (caminho, tipo) => `data:${tipo};base64,${readFileSync(caminho).toString('base64')}`;
writeFileSync(aqui('previa.html'), readFileSync(aqui('previa-molde.html'), 'utf8')
  .replace('@@ASTRO@@', dado(aqui('../../app-matematica-9ano/icons/mascotes/astronauta-flutuando.svg'), 'image/svg+xml'))
  .replace('@@INICIO@@', dado(process.argv[2], 'image/jpeg')));
