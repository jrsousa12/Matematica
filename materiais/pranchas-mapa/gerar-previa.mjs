// Monta a prévia das estrelas do Mapa: captura a tela real do app (HTML e as regras de CSS que ela usa)
// e junta com o molde da página (previa-molde.html). Uso: servidor do app na porta 8080 e
//   node materiais/pranchas-mapa/gerar-previa.mjs     (grava previa.html nesta pasta)
import { readFileSync, writeFileSync } from 'node:fs';
import { chromium, novaPessoa } from '../../app-matematica-9ano/tests/auxiliar-e2e.mjs';

const raiz = new URL('../../app-matematica-9ano/', import.meta.url);
const lista2 = JSON.parse(readFileSync(new URL('js/data/2027/bimestre-2.json', raiz)));
const extras = [...new Set(JSON.stringify(lista2).match(/"habilidade":"[^"]+"/g))].slice(0, 9).map((x) => ({ codigo: x.split('"')[3], desde: '2026-12-01' }));
const navegador = await chromium.launch();
const A = await novaPessoa(navegador, '2027-05-10', { colorScheme: 'light', viewport: { width: 390, height: 780 }, serviceWorkers: 'block' });
// Só na captura: calendário com o 1º e metade do 2º bimestre abertos, para aparecerem os 5 estados
const bim2 = JSON.parse(readFileSync(new URL('js/data/calendario.json', raiz)));
await A.page.route('**/calendario.json*', (r) => r.fulfill({ json: { ...bim2, habilidades: [...bim2.habilidades, ...extras] } }));
await A.abrir(); await A.cadastrar('Aluno Prévia');
const habs = (await A.ler('habilidades')).sort((a, b) => a.bimestre - b.bimestre || a.ordem - b.ordem);
const dom = (h, situacao, certas, medalha = null) => ({ habilidade: h.codigo, situacao, medalha, medalha_em: null, inicio: null,
  ultimas: Array.from({ length: 10 }, (_, i) => ({ questao_id: `x${i}`, correta: i < certas, peso: 1 })),
  total: 12, acertos_total: certas, ultima_atualizacao: null });
const de = (n) => habs.filter((h) => h.bimestre === n);
await A.gravar('dominio_habilidade', [
  ...de(1).slice(0, 9).map((h, i) => (i % 4 === 0 ? dom(h, 'dominada', 10, 'ouro') : i === 6 ? dom(h, 'reforco', 4) : dom(h, 'dominada', 9, 'prata'))),
  ...de(2).filter((h) => extras.some((e) => e.codigo === h.codigo)).slice(0, 5).map((h, i) => (i > 2 ? dom(h, i === 3 ? 'pratica' : 'reforco', i === 3 ? 6 : 4) : dom(h, 'dominada', i ? 9 : 10, i ? 'prata' : 'ouro')))]);
const { page } = A;
await page.goto('http://localhost:8080/#/mapa'); await page.reload();
await page.waitForSelector('.constelacao');
await page.screenshot({ path: process.env.FOTO || '/dev/null', type: 'png' });

const telas = {}, cartoes = {};
for (const n of [1, 2, 3, 4]) {
  await page.click(`[data-bim="${n}"]`); await page.waitForSelector(`.constelacao[data-bimestre="${n}"]`);
  telas[n] = await page.evaluate(() => document.querySelector('#conteudo').innerHTML);
  Object.assign(cartoes, await page.evaluate(() => Object.fromEntries([...document.querySelectorAll('[data-estrela]')].map((g) => {
    g.dispatchEvent(new MouseEvent('click', { bubbles: true }));
    return [g.dataset.estrela, document.querySelector('.constelacao__cartao').innerHTML];
  }))));
}
await page.click('[data-bim="1"]'); await page.waitForSelector('.constelacao[data-bimestre="1"]');
const { css, topo, barra } = await page.evaluate(() => {
  const vistos = (sel) => { try { return !!document.querySelector(sel.replace(/::[\w-]+/g, '').replace(/:(hover|active|focus(-visible|-within)?)/g, '')); } catch { return false; } };
  const partes = (s) => { const r = ['']; let p = 0; for (const c of s) { if (c === '(') p++; if (c === ')') p--; if (c === ',' && !p) r.push(''); else r[r.length - 1] += c; } return r.map((x) => x.trim()); };
  const troca = (s) => partes(s).map((x) => (/^(:root|html)/.test(x) ? x : `:where(.fone) ${x}`)
    .replace(/:root|\bhtml\b/g, '.fone').replace(/(^|[\s(,>])body(?![\w-])/g, '$1.corpo')).join(',');
  const ler = (regras) => [...regras].map((r) => {
    if (r instanceof CSSKeyframesRule) return /estrela|gaveta/.test(r.name) ? r.cssText : '';
    if (r instanceof CSSMediaRule) return matchMedia(r.conditionText).matches ? ler(r.cssRules) : '';
    if (!(r instanceof CSSStyleRule)) return '';
    const ceu = /data-(ceu|tema-ceu)=|\.estrela|ceu-linha|ceu-cartao|constelacao|medalha|\.card|\.botao/.test(r.selectorText);
    if (/arquipelago/.test(r.selectorText) || !(ceu || vistos(r.selectorText))) return '';
    return `${troca(r.selectorText)}{${r.style.cssText}}`;
  }).filter(Boolean).join('\n');
  return { css: [...document.styleSheets].filter((f) => !f.disabled && matchMedia(f.media.mediaText || 'all').matches).map((f) => ler(f.cssRules)).join('\n'),
    topo: document.querySelector('.app-topo').outerHTML, barra: document.querySelector('.barra-inferior').outerHTML };
});
await navegador.close();
const fonte = (n) => `data:font/woff2;base64,${readFileSync(new URL(`fontes/${n}.woff2`, raiz)).toString('base64')}`;
const fontes = [['Lexend', 'lexend', '100 900'], ['Baloo 2', 'baloo-2', '400 800']].map(([f, a, p]) => `@font-face{font-family:"${f}";src:url(${fonte(a)}) format("woff2");font-weight:${p}}`).join('\n');
const dados = JSON.stringify({ telas, cartoes, topo, barra }).replace(/</g, '\\u003c');
const aqui = (n) => new URL(n, import.meta.url);
const pagina = readFileSync(aqui('previa-molde.html'), 'utf8').replace('/*FONTES*/', () => fontes).replace('/*APP*/', () => css).replace('/*DADOS*/', () => dados);
writeFileSync(aqui('previa.html'), pagina);
console.log(`previa.html: ${Math.round(pagina.length / 1024)} KB`);
