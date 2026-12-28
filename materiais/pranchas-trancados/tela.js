import { svgDaCarta, svgDaFigurinha, comoImagem } from './colecao/desenhar.js';
import { sombraCarta, sombraFigurinha } from './sombra.js';
import { miudo, grande, NOMES } from './miudos.js';
import { ICONES_CEU } from './icones-hoje.js';

const $ = (i) => document.getElementById(i);
const TELAS = {
  cartas: ['Cartas', 'Cartas colecionáveis', ['A carta que falta mostra a sombra do próprio desenho. Hoje são todas iguais, com um cadeado cinza.', 'O nome continua escondido até o aluno ganhar.', 'A próxima carta aparece no alto, com a barra de quanto falta.']],
  album: ['Álbum', 'Álbum de figurinhas', ['As 59 figurinhas que faltam também ficam em sombra. Role para ver todas.', 'O nome da habilidade fica embaixo de cada uma; hoje aparece só o código.', 'Coladas e faltando têm a mesma moldura, sem o tracejado cinza.']],
  config: ['Configurações', 'Configurações', ['Até 18 cartões soltos viram 6 grupos com desenho: Aparência, Sons e voz, Leitura e conforto, Este celular, Código do professor e Zerar.', 'Os pares de botões Ligado e Desligado viram uma chave só, na mesma linha do nome.', 'Nenhum ajuste sai: muda só a arrumação.']],
  icones: ['Ícones pequenos', 'Ícones pequenos', ['Os 17 ícones pequenos ganham a sombra e o brilho dos grandes.', 'O cadeado aparece inteiro no céu escuro. Hoje a alça some.', 'Certo e errado ficam com o sinal branco, mais fácil de ver.']]
};
const CARTAS = [['Pitágoras', 40, 'pitagoras', 3], ['Euclides', 92, 'euclides', 2], ['Hipátia de Alexandria', 144, 'hipatia', 1], ['', 196, 'alkhwarizmi'], ['', 248, 'bhaskara'], ['', 300, 'eratostenes'], ['', 352, 'euler'], ['', 404, 'arquimedes'], ['', 456, 'gauss'], ['', 508, 'ada'], ['', 560, 'malbatahan'], ['', 612, 'florence'], ['', 664, 'kovalevskaya'], ['', 716, 'bayes'], ['', 768, 'noether'], ['', 820, 'gomide'], ['', 872, 'katherine'], ['', 924, 'mirzakhani'], ['', 1000, 'avila']];
const GANHAS = { '9N1.1': 3, '9N1.2': 2, '9N1.5': 1, '9N1.9': 1 }, ACAB = ['', 'vibrante', 'vitral', 'metalico'], ACERTOS = 150;
const img = (svg) => `<img src="${comoImagem(svg)}" alt="" width="92" height="92">`;
const pontos = (n) => `<span class="pt">${'<i></i>'.repeat(n)}</span>`;
const barra = (p, k = '') => `<div class="ba ${k}"><i style="width:${p}%"></i></div>`;
let tela = 'cartas', modo = 'novo';
const est = { letra: 'n', tema: 'a', ceu: 'e', pele: 2, cab: 0, som: 1, vib: 1, ler: 0, ani: 1, con: 0, esp: 0, not: 0 };

const sg = (k, l) => `<div class="sg" role="group">${l.map(([i, r]) => `<button type="button" data-sg="${k}" data-v="${i}" aria-pressed="${est[k] === i}">${r}</button>`).join('')}</div>`;
const cores = (k, l) => `<div class="ch" role="group">${l.map(([n, c], i) => `<button type="button" data-sg="${k}" data-v="${i}" aria-label="${n}" aria-pressed="${est[k] === i}" style="background:${c}"></button>`).join('')}</div>`;
const chave = (k, t, x) => `<div class="aj"><div><b>${t}</b><p>${x}</p></div><button type="button" class="li0" role="switch" data-ch="${k}" aria-checked="${!!est[k]}" aria-label="${t}"><i></i></button></div>`;
const linha = (t, x, corpo) => `<div class="aj"><div class="in"><b>${t}</b>${x ? `<p>${x}</p>` : ''}</div>${corpo}</div>`;
const botao = (t) => `<button type="button" class="b b--b">${t}</button>`;
const grupo = (g, t, corpo) => `<section class="c"><div class="cg"><span class="az">${grande(g)}</span><h3>${t}</h3></div>${corpo}</section>`;

const NOVO = {
  cartas() {
    const prox = CARTAS[3];
    return `<section class="c"><div class="px">${img(sombraCarta(prox[2]))}<div><h3>Próxima carta</h3><p class="pq">Faltam <b>46 acertos</b></p>${barra(ACERTOS / prox[1] * 100)}<p class="pq su">${ACERTOS} de ${prox[1]}</p></div></div></section>
      <div class="bi">Sua coleção<small>3 de 19 cartas</small></div>
      <div class="gr">${CARTAS.map(([n, m, d, a], i) => `<button type="button" class="fg" data-carta="${i}"><small>${m.toLocaleString('pt-BR')} acertos</small><span class="q">${img(a ? svgDaCarta(d, ACAB[a]) : sombraCarta(d))}${a ? '' : miudo('cadeado')}</span>${a ? pontos(a) + n : '<span>Bloqueada</span>'}</button>`).join('')}</div>`;
  },
  album() {
    return `<section class="c"><h3>4 de 59 coladas</h3>${barra(7, 'r')}<p class="pq su">A medalha de bronze cola a figurinha. Prata e ouro liberam acabamentos novos.</p></section>${[1, 2, 3, 4].map((b) => {
      const l = HABS.filter((h) => h[2] === b);
      return `<div class="gr"><div class="bi">${b}º bimestre<small>${b === 1 ? 4 : 0} de ${l.length}</small></div>${l.map(([c, n]) => { const a = GANHAS[c];
        return `<button type="button" class="fg" data-fig="${c}"><small>${c}</small><span class="q">${img(a ? svgDaFigurinha(c, ACAB[a]) : sombraFigurinha(c))}${a ? '' : miudo('cadeado')}</span>${a ? pontos(a) : ''}<span>${n}</span></button>`; }).join('')}</div>`;
    }).join('')}`;
  },
  config() {
    return grupo('tela', 'Aparência',
      linha('Tamanho da letra', '', sg('letra', [['n', '<span style="font-size:14px">Normal</span>'], ['g', '<span style="font-size:16px">Grande</span>'], ['m', '<span style="font-size:18px">Maior</span>']]))
      + linha('Tema', 'Automático segue o celular.', sg('tema', [['a', 'Automático'], ['c', 'Claro'], ['s', 'Escuro']]))
      + linha('Céu', est.ceu === 'e' ? 'Sempre estrelado.' : 'Claro das 6h às 18h e estrelado à noite.', sg('ceu', [['e', 'Céu escuro'], ['d', 'Dia e noite']]))
      + linha('Astronauta', 'Pele e cabelo.', `<div class="ast"><img src="astronauta.svg" alt="" width="58" height="92"><div>${cores('pele', [['Pele muito clara', '#f3d2b3'], ['Pele clara', '#e0a878'], ['Pele morena', '#a8683f'], ['Pele marrom', '#7a4a2b'], ['Pele escura', '#4a2c1a']])}${cores('cab', [['Cabelo preto', '#1a0f05'], ['Cabelo castanho', '#523720'], ['Cabelo loiro', '#d9a441'], ['Cabelo ruivo', '#b5482a']])}</div></div>`)
      + linha('Visual do app', 'Só no app de teste. Atual: Constelação.', botao('Escolher visual')))
    + grupo('som', 'Sons e voz', chave('som', 'Som', 'Acerto e erro. O simulado fica em silêncio.') + chave('vib', 'Vibração', 'Só em celulares que vibram (Android).')
      + linha('Voz da leitura', 'A voz do alto-falante das questões e das lições.', `<select class="cp" aria-label="Voz da leitura"><option>Voz padrão do aparelho</option></select>${botao('Ouvir um exemplo')}`)
      + chave('ler', 'Ler as perguntas sozinho', 'Lê o enunciado assim que a questão abre. No simulado, só quando você toca no alto-falante.'))
    + grupo('ler', 'Leitura e conforto', chave('ani', 'Animações', 'Movimentos e transições. Desligue se incomodam.') + chave('con', 'Alto contraste', 'Cores mais fortes e contornos mais grossos.')
      + chave('esp', 'Espaçamento amplo', 'Mais espaço entre letras e linhas. Ajuda na dislexia.') + linha('Modo leve', 'Seu celular parece lento, então cortamos as animações mais pesadas.', botao('Usar animações completas')))
    + grupo('celular', 'Este celular', linha('Instalar o app', 'Fica na tela do celular, abre mais rápido e funciona sem internet.', botao('Instalar o app')) + linha('Tela cheia', 'Esconde a barra do navegador.', botao('Entrar em tela cheia'))
      + chave('not', 'Avisar versão nova', 'O celular mostra um aviso quando sair versão nova.'))
    + grupo('codigo', 'Código do professor', `<p class="pq su">Só se o professor passou um código que começa com T.</p><input class="cp" aria-label="Código" placeholder="T-XXXX" style="font-weight:700;font-size:19px;letter-spacing:.06em;text-align:center">${botao('Usar código')}`)
    + grupo('apagar', 'Zerar progresso', `<p class="pq su">Apaga pontos, moedas, medalhas e habilidades deste celular e volta ao cadastro. Não dá para desfazer.</p>${botao('Zerar meu progresso')}`)
    + '<p class="pq" style="color:var(--sv);padding:0 6px">Estes ajustes ficam guardados só neste aparelho.</p>';
  },
  icones(velho) {
    const ic = (n, t = 22) => (velho ? (ICONES_CEU[n === 'engrenagem' ? 'ajustes' : n]).replace('width="20" height="20"', `width="${t}" height="${t}"`) : miudo(n, t));
    return `<p class="ro">Na Início</p><div class="ph"><span>${ic('chama')}5 dias</span><span>${ic('estrela')}1.240 XP</span><span>${ic('moeda')}320</span></div>
      <p class="ro">No Mapa</p><div class="ch4"><span>1º<br>4/11</span>${[2, 3, 4].map((b) => `<span>${b}º${ic('cadeado', 24)}</span>`).join('')}</div>
      <section class="c"><h3>Na questão</h3><div class="ph">${`<button type="button" class="b b--b pc">${ic('som', 24)}Ouvir</button><button type="button" class="b b--b pc">${ic('dica', 24)}Dica</button>`}</div><div class="rs ok">${ic('certo', 28)}Isso mesmo!</div><div class="rs no">${ic('errado', 28)}Ainda não. Veja o porquê.</div></section>
      <section class="c"><h3>Na Loja</h3>${[['dica', 'Dica', '30'], ['escudo', 'Proteção da sequência', '50']].map(([n, t, p]) => `<div class="it"><span>${ic(n, 38)}</span><b style="flex:1">${t}</b><button type="button" class="b b--b pc">${ic('moeda', 24)}${p}</button></div>`).join('')}<div class="ph"><span class="chip pc" style="font-size:14px;padding:6px 12px;border:0;background:var(--v)">${ic('cadeado')}Abre no nível 3</span></div></section>
      <section class="c"><h3>A família toda</h3><div class="fm">${NOMES.map((n) => `<span>${ic(n, 40)}${ROTULO[n] || n}</span>`).join('')}</div></section>`;
  }
};
const ROTULO = { chama: 'sequência', raio: 'relâmpago', cuidado: 'atenção', escudo: 'proteção', som: 'ouvir', lapis: 'lápis', engrenagem: 'ajustes', livro: 'lições' };

function janela(html) {
  $('jan').innerHTML = `<div class="je" role="dialog" aria-modal="true" aria-label="Detalhe"><section class="c">${html}<button type="button" class="b" data-fecha>Fechar</button></section></div>`;
  $('jan').querySelector('[data-fecha]').focus();
}
let volta = null;
const abrir = {
  carta(i) { const [n, m, d, a] = CARTAS[i];
    janela(`<span class="chip" style="justify-self:center">${m} acertos</span>${img(a ? svgDaCarta(d, ACAB[a]) : sombraCarta(d))}<h3>${a ? n : 'Carta bloqueada'}</h3>${a ? '<p class="pq su">Aqui continua como hoje: a história e os acabamentos.</p>' : `<p class="pq">Chegue a ${m} acertos no app para ganhar esta carta. Faltam ${m - ACERTOS}.</p><div style="width:100%">${barra(ACERTOS / m * 100)}</div>`}`); },
  fig(c) { const a = GANHAS[c], n = HABS.find((h) => h[0] === c)[1];
    janela(`<span class="chip" style="justify-self:center">${c}</span>${img(a ? svgDaFigurinha(c, ACAB[a]) : sombraFigurinha(c))}<h3>${n}</h3><p class="pq ${a ? 'su' : ''}">${a ? 'Aqui continua como hoje: os três acabamentos.' : 'Ganhe a medalha de bronze para colar: 60% de acerto nas últimas 10 questões.'}</p>`); }
};
const grupoB = (l, k, at) => l.map(([i, n]) => `<button type="button" data-${k}="${i}" aria-pressed="${i === at}">${n}</button>`).join('');
function pintar(topo = true) {
  const [, titulo, muda] = TELAS[tela], hoje = modo === 'hoje', foto = hoje && tela !== 'icones';
  $('qual').innerHTML = grupoB(Object.entries(TELAS).map(([k, v]) => [k, v[0]]), 'q', tela);
  $('modo').innerHTML = grupoB([['hoje', 'Hoje'], ['novo', 'Nova, tema claro'], ['escuro', 'Nova, tema escuro']], 'm', modo);
  $('mud').innerHTML = `<h2>${TELAS[tela][0]}: o que muda</h2><ul>${muda.map((x) => `<li>${x}</li>`).join('')}</ul>`;
  $('tit').textContent = titulo; $('jan').innerHTML = '';
  $('fone').classList.toggle('escuro', modo === 'escuro'); $('tela').classList.toggle('foto', foto);
  $('fone').querySelector('header').style.display = foto ? 'none' : '';
  const y = $('tela').scrollTop;
  $('tela').innerHTML = foto ? `<img src="hoje-${tela}.webp" alt="Tela ${titulo} de hoje">` : NOVO[tela](hoje);
  $('tela').scrollTop = topo ? 0 : y;
}
function fechar() { $('jan').innerHTML = ''; volta?.focus({ preventScroll: true }); }
document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && $('jan').innerHTML) fechar(); });
document.addEventListener('click', (e) => {
  if (e.target.classList.contains('je')) return fechar();
  const b = e.target.closest('button'); if (!b) return;
  const v = b.dataset; let alvo;
  if ('fecha' in v) return fechar();
  if (v.carta || v.fig) { volta = b; return v.carta ? abrir.carta(+v.carta) : abrir.fig(v.fig); }
  if (v.q) { tela = v.q; alvo = `[data-q="${tela}"]`; pintar(); }
  else if (v.m) { modo = v.m; alvo = `[data-m="${modo}"]`; pintar(); }
  else if (v.ch) { est[v.ch] = est[v.ch] ? 0 : 1; b.setAttribute('aria-checked', String(!!est[v.ch])); return; }
  else if (v.sg) { est[v.sg] = isNaN(v.v) ? v.v : +v.v; alvo = `[data-sg="${v.sg}"][data-v="${v.v}"]`; pintar(false); }
  if (alvo) document.querySelector(alvo)?.focus({ preventScroll: true });
});
pintar();
