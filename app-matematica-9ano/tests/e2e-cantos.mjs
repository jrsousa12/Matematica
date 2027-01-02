// Ponta a ponta dos caminhos raros das telas (regra dos 100%): falha ao baixar, compartilhar ou copiar, banco que
// recusa gravar ou ler, resultado do chefão, desafio aberto, instalar o app e missão sem questões.
// As falhas são ligadas por window.__falha (blob, share, clip, banco e leitura de uma tabela), montado antes de o app abrir.
// Uso: servidor na porta 8080 e  node tests/e2e-cantos.mjs   (parte 2: e2e-cantos-2.mjs)
import { readFileSync } from 'node:fs';
import { chromium, conferidor, novaPessoa, acionarStory } from './auxiliar-e2e.mjs';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const P = await novaPessoa(browser, '2027-03-01');
const { page } = P;
const cal = JSON.parse(readFileSync(new URL('../js/data/calendario.json', import.meta.url), 'utf8'));
cal.provas = [{ id: 'b1', nome: 'a prova do 1º bimestre', bimestre: 1, data: '2027-03-04' }]; // véspera em 03/03
await P.ctx.route('**/js/data/calendario.json', (r) => r.fulfill({ contentType: 'application/json', body: JSON.stringify(cal) }));
await P.ctx.addInitScript(() => {
  window.__falha = {};
  const criar = URL.createObjectURL;
  URL.createObjectURL = (b) => { if (window.__falha.blob) throw new Error('sem blob'); return criar.call(URL, b); };
  Object.defineProperty(Navigator.prototype, 'canShare', { configurable: true, value: () => true });
  Object.defineProperty(Navigator.prototype, 'share', { configurable: true, value: async () => {
    if (window.__falha.share === 'abortar') throw new DOMException('cancelou', 'AbortError');
    if (window.__falha.share) throw new Error('falhou');
  } });
  const copiar = navigator.clipboard.writeText.bind(navigator.clipboard);
  navigator.clipboard.writeText = async (t) => { if (window.__falha.clip) throw new Error('sem'); return copiar(t); };
  for (const m of ['put', 'add', 'clear', 'get', 'getAll', 'openCursor']) {
    const orig = IDBObjectStore.prototype[m];
    const leitura = m.startsWith('get') || m === 'openCursor';
    IDBObjectStore.prototype[m] = function (...a) {
      if (leitura ? window.__falha.leitura === this.name : window.__falha.banco) throw new DOMException('cheio', 'QuotaExceededError');
      return orig.apply(this, a);
    };
  }
});
const falha = (f) => page.evaluate((x) => Object.assign(window.__falha, x), f);
const aviso = async (texto) => { try { await page.waitForSelector(`.aviso-toast:has-text("${texto}")`, { timeout: 3000 }); return true; } catch { return false; } };
const oculta = (sel) => page.$eval(sel, (e) => e.classList.contains('oculto'));

// cadastro sem nome: o foco volta para o campo com erro
await P.abrir();
await page.click('#continuar');
await page.click('button[type=submit]');
ok(await page.waitForFunction(() => ['nome', 'aceite'].includes(document.activeElement?.name), null, { timeout: 3000 }).then(() => true, () => false),
  'cadastro incompleto: foco no campo com erro');
await P.cadastrar('Aluno Cantos');

// desafio aberto: a tela inicial oferece "Continuar desafio"
await P.abrir('#/home');
await acionarStory(page, 'desafio');
await page.waitForSelector('[data-formato]');
await P.abrir('#/home');
await page.click('[data-story="desafio"]');
ok((await page.textContent('.sv__corpo')).includes('Você tem um desafio aberto.'), 'desafio aberto aparece na tela inicial');
await page.click('.sv__cta:visible');
await page.waitForSelector('[data-formato]');
ok(true, '"Continuar desafio" volta para a questão');
await P.responderSessao((i) => i > 0); // uma errada: vai para o caderno de erros
await page.waitForSelector('#compartilhar');
await falha({ share: 'erro' });
await page.click('#compartilhar');
ok(await aviso('Não foi possível compartilhar agora.'), 'resultado: compartilhar que falha avisa');

// resultado do chefão: vitória com troféu, vitória repetida e derrota
const ultimo = (await P.ler('config', 'ultimo_resultado')).value;
const chefao = async (c, texto, msg) => {
  await P.gravar('config', [{ key: 'ultimo_resultado', value: { ...ultimo, tipo: 'chefao', chefao: { bimestre: 1, acertos: 12, total: 15, meta: 12, ...c } } }]);
  await P.abrir('#/resultado');
  await page.waitForSelector('[data-bimestre]');
  ok((await page.textContent('[data-bimestre]')).includes(texto), msg);
};
await chefao({ venceu: true, novoTrofeu: true }, 'Você conquistou o troféu', 'chefão vencido pela 1ª vez: troféu');
await chefao({ venceu: true, novoTrofeu: false }, 'Vitória confirmada', 'chefão vencido de novo: vitória confirmada');
await chefao({ venceu: false, acertos: 9 }, 'Você deu 9 golpes de 15', 'chefão perdido: "Quase lá!" com os golpes');

// véspera com erros no caderno e ficha que não salva a imagem
await P.dia('2027-03-03');
await P.abrir('#/vespera');
await page.waitForSelector('[data-vespera=erros]');
ok((await page.textContent('[data-vespera=erros]')).includes('Treinar meus erros (1)'), 'véspera: oferece treinar o erro do caderno');
await page.click('a[href^="#/ficha/"]');
await page.waitForSelector('#salvar-imagem');
await falha({ blob: true });
await page.click('#salvar-imagem');
ok(await aviso('Não deu para salvar a imagem'), 'ficha: falha ao salvar a imagem avisa');

// perfil: link do relatório e exportação com falhas
await P.abrir('#/perfil');
await page.waitForSelector('#copiar-link-rel');
ok((await page.textContent('body')).includes('ainda não exportou'), 'perfil: nunca exportou');
await page.click('#copiar-link-rel');
ok(await aviso('Link copiado'), 'perfil: link do relatório copiado');
await falha({ clip: true });
await page.click('#copiar-link-rel');
ok(await aviso('http'), 'perfil: sem área de transferência, o link aparece no aviso');
await page.click('#exportar');
await page.waitForSelector('[data-acao=compartilhar]');
await falha({ share: 'abortar' });
await page.click('[data-acao=compartilhar]');
await page.waitForTimeout(200);
ok(await oculta('#area-json'), 'exportar: desistir de enviar não mostra o texto');
await falha({ share: 'erro' });
await page.click('[data-acao=compartilhar]');
await page.waitForTimeout(200);
ok(!(await oculta('#area-json')), 'exportar: envio que falha mostra o texto para copiar');
await page.click('.modal [data-acao=fechar]');
await page.click('#exportar');
await page.waitForSelector('[data-acao=baixar]');
await falha({ blob: true });
await page.click('[data-acao=baixar]');
ok(!(await oculta('#area-json')) && await aviso('Não foi possível baixar'), 'exportar: download que falha mostra o texto');
await falha({ blob: false, share: null });
await page.click('[data-acao=compartilhar]');
ok(await aviso('Arquivo enviado.'), 'exportar: arquivo enviado');
await page.click('.modal [data-acao=fechar]');
await page.getByText('Última exportação:').first().waitFor({ timeout: 10000 }).catch(() => {}); // o Perfil se redesenha depois de gravar
ok((await page.textContent('body')).includes('Última exportação:'), 'perfil: mostra a última exportação');
await P.abrir('#/perfil/exportar');
await page.waitForSelector('#area-json', { state: 'attached' });
ok(await page.evaluate(() => location.hash) === '#/perfil', 'endereço #/perfil/exportar abre a exportação');

// Loja: usar o céu de sempre e compra que o banco recusa
const prog = await P.ler('progresso', 'aluno');
await P.gravar('progresso', [{ ...prog, moedas: 400, xp_total: 600 }]);
await P.abrir('#/loja');
await page.click('[data-comprar="nebulosa"]'); await page.click('[data-sim]'); await page.waitForTimeout(300);
await page.click('[data-usar=""]'); await page.waitForTimeout(300);
ok(!(await page.evaluate(() => document.documentElement.dataset.temaCeu)), 'loja: "Voltar ao céu de sempre" tira o tema');
await falha({ banco: true });
await page.click('[data-comprar="dica"]'); await page.click('[data-sim]');
ok(await page.waitForSelector('.aviso-toast').then(() => true), 'loja: compra recusada pelo banco avisa');
await falha({ banco: false });
ok(!((await P.ler('config', 'loja')).value.dicas), 'loja: a compra recusada não guarda a dica');

// instalar o app: pedido do navegador, botão e app instalado
await P.abrir('#/configuracoes');
await page.waitForSelector('[data-instalar]');
await page.evaluate(() => {
  const ev = new Event('beforeinstallprompt', { cancelable: true });
  ev.prompt = () => { window.__pediu = true; };
  ev.userChoice = Promise.resolve({ outcome: 'accepted' });
  dispatchEvent(ev);
});
ok(await page.locator('[data-instalar-botao]').isVisible(), 'instalar: o pedido do navegador mostra o botão');
await page.click('[data-instalar-botao]'); await page.waitForTimeout(200);
ok(await page.evaluate(() => window.__pediu) && await page.locator('[data-instalar]').count() === 0, 'instalar: aceito, o cartão sai');
await P.abrir('#/configuracoes');
await page.waitForSelector('[data-instalar]');
await page.evaluate(() => dispatchEvent(new Event('appinstalled')));
ok(await page.locator('[data-instalar]').count() === 0, 'app instalado por fora: o cartão sai');

// zerar que o banco recusa
await page.click('[data-acao="zerar"]');
await page.fill('#palavra-zerar', 'ZERAR');
await falha({ banco: true });
await page.click('[data-acao="confirmar"]'); await page.waitForTimeout(300);
ok((await page.textContent('#erro-zerar')).includes('Não foi possível zerar'), 'zerar recusado pelo banco avisa');
await falha({ banco: false });
await page.click('.modal [data-acao="fechar"]');

// questões apagadas: missão e mini-simulado avisam, e a tela inicial diz "Questões em breve"
await P.gravar('sessoes', [{ id: 'missao-feita', tipo: 'missao', data: '2027-03-03T09:00:00', itens: [] }]); // missão de hoje feita: libera o mini
await P.abrir('#/home');
await page.waitForSelector('[data-acao=missao]');
const Q = await P.ctx.newPage(); // segunda aba já aberta em Praticar > Simulado, antes de apagar as questões
await Q.goto(page.url().split('#')[0] + '#/praticar/simulado');
await Q.waitForSelector('[data-simulado="mini"]');
await page.evaluate(() => new Promise((res) => { const q = indexedDB.open('app_matematica_9ano');
  q.onsuccess = () => { const t = q.result.transaction('questoes_hab', 'readwrite'); t.objectStore('questoes_hab').clear(); t.oncomplete = res; }; }));
await page.click('[data-acao=missao]');
ok(await aviso('Não há questões disponíveis agora.'), 'missão sem questões avisa');
ok(await page.locator('[data-story="mini"]').count() === 1, 'o story do mini-simulado da semana aparece');
await Q.click('[data-simulado="mini"]');
await Q.waitForSelector('.aviso-toast:has-text("Não há questões disponíveis agora.")');
ok(!(await Q.locator('[data-simulado="mini"]').isDisabled()), 'Praticar, simulado: o mini sem questões avisa e o botão volta a funcionar');
await Q.close();
await page.waitForSelector('.aviso-toast', { state: 'detached' }); // o aviso da missão sai antes
await acionarStory(page, 'mini');
ok(await aviso('Não há questões disponíveis agora.'), 'mini-simulado sem questões avisa');
await P.abrir('#/home');
await page.waitForSelector('.trilha-momento');
ok((await page.textContent('.trilha-momento')).includes('Questões em breve'), 'sem questões: "Questões em breve"');
await P.abrir('#/praticar/simulado');
await page.waitForSelector('#t-simulado');
ok((await page.textContent('#t-simulado')).includes('Nenhum simulado para fazer agora'), 'Praticar, simulado: sem nada a fazer, a tela diz isso');

// banco que não deixa ler o progresso: a tela não abre e aparece "Algo deu errado"
const errosAntes = P.erros.length;
await falha({ leitura: 'progresso' });
await page.evaluate(() => { location.hash = '#/perfil'; });
await page.waitForSelector('text=Algo deu errado');
ok(P.erros.length > errosAntes, 'tela que quebra ao abrir mostra "Algo deu errado" e registra o erro no console');

const esperados = /Failed to load resource|falhou|cheio|QuotaExceeded/;
const inesperados = P.erros.slice(0, errosAntes).filter((e) => !esperados.test(e));
ok(inesperados.length === 0, `sem erros inesperados no console ${inesperados.join(' | ')}`);
await browser.close();
console.log(estado.falhas ? `\n${estado.falhas} FALHA(S)` : '\nTudo certo.');
process.exit(estado.falhas ? 1 : 0);
