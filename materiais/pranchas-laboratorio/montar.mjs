// Monta a prévia (previa.html + CSS do app + miniaturas) numa pasta de saída: node materiais/pranchas-laboratorio/montar.mjs <pasta>
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, cpSync } from 'node:fs';
const aqui = import.meta.dirname; const app = `${aqui}/../../app-matematica-9ano`; const saida = process.argv[2];
const { miniatura } = await import(`${app}/js/ui/miniaturas.js`); const { LABS } = await import(`${app}/js/ui/labs-jogos.js`);
mkdirSync(`${saida}/css`, { recursive: true }); cpSync(`${app}/fontes`, `${saida}/fontes`, { recursive: true });
for (const n of ['fontes', 'tokens', 'tokens-ceu', 'base', 'componentes', 'labs', 'visual-ceu', 'clicavel']) copyFileSync(`${app}/css/${n}.css`, `${saida}/css/${n}.css`);
// o tema escuro do app vale para a página toda; aqui só para o segundo celular
writeFileSync(`${saida}/css/escuro.css`, ['tokens-escuro', 'tokens-ceu', 'tokens-ceu-escuro'].map((n) => readFileSync(`${app}/css/${n}.css`, 'utf8').split('/* Temas do céu')[0].replace(/:root(\[[^\]]*\])*/g, '.fone.escuro')).join('\n'));
const minis = JSON.stringify(LABS.map((l) => ({ t: l.titulo, s: l.sub, m: miniatura(l.id) }))).replace(/</g, '\\u003c');
writeFileSync(`${saida}/index.html`, readFileSync(`${aqui}/previa.html`, 'utf8').replace('__MINIS__', () => minis));
