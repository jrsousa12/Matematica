// Service worker do painel: deixa o painel instalavel e funcionando sem internet.
// Bibliotecas (vendor/) e icones: cache primeiro. Pagina e codigo: rede primeiro (limite de 3 s), depois cache,
// assim uma atualizacao publicada chega ao professor sem precisar mexer em nada.
// Os dados dos alunos ficam no IndexedDB do navegador e nao passam por aqui.

const VERSAO = 'painel-v2.5.0';
// Painel tester (/teste/): caches com prefixo próprio; cada programa apaga só os seus (app, painel, principal e tester).
const PREFIXO = self.location.pathname.includes('/teste/') ? 'teste-' : '';
const CACHE = PREFIXO + VERSAO;

const ARQUIVOS = [
  'js/util/ambiente.js',
  'css/abertas.css', 'js/ui/tab-abertas.js', 'js/analytics/abertas.js', 'js/db/abertas-repo.js', 'js/nuvem/correcoes.js',
  'js/compartilhado/motor/abertas.js', 'js/data/2027/abertas.json', 'js/data/2027/olimpiadas.json', 'js/compartilhado/motor/avisos.js', 'js/analytics/avisos.js', 'js/ui/avisos-erro.js',
  'css/turma.css', 'js/nuvem/config.js', 'js/nuvem/rede.js', 'js/nuvem/entrada.js', 'js/nuvem/receber.js', 'js/nuvem/codigos.js',
  'js/planejar/chamada.js', 'js/import/reconferir.js', 'js/import/montar-da-nuvem.js', 'js/db/turma-repo.js',
  'js/ui/tab-turma.js', 'js/ui/turma-janela.js', 'js/ui/faixa-nuvem.js',
  'js/db/apagar-repo.js', 'js/nuvem/apagar.js', 'js/ui/janela.js', 'js/ui/janela-apagar.js', 'js/ui/lembrete-copia.js', 'js/ui/cartoes-dados.js',
  './',
  'css/componentes.css',
  'css/casca.css', 'css/hoje.css', 'fontes/lexend.woff2', 'fontes/OFL-lexend.txt', 'js/ui/tab-hoje.js', 'js/analytics/hoje.js', 'js/analytics/busca.js', 'js/ui/busca.js',
  'js/ui/resumo-semana.js', 'js/ui/nota-aluno.js', 'js/nuvem/calendario.js', 'js/compartilhado/motor/olimpiadas-envio.js', 'js/ui/olimpiadas-aluno.js', 'js/ui/publicar-liberacao.js', 'js/ui/aparencia.js', 'js/util/endereco.js',
  'css/layout.css',
  'css/planejar.css',
  'css/questoes.css',
  'css/tokens.css',
  'documentos/avaliacao-diagnostica-gabarito.pdf',
  'documentos/avaliacao-diagnostica-versao-a-pre.pdf',
  'documentos/avaliacao-diagnostica-versao-b-pos.pdf',
  'documentos/termo-lgpd.pdf',
  'icons/icone-192.png',
  'icons/icone-512.png',
  'icons/icone-maskable-512.png',
  'icons/icone-maskable.svg',
  'icons/icone.svg',
  'index.html',
  'js/analytics/detalhe-aluno.js',
  'js/analytics/visuais.js',
  'js/analytics/medalhas.js',
  'js/analytics/pistas.js', 'js/analytics/participacao.js',
  'js/analytics/distratores.js',
  'js/analytics/habilidades.js',
  'js/analytics/metrics.js',
  'js/analytics/risk-detector.js',
  'js/app.js',
  'js/compartilhado/analise-distratores.js',
  'js/compartilhado/motor/avaliar.js',
  'js/compartilhado/motor/resposta-numerica.js',
  'js/compartilhado/motor/imagem.js',
  'js/compartilhado/motor/codigo-simulado.js',
  'js/compartilhado/motor/liberacao.js',
  'js/compartilhado/motor/missao.js',
  'js/compartilhado/motor/revisao.js', 'js/compartilhado/motor/dominio.js',
  'js/compartilhado/motor/simulado.js',
  'js/compartilhado/util/datas.js',
  'js/conteudo/carregar.js',
  'js/data/2027/bimestre-1.json',
  'js/data/2027/bimestre-2.json',
  'js/data/2027/bimestre-3.json',
  'js/data/2027/bimestre-4.json',
  'js/data/2027/indice.json',
  'js/db/backup.js',
  'js/db/schema.js',
  'js/db/teacher-repo.js',
  'js/import/avisos.js',
  'js/import/batch-processor.js',
  'js/import/conversor-1-para-2.js',
  'js/import/regras-1.js',
  'js/import/regras-2.js',
  'js/import/regras-comuns.js',
  'js/import/undo-manager.js',
  'js/import/validator.js',
  'js/planejar/calendario.js',
  'js/planejar/simulados.js',
  'js/planejar/revisoes.js',
  'js/compartilhado/motor/codigo-revisao.js',
  'js/ui/projetar-revisao.js',
  'js/compartilhado/figuras/figuras.js',
  'js/compartilhado/figuras/moldes-algebra.js',
  'js/compartilhado/figuras/moldes-explicacao.js',
  'js/compartilhado/figuras/moldes-geometria.js',
  'js/compartilhado/figuras/moldes-graficos.js',
  'js/compartilhado/figuras/moldes-numeros.js',
  'js/compartilhado/figuras/moldes-planificacao.js',
  'js/compartilhado/figuras/moldes-plano.js',
  'js/compartilhado/figuras/moldes-raizes.js',
  'js/compartilhado/figuras/moldes-retas.js',
  'js/compartilhado/figuras/moldes-semelhanca.js',
  'js/compartilhado/figuras/moldes-solidos.js',
  'js/compartilhado/figuras/moldes-sorteio.js',
  'js/compartilhado/figuras/moldes-tabela.js',
  'js/compartilhado/figuras/pecas.js',
  'js/compartilhado/figuras/regras.js',

  'js/reports/csv-exporter.js',
  'js/reports/dados-relatorio.js',
  'js/reports/pdf-exporter.js',
  'js/router.js',
  'js/ui/aviso-versao.js',
  'js/ui/comum.js',
  'js/ui/modal-aluno.js',
  'js/ui/tab-config.js',
  'js/ui/tab-documentos.js',
  'js/ui/tab-exportar.js',
  'js/ui/tab-habilidades.js',
  'js/ui/tab-importar.js',
  'js/ui/tab-liberacao.js', 'js/ui/pausas.js',
  'js/ui/tab-painel.js', 'js/ui/participacao.js',
  'js/ui/quadro-medalhas.js',
  'js/ui/tab-questoes.js', 'js/ui/imagem-questao.js', 'js/ui/grafico-semanas.js', 'js/util/pin.js', 'js/util/tarefas-link.js',
  'js/ui/tab-codigos.js', 'js/ui/codigos-comum.js', 'js/ui/codigos-simulado.js', 'js/ui/codigos-revisao.js',
  'css/partes.css', 'js/util/rotas.js', 'js/ui/partes.js', 'js/ui/dobra.js', 'js/ui/tab-arquivos.js', 'js/ui/numeros-turma.js',
  'js/ui/codigos-desafio.js', 'js/ui/trilha-adaptada.js', 'js/compartilhado/motor/trilha-adaptada.js',
  'js/ui/senha-esquecida.js', 'js/compartilhado/motor/senha-esquecida.js',
  'js/planejar/desafios.js',
  'css/contas.css', 'js/ui/tab-contas.js', 'js/ui/contas-aluno.js', 'js/analytics/contas.js', 'js/analytics/contas-erros.js',
  'js/compartilhado/motor/contas.js', 'js/compartilhado/motor/contas-numeros.js', 'js/compartilhado/motor/contas-colunas.js',
  'js/compartilhado/motor/contas-inteiros.js', 'js/compartilhado/motor/contas-decimais.js', 'js/compartilhado/motor/contas-fracoes.js',
  'js/compartilhado/motor/contas-sinais.js', 'js/compartilhado/motor/contas-treino.js', 'js/compartilhado/motor/contas-juntar.js',
  'js/compartilhado/motor/embaralhar.js', 'js/compartilhado/motor/lab-numeros.js',
  'js/compartilhado/motor/desafio.js', 'js/compartilhado/motor/conquistas-lista.js',
  'js/util/datas.js',
  'manifest.webmanifest',
  'vendor/dexie.min.js',
  'vendor/jspdf.plugin.autotable.min.js',
  'vendor/jspdf.umd.min.js'
];

self.addEventListener('install', (event) => {
  event.waitUntil(
    caches.open(CACHE)
      .then((cache) => cache.addAll(ARQUIVOS.map((a) => new Request(a, { cache: 'no-cache' }))))
      .then(() => self.skipWaiting())
  );
});

// A página pergunta a versão (js/ui/aviso-versao.js) para avisar o professor.
self.addEventListener('message', (event) => {
  if (event.data === 'versao' && event.ports[0]) event.ports[0].postMessage(VERSAO);
});

self.addEventListener('activate', (event) => {
  event.waitUntil(
    caches.keys()
      .then((chaves) => Promise.all(chaves.filter((c) => c.startsWith(PREFIXO + 'painel-v') && c !== CACHE).map((c) => caches.delete(c))))
      .then(() => self.clients.claim())
  );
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
  if (resposta && resposta.ok) (await caches.open(CACHE)).put(request, resposta.clone());
  return resposta;
}

self.addEventListener('fetch', (event) => {
  const { request } = event;
  if (request.method !== 'GET') return;
  const url = new URL(request.url);
  if (url.origin !== self.location.origin) return;
  const estatico = url.pathname.includes('/vendor/') || url.pathname.includes('/icons/') || url.pathname.includes('/fontes/');
  event.respondWith(estatico ? cachePrimeiro(request) : redePrimeiro(request));
});
