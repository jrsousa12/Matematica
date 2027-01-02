// Gera a prévia da etapa 3 (telas): abre o app de verdade com um aluno de exemplo, guarda o HTML de cada tela
// de hoje e monta as propostas com as mesmas peças. Uso: app servido na 8080; node gerar.mjs <pasta-de-saída>.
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
await P.abrir();
await P.cadastrar('Ana Exemplo');

await page.evaluate(async () => {
  const m = (c) => import(new URL(`js/${c}`, location.href).href);
  const { db } = await m('db/schema.js'); const repo = await m('db/progress-repo.js'); const hab = await m('db/hab-repo.js');
  const { dominioVazio } = await m('motor/dominio.js'); const { registrosBadges } = await m('motor/gamification.js');
  const { AREAS_SELOS, NIVEIS_SELOS } = await m('motor/selos.js');
  const dia = '2027-06-10', quando = `${dia}T10:00:00-03:00`;
  const habs = await hab.listarHabilidades();
  const medalha = (i) => (i < 6 ? 'ouro' : i < 13 ? 'prata' : 'bronze');
  await db.dominio_habilidade.bulkPut(habs.slice(0, 21).map((h, i) => ({ ...dominioVazio(h.codigo), medalha: medalha(i), medalha_em: quando,
    situacao: i < 13 ? 'dominada' : 'praticando', total: 30, acertos_total: 24, ultima_atualizacao: quando })));
  await db.respostas.bulkPut(Array.from({ length: 310 }, (_, i) => ({ id: `r${i}`, sessao_id: 's1', questao_id: `q${i}`, habilidade: habs[i % 21].codigo,
    correta: i < 249, origem: 'missao', respondida_em: quando })));
  await db.sessoes.bulkPut(Array.from({ length: 28 }, (_, i) => ({ id: `s${i}`, data: dia, tipo: 'missao', acertos: 8, total: 10, xp_ganho: 90 })));
  await db.revisao_hab.bulkPut(Array.from({ length: 7 }, (_, i) => ({ item: `q${i}`, tipo_item: 'questao', habilidade: habs[i].codigo, proxima: '2027-06-20' })));
  await repo.salvarBadges(registrosBadges(['primeiro_passo', 'streak_3', 'streak_7', 'medalha_bronze', 'medalha_prata', 'medalha_ouro', 'dominadas_3', 'dominadas_10',
    'pratica_perfeita', 'sequencia_10', 'questoes_100', 'licoes_5', 'simulado_1'], quando));
  await repo.definirConfig('selos', Object.fromEntries(AREAS_SELOS.map((a, i) => [a.id, { perfeitas: [6, 3, 1, 0, 3][i], datas: NIVEIS_SELOS.map(() => dia) }])));
  await repo.definirConfig('trofeus_bimestre', { 1: '2027-04-28' });
  await repo.definirConfig('acessorios', ['bone', 'oculos', 'fone']);
  await repo.definirConfig('cartas_bau', ['c09']);
  const p = await repo.obterProgresso();
  await repo.salvarProgresso({ ...p, xp_total: 2480, nivel: 6, moedas: 340, streak_atual: 5, streak_recorde: 9 });
  const itens = Array.from({ length: 10 }, (_, i) => ({ id: `q${i}`, habilidade: habs[i < 6 ? 12 : 20].codigo, correta: i !== 3 }));
  await repo.definirConfig('ultimo_resultado', { tipo: 'missao', primeiraDoDia: true, acertos: 9, total: 10, itens, xp: 120, moedas: 25, streak: 5, nivel: 6, subiuNivel: true,
    dominadas: [habs[12].codigo], medalhas: [{ habilidade: habs[20].codigo, medalha: 'bronze' }], selos: [{ area: AREAS_SELOS[0].id, nivel: 2 }],
    badges: ['dominadas_10', 'sequencia_10'], erradas: ['q3'] });
});

const telas = {}, medidas = {};
const fechar = () => page.evaluate(() => document.querySelectorAll('dialog[open], .modal-fundo, .bau-tela').forEach((e) => e.remove()));
async function guardar(nome, titulo, html) {
  if (html !== undefined) await page.evaluate((h) => { document.getElementById('conteudo').innerHTML = h; }, html);
  await page.evaluate(() => { document.querySelectorAll('.recompensa--espera').forEach((e) => e.classList.remove('recompensa--espera'));
    document.querySelectorAll('.estrela-xp, .confete').forEach((e) => e.remove()); document.querySelectorAll('img').forEach((i) => { i.loading = 'eager'; }); scrollTo(0, 0); });
  await page.waitForTimeout(250);
  telas[nome] = { titulo, html: await page.$eval('#conteudo', (e) => e.innerHTML) };
  medidas[nome] = await page.evaluate(() => ({ altura: document.getElementById('conteudo').scrollHeight, tela: innerHeight - 124 }));
}
async function deHoje(nome, hash, titulo) { await P.abrir(hash); await page.waitForTimeout(1500); await fechar(); await guardar(nome, titulo); }

// ---------- Como está hoje
await deHoje('praticar-antes', '#/praticar', 'Praticar');
await deHoje('perfil-antes', '#/perfil', 'Perfil');
const perfilAntes = await page.$eval('#conteudo', (e) => e.innerHTML);
await deHoje('album', '#/album', 'Álbum de figurinhas');
await deHoje('cartas', '#/cartas', 'Cartas');
await deHoje('simulado', '#/praticar/simulado', 'Simulado');
await P.abrir('#/resultado'); await page.waitForSelector('.resultado-fim', { state: 'attached' });
await page.mouse.click(20, 300); await page.waitForTimeout(1500); await fechar();
await page.evaluate(() => { const v = ['+120', '+25', '5']; document.querySelectorAll('.indicador strong').forEach((e, i) => { e.textContent = v[i]; }); });
medidas.partesAntes = await page.locator('.tela-ceu > *').count() - 1;
await guardar('resultado-antes', 'Resultado');
const resultadoAntes = telas['resultado-antes'].html;

// ---------- Como ficará
const nova = await page.evaluate(async ({ perfilAntes, resultadoAntes }) => {
  const m = (c) => import(new URL(`js/${c}`, location.href).href);
  const { bloco, dupla } = await m('ui/blocos-aba.js'); const { ICONES } = await m('ui/icones.js'); const { desenhoEstudo } = await m('ui/desenhos-estudo.js');
  const { desenhoSelo } = await m('ui/selos.js'); const { desenhoConquista } = await m('ui/conquistas-desenho.js'); const { htmlTrofeu } = await m('ui/chefao-svg.js');
  const { desenhoCarta } = await m('ui/cartas-svg.js'); const { svgFigurinha } = await m('ui/album-svg.js');
  const { AREAS_SELOS } = await m('motor/selos.js'); const hab = await m('db/hab-repo.js'); const { carregarCartas } = await m('util/extras.js');
  const { arquivoAcessorio } = await m('motor/acessorios.js');
  const habs = await hab.listarHabilidades(), cartas = await carregarCartas();
  const carta = (id) => cartas.find((c) => c.id === id);
  const ler = (h) => { const d = document.createElement('div'); d.innerHTML = h; return d; };

  const grupo = (titulo, texto, corpo) => `<section class="pilha-sm grupo-aba"><div><h2>${titulo}</h2><p class="pequeno suave">${texto}</p></div><div class="pilha aba-blocos">${corpo}</div></section>`;
  const praticar = `<div class="pilha" id="t-praticar">
    <button type="button" class="card bloco-aba bloco-codigo" data-abrir-codigo><span class="bloco-aba__icone">${desenhoEstudo('bilhete')}</span>
      <span class="bloco-aba__texto"><span class="bloco-aba__titulo">Tenho um código</span><span class="pequeno suave">O que o professor passou para você</span></span></button>
    ${grupo('Estudar para valer', 'Para aprender e se preparar para a prova', bloco({ href: '#/caderno', icone: 'erros', titulo: 'Revise seus erros (7)', texto: 'Refaça as que você errou, com a explicação.', classe: 'bloco-aba--destaque' })
      + dupla(bloco({ href: '#/praticar/simulado', icone: 'alvo', titulo: 'Simulado', texto: 'O mini da semana' }), bloco({ href: '#/olimpiadas', icone: 'olimpiada', titulo: 'Olimpíadas', texto: 'OBMEP e OLITEF' })))}
    ${grupo('Treino rápido', 'Cabe em poucos minutos', bloco({ href: '#/contas', icone: 'contas', titulo: 'Contas do dia', texto: '10 contas, uns 5 minutos' })
      + dupla(bloco({ href: '#/praticar/relampago', icone: 'raio', titulo: 'Relâmpago', texto: '60 segundos, valendo recorde' }), bloco({ href: '#/flashcards', icone: 'cartoes', titulo: 'Flashcards', texto: 'Cartões de virar' })))}
    ${grupo('Explorar', 'Para brincar e experimentar', dupla(bloco({ href: '#/jogos', icone: 'jogo', titulo: 'Jogos', texto: 'Partidas que valem moedas' }), bloco({ href: '#/labs', icone: 'lab', titulo: 'Laboratórios', texto: 'Mexa nos números' })))}
  </div>`;

  // Perfil: saem acessórios, álbum, troféus, selos e conquistas; entra o cartão da coleção logo depois do brasão.
  const p = ler(perfilAntes);
  const n = (s) => p.querySelector(s);
  const conta = (s) => (n(s).textContent.match(/\((\d+) de (\d+)\)/) || []).slice(1).map(Number);
  const trof = conta('#sec-trofeus'), sel = conta('#sec-selos'), conq = conta('#sec-conquistas');
  const totais = { fig: [21, habs.length], car: [6, cartas.length], trof, sel, conq, ace: [3, 8] };
  const soma = Object.values(totais).reduce((a, [x, y]) => [a[0] + x, a[1] + y], [0, 0]);
  const barra = (a, b) => `<span class="barra-progresso" aria-hidden="true"><span style="width:${Math.round(a / b * 100)}%"></span></span>`;
  const perto = n('.conquista-perto').outerHTML;
  const secao = { trofeus: n('#sec-trofeus'), selos: n('#sec-selos'), conquistas: n('#sec-conquistas'), acessorios: n('#cartao-acessorios') };
  const dentro = {};
  for (const [k, el] of Object.entries(secao)) {
    const c = el.cloneNode(true); c.querySelector('summary')?.remove(); c.querySelector('.conquista-perto')?.remove();
    dentro[k] = k === 'acessorios' ? `<div class="pilha">${c.outerHTML}</div>` : `<div class="pilha">${c.innerHTML}</div>`;
    el.remove();
  }
  const arte = { fig: svgFigurinha(habs[0].codigo, 'classico'), car: desenhoCarta(carta('c01'), 'vibrante', 84), trof: htmlTrofeu(1, true),
    sel: desenhoSelo(AREAS_SELOS[0].id, 3), conq: desenhoConquista('dominadas_10', true), ace: `<img src="${arquivoAcessorio('bone')}" alt="">` };
  const cartao = ler(`<section class="card pilha-sm colecao-cartao"><div class="linha linha--entre"><h2>Minha coleção</h2><span class="pequeno suave">${soma[0]} de ${soma[1]}</span></div>
    <div class="colecao-fila" aria-hidden="true">${['fig', 'car', 'trof', 'sel', 'conq'].map((k) => `<span class="colecao-arte">${arte[k]}</span>`).join('')}</div>${barra(...soma)}
    <a class="botao botao--secundario botao--compacto" href="#/colecao">Ver a coleção</a></section>`).firstElementChild;
  const album = [...p.querySelectorAll('section.card')].find((s) => s.querySelector('a[href="#/album"]'));
  album.remove();
  p.querySelector('.grade-2 > section').after(cartao);
  const est = [...p.querySelectorAll('section.card')].find((s) => s.querySelector('.indicadores--pares'));
  est.insertAdjacentHTML('beforeend', '<a class="botao botao--secundario botao--compacto" href="#/ranking">Ver meus recordes</a>');

  const peca = (k, titulo, para) => { const [a, b] = totais[k]; return `<a class="card colecao-peca" href="#/${para}"><span class="colecao-arte">${arte[k]}</span>
    <span class="bloco-aba__titulo">${titulo}</span><span class="pequeno suave">${a} de ${b}</span>${barra(a, b)}</a>`; };
  const colecao = `<div class="pilha">${perto}<div class="colecao-grade">${peca('fig', 'Figurinhas', 'album')}${peca('car', 'Cartas', 'cartas')}${peca('trof', 'Troféus', 'trofeus')}
    ${peca('sel', 'Selos', 'selos')}${peca('conq', 'Conquistas', 'conquistas')}${peca('ace', 'Acessórios', 'acessorios')}</div></div>`;

  // Resultado: um cartão só com tudo o que foi ganho.
  const r = ler(resultadoAntes), tela = r.querySelector('.tela-ceu');
  const indicadores = tela.querySelector('.indicadores').innerHTML;
  const tirar = [...tela.children].slice(1).filter((e) => e.matches('.recompensa, .indicadores, .selo-novo, .carta-nova, .conquista-nova') && !e.matches('.resultado-fim')
    && !/O que você treinou|Para revisar/.test(e.textContent));
  tirar.forEach((e) => e.remove());
  const linha = (desenho, titulo, texto, para) => `<li><a class="ganho" href="#/${para}"><span class="colecao-arte">${desenho}</span><span><strong>${titulo}</strong><small>${texto}</small></span></a></li>`;
  const nivel = ler(perfilAntes).querySelector('.brasao svg, .brasao-nivel svg, [class*=brasao] svg')?.outerHTML || ICONES.estrela;
  const resumo = `<section class="card pilha-sm recompensa resumo-premios"><h2>O que você ganhou</h2>
    <div class="indicadores">${indicadores}</div>
    <ul class="ganhos">${linha(nivel, 'Você chegou ao nível 6!', 'Seu brasão mudou', 'perfil')}
    ${linha(desenhoConquista('medalha_prata', true), 'Habilidade dominada', `${habs[12].titulo}. Medalha de prata`, 'album')}
    ${linha(desenhoConquista('medalha_bronze', true), 'Medalha de bronze', habs[20].titulo, 'album')}
    ${linha(desenhoCarta(carta('c05'), 'vibrante', 84), 'Carta nova', carta('c05').nome, 'cartas')}
    ${linha(desenhoSelo(AREAS_SELOS[0].id, 2), 'Selo de Prata', `${AREAS_SELOS[0].nome}: 5 rodadas perfeitas`, 'selos')}
    ${linha(desenhoConquista('dominadas_10', true), 'Conquista: 10 habilidades', 'Dominou 10 habilidades', 'conquistas')}
    ${linha(desenhoConquista('sequencia_10', true), 'Conquista: 10 em sequência', '10 acertos seguidos', 'conquistas')}</ul></section>`;
  tela.firstElementChild.insertAdjacentHTML('afterend', resumo);
  return { praticar, perfil: p.innerHTML, colecao, resultado: r.innerHTML, ...dentro };
}, { perfilAntes, resultadoAntes });

await page.addStyleTag({ content: readFileSync(join(AQUI, 'novo.css'), 'utf8') });
await page.evaluate(() => { location.hash = '#/praticar'; }); await page.waitForTimeout(800);
await guardar('praticar', 'Praticar', nova.praticar);
await page.evaluate(() => { location.hash = '#/perfil'; }); await page.waitForTimeout(1200);
await guardar('perfil', 'Perfil', nova.perfil);
await guardar('colecao', 'Minha coleção', nova.colecao);
for (const [k, t] of [['trofeus', 'Troféus'], ['selos', 'Selos'], ['conquistas', 'Conquistas'], ['acessorios', 'Acessórios']]) await guardar(k, t, nova[k]);
await page.evaluate(() => { location.hash = '#/resultado'; }); await page.waitForTimeout(2500); await fechar();
await guardar('resultado', 'Resultado', nova.resultado);
medidas.partesDepois = await page.locator('.tela-ceu > *').count() - 1;

const casca = await page.evaluate(() => ({ nav: document.querySelector('.barra-inferior').outerHTML, moedas: '', attrs: Object.fromEntries([...document.documentElement.attributes].map((a) => [a.name, a.value])) }));
casca.voltar = await page.evaluate(async () => (await import(new URL('js/ui/icones.js', location.href).href)).ICONES.voltar);
await P.abrir('#/praticar'); casca.moedas = await page.$eval('#topo-moedas', (e) => e.innerHTML);
// O álbum tem 59 desenhos embutidos: na prévia basta o 1º e o 2º bimestres.
telas.album.html = await page.evaluate((h) => { const d = document.createElement('div'); d.innerHTML = h;
  d.querySelectorAll('section[data-bimestre="3"], section[data-bimestre="4"]').forEach((e) => e.remove()); return d.innerHTML; }, telas.album.html);

const indice = readFileSync(join(APP, 'index.html'), 'utf8');
const folhas = [...indice.matchAll(/href="(css\/[^"]+\.css)"/g)].map((m) => m[1]).filter((f) => !f.includes('contraste-escuro'));
writeFileSync(join(SAIDA, 'css/app.css'), [...new Set(folhas)].map((f) => readFileSync(join(APP, f), 'utf8')).join('\n') + readFileSync(join(AQUI, 'novo.css'), 'utf8'));
cpSync(join(APP, 'fontes'), join(SAIDA, 'fontes'), { recursive: true });
const arquivos = new Set(JSON.stringify(telas).match(/icons\/[\w/.-]+\.(?:svg|png|webp)/g));
const TIPO = { svg: 'image/svg+xml', png: 'image/png', webp: 'image/webp' };
writeFileSync(join(SAIDA, 'icones.json'), JSON.stringify([Object.fromEntries([...arquivos].map((a) =>
  [a, `data:${TIPO[a.split('.').pop()]};base64,${readFileSync(join(APP, a)).toString('base64')}`]))]));
mkdirSync(join(SAIDA, 'icons/selos'), { recursive: true });
for (const a of ['4-cristal', '5-lendario']) copyFileSync(join(APP, `icons/selos/moldura-numeros-${a}.svg`), join(SAIDA, `icons/selos/moldura-numeros-${a}.svg`));
writeFileSync(join(SAIDA, 'telas.json'), JSON.stringify([{ telas, casca }]));
for (const f of ['index.html', 'tela.html', 'tela.js']) copyFileSync(join(AQUI, f), join(SAIDA, f));
console.log(JSON.stringify(medidas), 'erros:', P.erros.length, P.erros.slice(0, 3));
await browser.close();
