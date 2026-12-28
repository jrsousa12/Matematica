// Dados da prévia das medalhas V3.3 (index.html), a partir do que está no app. Uso: node materiais/pranchas-conquistas-v3-3/gerar-dados.mjs
import { writeFileSync } from 'node:fs';
import { BADGES } from '../../app-matematica-9ano/js/motor/conquistas-lista.js';
import { desenhoConquista } from '../../app-matematica-9ano/js/ui/conquistas-desenho.js';
import { raridadeDaConquista } from '../medalhas-v3-3/conquistas-desenho.mjs';
globalThis.document = { documentElement: { dataset: {} } };
globalThis.matchMedia = () => ({ matches: false });
const dados = BADGES.map((b) => ({ id: b.id, titulo: b.titulo, como: b.como, grau: raridadeDaConquista(b.id), ganha: desenhoConquista(b.id), falta: desenhoConquista(b.id, false) }));
writeFileSync(new URL('dados.js', import.meta.url), `const MEDALHAS = ${JSON.stringify(dados)};\n`);
