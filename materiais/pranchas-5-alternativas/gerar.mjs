// Monta a prévia com o HTML e o CSS de verdade: node materiais/pranchas-5-alternativas/gerar.mjs (na raiz).
// Fora do git (gerados): claro.css, escuro.css, painel.css e dados.js. Como o app de hoje só conhece A a D, a letra E entra aqui.
import { readFileSync as ler, writeFileSync as gravar } from 'node:fs';
import { QUESTOES } from './questoes.mjs';
const APP = 'app-matematica-9ano/', PAINEL = 'painel-professor-9ano/', AQUI = 'materiais/pranchas-5-alternativas/';
const links = (raiz) => [...ler(`${raiz}index.html`, 'utf8').matchAll(/href="(css\/[\w-]+\.css)"([^>]*)/g)].filter((m) => !/arquipelago/.test(m[1]));
const juntar = (raiz, escuro) => links(raiz).filter((m) => escuro || !/data-escuro/.test(m[2])).map((m) => ler(raiz + m[1], 'utf8')).join('\n').replaceAll('../fontes/', 'fontes/');
gravar(`${AQUI}claro.css`, juntar(APP, false)); gravar(`${AQUI}escuro.css`, juntar(APP, true)); gravar(`${AQUI}painel.css`, juntar(PAINEL, false));
globalThis.Dexie = class { version() { return { stores: () => ({ upgrade() {} }) }; } on() {} };
const { corpoQuestao, htmlFeedback } = await import(`../../${APP}js/ui/questao-ui.js`);
const comE = (h) => h.replaceAll('undefined', 'E').replace('A, B, C ou D.', 'A, B, C, D ou E.');
const D = Object.fromEntries(Object.entries(QUESTOES).map(([nome, q]) => [nome, {
  prova: q.prova, correta: q.correta, corpo: comE(corpoQuestao(q)), q,
  correcao: Object.fromEntries(['A', 'B', 'C', 'D', 'E'].map((l) => [l, htmlFeedback(q, { correta: l === q.correta, certa: q.correta, xp: l === q.correta ? 30 : 3, motivo: q.explicacao_alternativas[l] }, l, false)])),
}]));
gravar(`${AQUI}dados.js`, `export const D = ${JSON.stringify(D)};\n`);
