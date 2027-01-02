// Gera a prévia do fim da missão (resumo dos prêmios, 4 opções): abre o app de verdade com uma aluna de exemplo, guarda o
// Resultado de hoje em 3 tipos de dia e monta cada opção com as peças do app.
// Uso: app servido; APP_URL=http://localhost:8080/ node gerar.mjs <pasta-de-saída>.
import { mkdirSync, writeFileSync, copyFileSync, readFileSync, cpSync } from 'node:fs';
import { join } from 'node:path';
import { chromium, novaPessoa } from '../../app-matematica-9ano/tests/auxiliar-e2e.mjs';

const APP = new URL('../../app-matematica-9ano/', import.meta.url).pathname;
const AQUI = new URL('.', import.meta.url).pathname;
const SAIDA = process.argv[2];
mkdirSync(join(SAIDA, 'css'), { recursive: true });
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-06-16');
const { page } = P;
await P.abrir(); await P.cadastrar('Ana Exemplo');
const habs = await P.ler('habilidades');
const hab = (cod) => habs.find((h) => h.codigo === cod) ?? habs[0];
const [forte, outra] = [hab('9N1.5'), hab('9N1.4')];
await P.gravar('progresso', [{ ...await P.ler('progresso', 'aluno'), xp_total: 2480, nivel: 6, moedas: 340, streak_atual: 5, streak_recorde: 9 }]);
const itens = Array.from({ length: 10 }, (_, i) => ({ id: `q${i}`, habilidade: (i < 6 ? forte : outra).codigo, correta: i !== 3 }));
const base = { tipo: 'missao', primeiraDoDia: true, acertos: 9, total: 10, itens, xp: 120, moedas: 25, streak: 5, nivel: 6, subiuNivel: false, dominadas: [], medalhas: [], badges: [], erradas: ['q3'] };
const DIAS = {
  cheio: { ...base, subiuNivel: true, dominadas: [forte.codigo], medalhas: [{ habilidade: outra.codigo, medalha: 'bronze' }], selos: [{ area: 'N', nivel: 2 }], badges: ['dominadas_10', 'sequencia_10'] },
  um: { ...base, selos: [{ area: 'N', nivel: 2 }] },
  nenhum: base
};
await P.gravar('config', [{ key: 'selos', value: { N: { perfeitas: 5, datas: ['2027-03-01', '2027-06-16'] } } }]);

const telas = {}, medidas = {};
for (const [dia, r] of Object.entries(DIAS)) {
  await P.abrir('#/inicio');
  await P.gravar('config', [{ key: 'ultimo_resultado', value: r }]);
  await P.abrir('#/resultado');
  await page.waitForSelector('.resultado-fim', { state: 'attached' });
  await page.mouse.click(20, 300); await page.waitForTimeout(1300);
  const prontas = await page.evaluate(async ({ dia, forte, outra }) => {
    const m = (c) => import(new URL(`js/${c}`, location.href).href);
    const { desenhoSelo } = await m('ui/selos.js'); const { desenhoConquista } = await m('ui/conquistas-desenho.js');
    const { htmlBrasao } = await m('ui/perfil-brasao.js');
    document.querySelectorAll('.modal-fundo, .bau-tela').forEach((e) => e.remove());
    const tela = document.querySelector('.tela-ceu').cloneNode(true);
    tela.querySelectorAll('.recompensa--espera').forEach((e) => e.classList.remove('recompensa--espera'));
    tela.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; });
    const v = ['+120', '+25', '5'];
    tela.querySelectorAll(':scope > .indicadores strong').forEach((e, i) => { e.textContent = v[i]; });
    const antes = tela.outerHTML;
    const numeros = tela.querySelector(':scope > .indicadores').innerHTML;
    [...tela.children].slice(1).filter((e) => !e.matches('.resultado-fim') && !/O que você treinou|Para revisar/.test(e.textContent)).forEach((e) => e.remove());
    const d = document.createElement('div'); d.innerHTML = htmlBrasao({ nivel: 6, faltam: 1, percentual: 0 }, '', '');
    const todos = [
      { a: d.querySelector('.brasao').outerHTML, t: 'Você chegou ao nível 6!', s: 'Seu brasão mudou', c: 'Nível 6' },
      { a: desenhoConquista('medalha_prata', true), t: 'Habilidade dominada', s: `${forte}. Medalha de prata`, c: 'Dominada' },
      { a: desenhoSelo('N', 2), t: 'Selo de Prata em Números', s: '5 rodadas perfeitas', c: 'Selo de Prata' },
      { a: desenhoConquista('medalha_bronze', true), t: 'Medalha de bronze', s: outra, c: 'Bronze' },
      { a: desenhoConquista('dominadas_10', true), t: 'Conquista: 10 habilidades', s: 'Dominou 10 habilidades', c: 'Conquista' },
      { a: desenhoConquista('sequencia_10', true), t: 'Conquista: 10 em sequência', s: '10 acertos seguidos', c: 'Conquista' }];
    const ganhos = dia === 'cheio' ? todos : dia === 'um' ? [todos[2]] : [];
    const arte = (p, grande = '') => `<span class="premio-arte ${grande}" aria-hidden="true">${p.a}</span>`;
    const nums = `<div class="indicadores">${numeros}</div>`;
    const cartao = (corpo) => `<section class="card pilha-sm resumo-premios"><h2>O que você ganhou</h2>${corpo}</section>`;
    const peca = (p, i) => `<button type="button" class="premio-peca" data-premio="${i}">${arte(p)}<strong>${p.c}</strong></button>`;
    const lugar = '<p class="pequeno suave centro premio-recado" role="status"></p>';
    const maior = (p) => `<div class="premio-maior centro">${arte(p, 'premio-arte--grande')}<strong>${p.t}</strong><small>${p.s}</small></div>`;
    const montar = {
      a: () => cartao(nums + (ganhos.length ? `<ul class="premio-lista">${ganhos.map((p) => `<li>${arte(p)}<span><strong>${p.t}</strong><small>${p.s}</small></span></li>`).join('')}</ul>` : '')),
      b: () => cartao((ganhos.length ? maior(ganhos[0]) : '') + nums + (ganhos.length > 1 ? `<p class="premio-tambem">E ganhou também</p><div class="premio-grade">${ganhos.slice(1).map((p, i) => peca(p, i + 1)).join('')}</div>${lugar}` : '')),
      c: () => cartao(nums + (ganhos.length ? `<div class="premio-grade">${ganhos.map(peca).join('')}</div>${lugar}` : '')),
      d: () => cartao(nums + (ganhos.length ? `<div class="premio-um">${ganhos.map((p, i) => `<div data-passo="${i}" ${i ? 'hidden' : ''}>${maior(p)}</div>`).join('')}</div>${ganhos.length > 1
        ? `<p class="pequeno suave centro" data-conta role="status">Prêmio 1 de ${ganhos.length}</p><button type="button" class="botao botao--secundario" data-proximo>Próximo prêmio</button>` : ''}` : ''))
    };
    const saida = { hoje: antes };
    for (const [k, f] of Object.entries(montar)) { const t = tela.cloneNode(true); t.firstElementChild.insertAdjacentHTML('afterend', f()); saida[k] = t.outerHTML; }
    return { saida, ganhos: ganhos.map(({ t, s }) => `${t}: ${s}`) };
  }, { dia, forte: forte.titulo, outra: outra.titulo });
  await page.addStyleTag({ content: readFileSync(join(AQUI, 'novo.css'), 'utf8') });
  for (const [op, html] of Object.entries(prontas.saida)) {
    telas[`${dia}-${op}`] = { html, ganhos: prontas.ganhos };
    medidas[`${dia}-${op}`] = await page.evaluate((h) => { const c = document.getElementById('conteudo'); c.innerHTML = h;
      return { altura: c.scrollHeight, partes: c.querySelector('.tela-ceu').children.length - 2 }; }, html);
  }
}
const attrs = await page.evaluate(() => Object.fromEntries([...document.documentElement.attributes].map((a) => [a.name, a.value])));
const folhas = [...readFileSync(join(APP, 'index.html'), 'utf8').matchAll(/href="(css\/[^"]+\.css)"/g)].map((m) => m[1]).filter((f) => !f.includes('contraste-escuro'));
writeFileSync(join(SAIDA, 'css/app.css'), [...new Set(folhas)].map((f) => readFileSync(join(APP, f), 'utf8')).join('\n') + readFileSync(join(AQUI, 'novo.css'), 'utf8'));
cpSync(join(APP, 'fontes'), join(SAIDA, 'fontes'), { recursive: true });
const TIPO = { svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp' };
const icones = Object.fromEntries([...new Set(JSON.stringify(telas).match(/icons\/[\w/.-]+\.(?:svg|png|webp)/g))].map((a) =>
  [a, `data:${TIPO[a.split('.').pop()]};base64,${readFileSync(join(APP, a)).toString('base64')}`]));
writeFileSync(join(SAIDA, 'telas.json'), JSON.stringify([{ telas, attrs, icones }]));
for (const f of ['index.html', 'tela.html', 'tela.js']) copyFileSync(join(AQUI, f), join(SAIDA, f));
console.log(JSON.stringify(medidas), 'erros:', P.erros.length, P.erros.slice(0, 3));
await browser.close();
