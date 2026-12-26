// Service worker: cache offline de todos os arquivos estaticos.
// Arquivos de codigo: cache primeiro (atualize VERSAO a cada publicacao).
// Pagina e conteudo (js/data/*.json): rede primeiro com limite de 3 s, depois cache.

const VERSAO = 'mat9-v2.45.0';
// App tester (/teste/): caches com prefixo próprio; cada programa apaga só os seus (app, painel, principal e tester).
const PREFIXO = self.location.pathname.includes('/teste/') ? 'teste-' : '';
const CACHE = PREFIXO + VERSAO;
importScripts('sw-imagens.js'); // imagemPrimeiro(): cache próprio das imagens, sem a versão no nome

const ARQUIVOS = [
  'icons/mascotes/astronauta-apontando.svg', 'icons/mascotes/astronauta-dica.svg', 'icons/mascotes/astronauta-duvida.svg', 'icons/mascotes/astronauta-caminhando.svg', 'icons/mascotes/astronauta-pulando.svg', 'icons/mascotes/astronauta-relogio.svg', 'icons/mascotes/astronauta-surpreso.svg', 'icons/mascotes/astronauta-vitoria.svg',
  'js/util/ambiente.js', 'js/util/aluno-ativo.js', 'js/motor/alunos-aparelho.js', 'js/db/alunos-aparelho.js', 'js/db/alunos-resumo.js',
  'js/ui/teclado-senha.js', 'js/ui/alunos-adicionar.js', 'js/ui/alunos-escolher.js', 'js/ui/perfil-alunos.js', 'css/alunos.css',
  'js/motor/senha-esquecida.js', 'js/db/alunos-remover.js', 'js/ui/alunos-esqueci.js', 'js/ui/alunos-sair.js', 'js/ui/exportar.js',
  './',
  'index.html',
  'manifest.webmanifest',
  'icons/icone.svg',
  'icons/icone-192.png',
  'icons/icone-512.png',
  'icons/icone-maskable-512.png',
  'vendor/dexie.min.js',
  'css/fontes.css', 'css/carga.css', 'js/ui/carga.js', 'js/motor/carga.js',
  'css/tokens.css',
  'css/tokens-escuro.css',
  'css/tokens-ceu.css',
  'css/tokens-ceu-escuro.css',
  'fontes/lexend.woff2',
  'fontes/baloo-2.woff2',
  'fontes/lilita-one.woff2',
  'fontes/OFL-lexend.txt',
  'fontes/OFL-baloo-2.txt',
  'fontes/OFL-lilita-one.txt',
  'css/base.css',
  'css/componentes.css',
  'css/telas.css',
  'css/inicio.css', 'icons/mascotes/astronauta-flutuando.svg', 'icons/mascotes/astronauta-acenando.svg', 'icons/mascotes/astronauta-comemorando.svg', 'icons/mascotes/astronauta-consolando.svg', 'icons/mascotes/astronauta-feliz.svg', 'icons/mascotes/astronauta-neutro.svg', 'icons/mascotes/astronauta-pensando.svg', 'css/mascote.css', 'css/aparencia.css', 'js/motor/aparencia.js', 'js/motor/tour.js', 'js/db/aparencia.js', 'js/ui/aparencia.js', 'js/motor/mascote.js', 'js/ui/mascote.js', 'js/ui/home-mascote.js', 'js/ui/mascote-fala.js', 'js/ui/trilha.js', 'js/ui/nomes-curtos.js', 'js/ui/topo-voltar.js', 'js/ui/trilha-folha.js', 'css/trilha.css', 'css/stories.css', 'css/curiosidade.css', 'js/ui/stories.js', 'js/ui/stories-icones.js', 'js/ui/home-acoes.js', 'js/ui/ferias.js', 'js/motor/continuar.js', 'js/motor/trilha.js', 'js/motor/stories.js', 'js/motor/falas.js', 'js/data/falas.json',
  'css/questao.css',
  'css/licao.css',
  'css/mapa-ceu.css', 'css/mapa-visuais.css', 'css/questao-visuais.css', 'css/resultado-visuais.css', 'css/album.css', 'css/colecao-viva.css', 'css/labs.css', 'css/jogos.css', 'css/extras.css', 'css/questao-tipos.css', 'css/imagem.css', 'js/motor/imagens-baixar.js', 'js/util/imagens-offline.js',
  'css/loja.css',
  'css/estados.css',
  'css/questao-ceu.css',
  'css/telas-grandes.css',
  'css/visual-ceu.css', 'css/tokens-arquipelago.css', 'css/tokens-arquipelago-escuro.css', 'css/visual-arquipelago.css',
  'css/configuracoes.css',
  'css/acessorios.css', 'js/motor/acessorios.js', 'js/ui/perfil-acessorios.js', 'icons/acessorios/bone.svg', 'icons/acessorios/oculos.svg', 'icons/acessorios/fone.svg', 'icons/acessorios/capa.svg', 'icons/acessorios/adesivo-planeta.svg', 'icons/acessorios/adesivo-raio.svg', 'icons/acessorios/capacete-dourado.svg', 'icons/acessorios/mochila-jato.svg',
  'css/trofeu.css', 'js/motor/trofeu-modelo.js', 'js/motor/trofeu-animacao.js', 'js/ui/trofeu-3d.js', 'js/ui/trofeu-festa.js', 'icons/trofeus/trofeu-1.webp', 'icons/trofeus/trofeu-2.webp', 'icons/trofeus/trofeu-3.webp', 'icons/trofeus/trofeu-4.webp',
  'css/abas.css', 'js/motor/aviso-simulado.js', 'js/ui/aviso-simulado.js', 'css/selos.css', 'js/motor/selos.js', 'js/ui/selos.js',
  'icons/selos/centro-numeros-1-bronze.svg', 'icons/selos/centro-numeros-2-prata.svg', 'icons/selos/centro-numeros-3-ouro.svg', 'icons/selos/centro-numeros-4-cristal.svg', 'icons/selos/centro-numeros-5-lendario.svg', 'icons/selos/centro-algebra-1-bronze.svg', 'icons/selos/centro-algebra-2-prata.svg', 'icons/selos/centro-algebra-3-ouro.svg', 'icons/selos/centro-algebra-4-cristal.svg', 'icons/selos/centro-algebra-5-lendario.svg',
  'icons/selos/centro-geometria-1-bronze.svg', 'icons/selos/centro-geometria-2-prata.svg', 'icons/selos/centro-geometria-3-ouro.svg', 'icons/selos/centro-geometria-4-cristal.svg', 'icons/selos/centro-geometria-5-lendario.svg', 'icons/selos/centro-medidas-1-bronze.svg', 'icons/selos/centro-medidas-2-prata.svg', 'icons/selos/centro-medidas-3-ouro.svg', 'icons/selos/centro-medidas-4-cristal.svg', 'icons/selos/centro-medidas-5-lendario.svg',
  'icons/selos/centro-dados-1-bronze.svg', 'icons/selos/centro-dados-2-prata.svg', 'icons/selos/centro-dados-3-ouro.svg', 'icons/selos/centro-dados-4-cristal.svg', 'icons/selos/centro-dados-5-lendario.svg',
  'icons/selos/moldura-numeros-1-bronze.svg', 'icons/selos/moldura-numeros-2-prata.svg', 'icons/selos/moldura-numeros-3-ouro.svg', 'icons/selos/moldura-numeros-4-cristal.svg', 'icons/selos/moldura-numeros-5-lendario.svg', 'icons/selos/moldura-algebra-1-bronze.svg', 'icons/selos/moldura-algebra-2-prata.svg', 'icons/selos/moldura-algebra-3-ouro.svg', 'icons/selos/moldura-algebra-4-cristal.svg', 'icons/selos/moldura-algebra-5-lendario.svg',
  'icons/selos/moldura-geometria-1-bronze.svg', 'icons/selos/moldura-geometria-2-prata.svg', 'icons/selos/moldura-geometria-3-ouro.svg', 'icons/selos/moldura-geometria-4-cristal.svg', 'icons/selos/moldura-geometria-5-lendario.svg', 'icons/selos/moldura-medidas-1-bronze.svg', 'icons/selos/moldura-medidas-2-prata.svg', 'icons/selos/moldura-medidas-3-ouro.svg', 'icons/selos/moldura-medidas-4-cristal.svg', 'icons/selos/moldura-medidas-5-lendario.svg',
  'icons/selos/moldura-dados-1-bronze.svg', 'icons/selos/moldura-dados-2-prata.svg', 'icons/selos/moldura-dados-3-ouro.svg', 'icons/selos/moldura-dados-4-cristal.svg', 'icons/selos/moldura-dados-5-lendario.svg',
  'css/ceu-dia.css', 'js/motor/ceu-hora.js', 'js/ui/ceu-dia.js',
  'js/motor/modo-leve.js', 'js/ui/modo-leve.js',
  'js/ui/praticar.js', 'js/ui/estudar.js', 'js/ui/blocos-aba.js', 'js/ui/praticar-relampago.js', 'js/ui/praticar-simulado.js', 'js/ui/estudar-licoes.js',
  'css/contraste-escuro.css',
  'js/ui/aparelho.js',
  'js/ui/zerar.js', 'js/ui/codigo-professor.js', 'js/motor/trilha-adaptada.js',
  'js/ui/voz.js',
  'js/ui/voz-ajustes.js',
  'js/ui/sobre.js',
  'js/app.js',
  'js/router.js',
  'js/util/datas.js',
  'js/util/ids.js',
  'js/db/schema.js',
  'js/db/seed.js',
  'js/db/seed-2027.js',
  'js/db/loja-repo.js',
  'js/db/jogos-repo.js',
  'js/db/missoes-repo.js', 'js/db/desafio-repo.js', 'js/db/bau-repo.js', 'js/ui/bau.js', 'js/ui/missoes.js', 'css/missoes.css',
  'js/motor/sessao-desafio.js', 'js/motor/par.js', 'js/ui/perfil-par.js', 'js/ui/desafio.js', 'js/ui/resultado-desafio.js', 'css/desafio.css', 'icons/mascotes/astronauta-par.svg',
  'js/db/zerar.js',
  'js/db/progress-repo.js',
  'js/db/preferencias.js',
  'js/db/hab-repo.js',
  'js/db/tudo-liberado.js',
  'js/motor/sessao.js',
  'js/motor/sessao-fim.js',
  'js/motor/missao.js',
  'js/motor/missoes-dia.js', 'js/motor/bau.js', 'js/motor/desafio.js',
  'js/motor/simulado.js',
  'js/motor/codigo-simulado.js',
  'js/motor/sessao-simulado.js',
  'js/motor/dominio.js',
  'js/motor/banco.js',
  'js/motor/revisao.js',
  'js/motor/liberacao.js',
  'js/motor/licao.js',
  'js/motor/fala.js',
  'js/motor/ficha.js',
  'js/motor/ceu.js',
  'js/motor/loja.js',
  'js/motor/jogo-rodada.js',
  'js/motor/jogo-decida.js',
  'js/motor/jogo-memoria.js',
  'js/motor/jogo-classifique.js', 'js/motor/jogo-pistas.js', 'js/motor/jogo-reta.js',
  'js/motor/avaliar.js',
  'js/motor/migracao-2027.js',
  'js/motor/gamification.js',
  'js/motor/streak.js', 'js/motor/ferias.js', 'js/motor/sessao-ferias.js',
  'js/motor/treinou.js', 'js/motor/album.js', 'js/motor/acabamentos.js', 'js/db/acabamentos-repo.js', 'js/ui/acabamento-escolha.js', 'js/motor/chefao.js', 'js/motor/tarefas-link.js', 'js/motor/cartas.js', 'js/motor/embaralhar.js',
  'js/motor/cadastro.js',
  'js/motor/resumos.js',
  'js/motor/resposta-numerica.js',
  'js/ui/comum.js',
  'js/ui/onboarding.js',
  'js/ui/home.js',
  'js/ui/home-simulado.js',
  'js/ui/resultado-simulado.js',
  'js/ui/icones.js',
  'js/ui/icones-ceu.js',
  'js/ui/visual.js', 'js/ui/icones-visuais.js', 'js/ui/visuais-ilustra.js', 'js/ui/escolher-visual.js', 'js/ui/aviso-visuais.js',
  'js/ui/mapa.js',
  'js/ui/habilidade.js',
  'js/ui/caderno.js',
  'js/motor/caderno.js',
  'js/ui/ficha.js',
  'js/ui/questao-ui.js',
  'js/ui/restaurar.js',
  'js/ui/licao.js',
  'js/ui/licao-telas.js',
  'js/ui/ficha-imagem.js',
  'js/ui/ceu-mapa.js', 'js/ui/mapa-fileira.js', 'js/ui/mapa-visuais.js', 'js/ui/questao-visuais.js', 'js/ui/resultado-visuais.js',
  'js/ui/avatares.js',
  'js/ui/loja.js',
  'js/ui/brasoes.js',
  'js/motor/brasao.js', 'js/db/brasao.js', 'js/ui/brasao-desenho.js', 'js/ui/brasao-pecas.js', 'js/ui/brasao-simbolos.js', 'js/ui/brasao-camadas.js', 'js/ui/perfil-brasao.js',
  'js/ui/estados.js',
  'js/ui/aviso-versao.js',
  'js/ui/notificacao-versao.js',
  'js/ui/tour.js',
  'js/ui/pratica.js',
  'js/ui/rever-anterior.js',
  'js/ui/ficha-corpo.js',
  'js/ui/reveja.js',
  'js/motor/reveja.js',
  'js/ui/termo.js',
  'js/ui/glossario.js',
  'js/motor/glossario.js',
  'js/ui/colinhas.js',
  'js/motor/colinhas.js',
  'js/ui/curiosidade.js',
  'js/motor/fonte.js',
  'js/motor/tabelas.js',
  'js/ui/tabelas.js',
  'js/motor/folha-impressa.js',
  'js/ui/ficha-imprimir.js',
  'js/motor/compartilhar.js',
  'js/ui/compartilhar.js',
  'js/ui/festa.js',
  'js/motor/prova.js',
  'js/motor/resumo-vespera.js',
  'js/ui/vespera.js',
  'js/motor/relampago.js',
  'js/motor/meta.js',
  'js/motor/resumo-meta.js',
  'js/motor/sessao-relampago.js', 'js/motor/busca-estudo.js',
  'js/ui/relogio.js',
  'js/ui/meta-treino.js',
  'js/ui/resultado-relampago.js',
  'js/motor/curiosidade.js',
  'js/ui/leia-mais.js',
  'js/util/extras.js',
  'js/ui/nova-tentativa.js',
  'js/ui/som.js',
  'js/ui/antes-missao.js',
  'js/ui/resultado-ceu.js', 'js/ui/album.js', 'js/ui/album-svg.js',
  'js/ui/colecao/desenhar.js', 'js/ui/colecao/tracos.js', 'js/ui/colecao/acabamentos-figurinha.js', 'js/ui/colecao/acabamentos-carta.js', 'js/ui/colecao/figurinhas-na.js', 'js/ui/colecao/figurinhas-gme.js', 'js/ui/colecao/cartas-1.js', 'js/ui/colecao/cartas-2.js', 'js/ui/labs.js', 'js/ui/miniaturas.js', 'js/ui/miniaturas-base.js', 'js/ui/miniaturas-jogos.js', 'js/ui/miniaturas-labs.js', 'js/ui/jogos.js', 'js/ui/jogo-rodada.js', 'js/ui/jogo-decida.js', 'js/ui/jogo-memoria.js', 'js/ui/jogo-classifique.js', 'js/ui/jogo-pistas.js', 'js/ui/jogo-reta.js', 'js/ui/labs-jogos.js', 'js/ui/labs-svg.js', 'js/ui/cartas.js', 'js/ui/cartas-svg.js', 'js/ui/flashcards.js', 'js/ui/extras.js', 'js/ui/questao-tipos.js', 'js/ui/imagem-ampliar.js', 'js/motor/imagem.js', 'js/ui/chefao-svg.js',
  'js/ui/resultado.js',
  'js/ui/perfil.js',
  'js/ui/ajustes.js',
  'js/ui/configuracoes.js',
  'js/ui/teclado-fisico.js',
  'js/export/snapshot.js',
  'js/export/montador-2.js',
  'js/export/restaurar-2.js',
  'js/figuras/figuras.js',
  'js/figuras/moldes-algebra.js',
  'js/figuras/moldes-explicacao.js',
  'js/figuras/moldes-geometria.js',
  'js/figuras/moldes-graficos.js',
  'js/figuras/moldes-numeros.js',
  'js/figuras/moldes-planificacao.js',
  'js/figuras/moldes-plano.js',
  'js/figuras/moldes-retas.js',
  'js/figuras/moldes-semelhanca.js',
  'js/figuras/moldes-solidos.js',
  'js/figuras/moldes-sorteio.js', 'js/figuras/moldes-raizes.js',
  'js/figuras/moldes-tabela.js',
  'js/figuras/pecas.js',
  'js/figuras/regras.js',
  'js/data/blocos.json', 'js/data/licoes-lote1.json', 'js/data/questoes-lote1.json', 'js/data/licoes-lote2.json',
  'js/data/questoes-lote2.json', 'js/data/licoes-lote3.json', 'js/data/questoes-lote3.json', 'js/data/calendario.json',
  'js/data/glossario.json', 'js/data/curiosidades.json', 'js/data/cartas.json', 'js/data/jogos-decida.json',
  'js/data/jogos-mitos.json', 'js/data/jogos-memoria.json', 'js/data/jogos-classifique.json', 'js/data/jogos-pistas.json', 'js/data/jogos-reta.json',
  'js/data/2027/indice.json', 'js/data/2027/bimestre-1.json', 'js/data/2027/bimestre-2.json', 'js/data/2027/bimestre-3.json',
  'js/data/2027/bimestre-4.json'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ARQUIVOS.map((a) => new Request(a, { cache: 'reload' }))))
      .then(() => self.skipWaiting())
  );
});

// A página pergunta a versão (js/ui/aviso-versao.js) para avisar o aluno.
self.addEventListener('message', (event) => {
  if (event.data === 'versao' && event.ports[0]) event.ports[0].postMessage(VERSAO);
});

// Notificação de versão nova (js/ui/notificacao-versao.js): só se o aluno ligou em Configurações.
const CACHE_AVISOS = PREFIXO + 'mat9-avisos';

async function querNotificacao() {
  try {
    const r = await (await caches.open(CACHE_AVISOS)).match('notificar');
    return Boolean(r) && (await r.text()) === 'sim';
  } catch (e) { return false; }
}

async function avisarVersaoNova() {
  if (!(await querNotificacao())) return;
  const abertas = await self.clients.matchAll({ type: 'window' });
  if (abertas.some((c) => c.focused && c.visibilityState === 'visible')) return; // app na frente: a faixa já avisa
  await self.registration.showNotification('Matemática 9º Ano', {
    body: `Versão nova (${VERSAO.replace(/^.*-v/, '')}) pronta. Toque para abrir o app.`,
    icon: 'icons/icone-192.png', tag: 'versao-nova'
  }).catch(() => { /* sem permissão: não avisa */ });
}

self.addEventListener('activate', (event) => {
  event.waitUntil(caches.keys().then(async (chaves) => {
    const minhas = chaves.filter((c) => c.startsWith(PREFIXO + 'mat9-v') && c !== CACHE); // versões antigas deste app
    const eraAtualizacao = minhas.length > 0;
    await Promise.all(minhas.map((c) => caches.delete(c)));
    await self.clients.claim();
    // Sem await: a notificação só sai com a versão nova já ativa; esperar aqui travaria a troca de versão.
    if (eraAtualizacao) avisarVersaoNova();
  }));
});

self.addEventListener('notificationclick', (event) => {
  event.notification.close();
  event.waitUntil(self.clients.matchAll({ type: 'window' })
    .then((abertas) => (abertas[0] ? abertas[0].focus() : self.clients.openWindow('./'))));
});

// Android com Chrome e app instalado: o Chrome acorda o app cerca de uma vez por dia para procurar versão nova.
self.addEventListener('periodicsync', (event) => {
  if (event.tag === 'procurar-versao') event.waitUntil(self.registration.update().catch(() => {}));
});

function comLimite(promessa, ms) {
  return new Promise((resolve, reject) => {
    const t = setTimeout(() => reject(new Error('tempo esgotado')), ms);
    promessa.then((r) => { clearTimeout(t); resolve(r); }, (e) => { clearTimeout(t); reject(e); });
  });
}

async function redePrimeiro(request) {
  const cache = await caches.open(CACHE);
  try {
    const resposta = await comLimite(fetch(request), 3000);
    if (resposta && resposta.ok) cache.put(request, resposta.clone());
    return resposta;
  } catch (e) {
    const salvo = await cache.match(request, { ignoreSearch: true });
    if (salvo) return salvo;
    if (request.mode === 'navigate') return cache.match('index.html');
    throw e;
  }
}

async function cachePrimeiro(request) {
  const salvo = await (await caches.open(CACHE)).match(request, { ignoreSearch: true });
  if (salvo) return salvo;
  const resposta = await fetch(request);
  if (resposta && resposta.ok && new URL(request.url).origin === self.location.origin) {
    const cache = await caches.open(CACHE);
    cache.put(request, resposta.clone());
  }
  return resposta;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  if (url.pathname.includes('/imagens/2027/')) { event.respondWith(imagemPrimeiro(request)); return; }
  const ehConteudo = url.pathname.includes('/js/data/') || request.mode === 'navigate';
  event.respondWith(ehConteudo ? redePrimeiro(request) : cachePrimeiro(request));
});
