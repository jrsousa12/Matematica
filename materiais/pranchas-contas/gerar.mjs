// Copia do app o que a prévia usa: node materiais/pranchas-contas/gerar.mjs (na raiz). Não entram no git: claro.css, escuro.css, dados.js.
import { readFileSync as ler, writeFileSync as gravar } from 'node:fs';
const APP = 'app-matematica-9ano/', AQUI = 'materiais/pranchas-contas/';
const links = [...ler(`${APP}index.html`, 'utf8').matchAll(/href="(css\/[\w-]+\.css)"([^>]*)/g)].filter((m) => !/arquipelago/.test(m[1]));
const juntar = (escuro) => links.filter((m) => escuro || !/data-escuro/.test(m[2])).map((m) => ler(APP + m[1], 'utf8')).join('\n').replaceAll('../fontes/', 'fontes/');
gravar(`${AQUI}claro.css`, juntar(false)); gravar(`${AQUI}escuro.css`, juntar(true));
globalThis.Dexie = class { version() { return { stores: () => ({ upgrade() {} }) }; } on() {} }; // o baú importa o banco; aqui só o desenho interessa
const { iconeIlustrado } = await import(`../../${APP}js/ui/icones-ilustrados.js`);
const { prepararSvg } = await import(`../../${APP}js/motor/mascote.js`);
const { svgBau } = await import(`../../${APP}js/ui/bau.js`);
const { ICONES } = await import(`../../${APP}js/ui/icones.js`);
const barra = ler(`${APP}index.html`, 'utf8').match(/<nav class="barra-inferior"[\s\S]*?<\/nav>/)[0];
const astro = Object.fromEntries(['acenando', 'pensando', 'dica', 'feliz', 'pulando', 'apontando'].map((p) => [p, prepararSvg(ler(`${APP}icons/mascotes/astronauta-${p}.svg`, 'utf8'), p)]));
const ic = Object.fromEntries(['raio', 'jogo', 'cartoes', 'alvo', 'erros', 'lab'].map((n) => [n, iconeIlustrado(n)]));
gravar(`${AQUI}dados.js`, `export const D = ${JSON.stringify({ barra, astro, ic, bau: svgBau('bau-folha'), certo: ICONES.certo, estrela: ICONES.estrela, livro: ICONES.livro })};\n`);
