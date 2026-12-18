// Motor de figuras: comandos (rodar na raiz do repositório).
//   node ferramentas/figuras/figura.mjs listar                      moldes e o que cada um desenha
//   node ferramentas/figuras/figura.mjs buscar <palavra>            acha molde por nome, assunto, habilidade (ex.: 9G2.4) ou campo
//   node ferramentas/figuras/figura.mjs ver <molde> [dados] [--animado]
//        dados = JSON entre aspas simples ou caminho de um .json; sem dados usa o exemplo do molde.
//        Grava ferramentas/saida/figuras/<molde>.html e mostra descrição, contas (para o gabarito) e erros.
//   node ferramentas/figuras/figura.mjs folha [--animado]           folha de revisão visual de todos os moldes (claro e escuro)
//   node ferramentas/figuras/figura.mjs conteudo                    figuras usadas nas lições e questões, com erros
//   node ferramentas/figuras/figura.mjs prancha                     foto WebP com um exemplo de cada família (materiais/para-gemini/prancha-de-referencia.webp)
//   node ferramentas/figuras/figura.mjs catalogo                    refaz ferramentas/figuras/FIGURAS.md
import { writeFileSync, mkdirSync, readFileSync, existsSync } from 'node:fs';
import { join } from 'node:path';
import { MOLDES, desenhar, calcular } from '../../app-matematica-9ano/js/figuras/figuras.js';
import { fotografarPrancha } from './prancha.mjs';
import { RAIZ, ARQ_CATALOGO, gerarCatalogo, figurasDoConteudo } from './catalogo.mjs';

const SAIDA = join(RAIZ, 'ferramentas/saida/figuras');
const [cmd, ...resto] = process.argv.slice(2);
const animado = resto.includes('--animado'), args = resto.filter((a) => a !== '--animado');

// Cores do app (claro e escuro) para a folha de revisão ficar igual ao celular.
const CSS = `body{font-family:system-ui,sans-serif;margin:16px;background:#f4f6fb;color:#1b2333}
.par{display:grid;grid-template-columns:1fr 1fr;gap:12px;margin:10px 0 28px}.c{padding:12px;border-radius:12px;background:#fff;border:1px solid #d5dbe8}
.esc{background:#1a202d;color:#e8ecf5;--fig-destaque:#7f9cff;--fig-preenche:#3d5aa8;--fig-suave:#232a3a;--fig-grade:#333c50;--fig-fundo:#1a202d;
--fig-alerta:#ff9a62;--fig-s1:#7f9cff;--fig-s2:#ff9a62;--fig-s3:#5fd08f;--fig-s4:#b9a0ff;--fig-s5:#f0cf5a;--fig-s6:#5fc9e0}
h2{margin:0;font-size:18px}p{margin:4px 0;font-size:14px}.calc{color:#1e7a46}.erro{color:#b3261e;font-weight:700}`;

function pagina(titulo, blocos) {
  return `<!doctype html><html lang="pt-BR"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1">`
    + `<title>${titulo}</title><style>${CSS}</style></head><body><h1>${titulo}</h1>${blocos.join('')}</body></html>`;
}

function bloco(nome, fig) {
  const r = desenhar(fig, { animado }), contas = calcular(fig);
  return `<h2>${nome}</h2><p>${r.descricao}</p>${contas.map((c) => `<p class="calc">${c}</p>`).join('')}`
    + `${r.erros.map((e) => `<p class="erro">${e}</p>`).join('')}<div class="par"><div class="c">${r.svg}</div><div class="c esc">${r.svg}</div></div>`;
}

function gravar(nome, html) {
  mkdirSync(SAIDA, { recursive: true });
  writeFileSync(join(SAIDA, nome), html);
  console.log(`Gravado: ferramentas/saida/figuras/${nome}`);
}

const comandos = {
  listar() { Object.entries(MOLDES).forEach(([k, m]) => console.log(`${k.padEnd(22)} ${m.resumo}`)); },
  buscar() {
    const p = (args[0] ?? '').toLowerCase();
    const achados = Object.entries(MOLDES).filter(([k, m]) => [k, m.resumo, m.habilidades.join(' '), JSON.stringify(m.campos)].join(' ').toLowerCase().includes(p));
    achados.forEach(([k, m]) => console.log(`${k.padEnd(22)} ${m.resumo}`));
    if (!achados.length) console.log('Nenhum molde encontrado. Padrão novo: ver "Como criar um molde novo" em ferramentas/figuras/LEIA.md.');
  },
  ver() {
    const [nome, dadosArg] = args, m = MOLDES[nome];
    if (!m) return console.log(`Molde "${nome}" não existe. Use "listar".`);
    let dados = m.exemplo;
    if (dadosArg) dados = JSON.parse(existsSync(dadosArg) ? readFileSync(dadosArg, 'utf8') : dadosArg);
    const fig = dados.molde ? dados : { molde: nome, dados }, r = desenhar(fig, { animado });
    console.log(`Descrição: ${r.descricao}`);
    calcular(fig).forEach((c) => console.log(`Conta: ${c}`));
    r.erros.forEach((e) => console.log(`ERRO: ${e}`));
    if (!r.erros.length) gravar(`${nome}.html`, pagina(`Molde ${nome}`, [bloco(nome, fig)]));
  },
  folha() { gravar('folha.html', pagina(`Folha de revisão: ${Object.keys(MOLDES).length} moldes${animado ? ' (animados)' : ''}`, Object.entries(MOLDES).map(([k, m]) => bloco(k, { molde: k, dados: m.exemplo })))); },
  conteudo() {
    const achadas = figurasDoConteudo();
    if (!achadas.length) return console.log('Nenhuma figura no conteúdo ainda (o campo "figura" entra no formato novo, Fase 1).');
    achadas.forEach(({ onde, fig }) => {
      const r = desenhar(fig);
      console.log(`${r.erros.length ? 'ERRO ' : 'ok   '}${onde}: ${fig.molde}${r.erros.length ? ` -> ${r.erros.join('; ')}` : ''}`);
    });
    gravar('conteudo.html', pagina('Figuras do conteúdo', achadas.map(({ onde, fig }) => bloco(onde, fig))));
  },
  async prancha() {
    const r = await fotografarPrancha(join(RAIZ, 'materiais/para-gemini/prancha-de-referencia.webp'));
    console.log(`Gravado: materiais/para-gemini/prancha-de-referencia.webp (${r.largura} px, ${Math.round(r.bytes / 1024)} KB)`);
  },
  catalogo() { writeFileSync(ARQ_CATALOGO, gerarCatalogo()); console.log(`Catálogo refeito: ferramentas/figuras/FIGURAS.md (${Object.keys(MOLDES).length} moldes).`); },
};

if (comandos[cmd]) await comandos[cmd]();
else console.log(readFileSync(new URL(import.meta.url), 'utf8').split('\n').filter((l) => l.startsWith('//')).map((l) => l.slice(3)).join('\n'));
