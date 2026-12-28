// Gera as 36 medalhas das conquistas para o app (js/ui/medalhas/<grupo>.js) a partir do desenho em materiais/medalhas-v3-3/.
// Uso: node ferramentas/gerar-medalhas.mjs   Rodar quando o desenho mudar; falta à mão subir content_version e VERSAO.
import { mkdirSync, writeFileSync } from 'node:fs';
import { GRUPOS_BADGES } from '../app-matematica-9ano/js/motor/conquistas-lista.js';
import { desenhoConquista } from '../materiais/medalhas-v3-3/conquistas-desenho.mjs';
import { arquivosDasMedalhas } from './medalhas/gerar.mjs';

const pasta = new URL('../app-matematica-9ano/js/ui/medalhas/', import.meta.url);
mkdirSync(pasta, { recursive: true });
const arquivos = Object.entries(arquivosDasMedalhas(desenhoConquista, GRUPOS_BADGES));
for (const [grupo, texto] of arquivos) writeFileSync(new URL(`${grupo}.js`, pasta), texto);
console.log(`OK     ${arquivos.length} arquivos em app-matematica-9ano/js/ui/medalhas/ (${Math.round(arquivos.reduce((n, [, t]) => n + t.length, 0) / 1024)} KB)`);
