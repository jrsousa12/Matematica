// Exporta qualquer molde de app-matematica-9ano/js/figuras/figuras.js para um arquivo .svg avulso
// com cores fixas (funciona fora do app: Word, Slides, Kahoot, navegador e impressao).
// Uso:
//   node ferramentas/figuras/exportar-svg.mjs <molde> '<json dos dados>' [saida.svg] [--escuro]
// Exemplo:
//   node ferramentas/figuras/exportar-svg.mjs pitagoras '{"a":6,"b":8,"mostrar":"areas"}' out.svg

import fs from 'node:fs';
import path from 'node:path';
import { desenhar, validar } from '../../app-matematica-9ano/js/figuras/figuras.js';

// As figuras do app pintam com var(--fig-x, #claro) e currentColor. Aqui cada variável vira uma cor fixa:
// no tema claro, o valor padrão que a própria figura traz; no escuro, o mesmo valor do modo escuro do app (css/tokens).
const ESCURO = { '--fig-destaque': '#7f9cff', '--fig-preenche': '#3d5aa8', '--fig-suave': '#232a3a', '--fig-grade': '#333c50', '--fig-fundo': '#1a202d',
  '--fig-alerta': '#ff9a62', '--fig-s1': '#7f9cff', '--fig-s2': '#ff9a62', '--fig-s3': '#5fd08f', '--fig-s4': '#b9a0ff', '--fig-s5': '#f0cf5a', '--fig-s6': '#5fc9e0' };
const TINTA = { claro: '#1f2937', escuro: '#e5e7eb' };

function aplicarCoresFixas(svg, tema) {
  let out = svg.replace(/var\((--fig-[\w-]+),\s*([^)]+)\)/g, (_, nome, padrao) => (tema === 'escuro' ? ESCURO[nome] ?? padrao : padrao.trim()));
  out = out.replace(/currentColor/g, TINTA[tema]);
  if (!out.includes('xmlns=')) out = out.replace('<svg ', '<svg xmlns="http://www.w3.org/2000/svg" ');
  if (tema === 'escuro') out = out.replace(/<svg [^>]*>/, (abre) => `${abre}<rect width="100%" height="100%" fill="${ESCURO['--fig-fundo']}"/>`);
  return out;
}

const args = process.argv.slice(2);
const escuro = args.includes('--escuro');
const limpos = args.filter((a) => a !== '--escuro');

if (limpos.length < 2) {
  console.error("Uso: node ferramentas/figuras/exportar-svg.mjs <molde> '<json dos dados>' [saida.svg] [--escuro]");
  process.exitCode = 1;
} else {
  const [molde, jsonDados, destinoArg] = limpos;
  let dados;
  try {
    dados = JSON.parse(jsonDados);
  } catch (err) {
    console.error('JSON de dados invalido:', err.message);
    process.exitCode = 1;
  }

  if (dados) {
    const spec = { molde, dados };
    const erros = validar(spec);
    if (erros && erros.length) {
      console.error('Erros de validacao:', erros.join(' | '));
      process.exitCode = 1;
    } else {
      const res = desenhar(spec);
      const svgRaw = typeof res === 'string' ? res : res.svg;
      const svgFinal = aplicarCoresFixas(svgRaw, escuro ? 'escuro' : 'claro');
      const destino = destinoArg || path.join('ferramentas', 'saida', 'figuras', `${molde}.svg`);
      fs.mkdirSync(path.dirname(destino), { recursive: true });
      fs.writeFileSync(destino, svgFinal + '\n', 'utf8');
      const bytes = Buffer.byteLength(svgFinal, 'utf8');
      console.log(`OK ${destino} (${bytes} B, tema ${escuro ? 'escuro' : 'claro'})`);
    }
  }
}
