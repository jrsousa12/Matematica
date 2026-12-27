// Monta a prévia da J2 (previa.html + CSS do app + dados reais do "Mito ou verdade") numa pasta: node materiais/pranchas-jogos/montar.mjs <pasta>
import { readFileSync, writeFileSync, mkdirSync, copyFileSync, cpSync } from 'node:fs';
const aqui = import.meta.dirname; const app = `${aqui}/../../app-matematica-9ano`; const saida = process.argv[2];
const ler = (f) => readFileSync(`${app}/${f}`, 'utf8');
const { miniatura } = await import(`${app}/js/ui/miniaturas.js`);
const { ICONES_CEU } = await import(`${app}/js/ui/icones-ceu.js`);
const { prepararSvg } = await import(`${app}/js/motor/mascote.js`);
const { estiloDaAparencia, APARENCIA_PADRAO } = await import(`${app}/js/motor/aparencia.js`);
mkdirSync(`${saida}/css`, { recursive: true }); cpSync(`${app}/fontes`, `${saida}/fontes`, { recursive: true });
for (const n of ['fontes', 'tokens', 'tokens-ceu', 'base', 'componentes', 'questao', 'labs', 'jogos', 'mascote', 'visual-ceu', 'questao-ceu', 'clicavel']) copyFileSync(`${app}/css/${n}.css`, `${saida}/css/${n}.css`);
// o tema escuro do app vale para a página toda; aqui só para o segundo celular
writeFileSync(`${saida}/css/escuro.css`, ['tokens-escuro', 'tokens-ceu', 'tokens-ceu-escuro'].map((n) => ler(`css/${n}.css`).split('/* Temas do céu')[0].replace(/:root(\[[^\]]*\])*/g, '.fone.escuro')).join('\n'));
const modos = JSON.parse(ler('js/data/jogos-mitos.json')).modos;
const nomes = { '9N1.5': 'As quatro operações com números reais', '9N1.6': 'Potenciação e radiciação' };
const dados = {
  habs: Object.entries(nomes).map(([cod, nome]) => ({ cod, nome, itens: modos.find((m) => m.habilidade === cod).itens })),
  minis: Object.fromEntries(['decida', 'memoria', 'mitos', 'classifique', 'pistas', 'reta'].map((id) => [id, miniatura(id)])),
  ic: { moeda: ICONES_CEU.moeda, certo: ICONES_CEU.certo, errado: ICONES_CEU.errado },
  poses: Object.fromEntries(['apontando', 'comemorando', 'consolando', 'feliz'].map((p) => [p, prepararSvg(ler(`icons/mascotes/astronauta-${p}.svg`), `UID-${p}`)])),
  aparencia: estiloDaAparencia(APARENCIA_PADRAO)
};
writeFileSync(`${saida}/index.html`, readFileSync(`${aqui}/previa.html`, 'utf8').replace('__DADOS__', () => JSON.stringify(dados).replace(/</g, '\\u003c')));
