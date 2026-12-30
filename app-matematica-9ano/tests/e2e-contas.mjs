// Ponta a ponta das "Contas do dia" (A3): Praticar, ponto de partida, caminho, conta com correção, fim do dia, subida,
// missão do dia, continuar depois de fechar, celular pequeno e, no app de teste, tocar num degrau.
// Uso: servidor na porta 8080 e  node tests/e2e-contas.mjs [--fotos]   (o app de teste sobe sozinho na porta 8097)
import { mkdirSync } from 'node:fs';
import { chromium, conferidor, novaPessoa, servirTester } from './auxiliar-e2e.mjs';
import { contaDe, DEGRAUS, novaConta, tiposDoDegrau } from '../js/motor/contas.js';
import { sorteioDe } from '../js/motor/embaralhar.js';

const { ok, estado } = conferidor();
const browser = await chromium.launch();
const fotos = process.argv.includes('--fotos'), pasta = '../ferramentas/saida/fotos-contas/';
if (fotos) mkdirSync(pasta, { recursive: true });
const DIA = '2027-03-01';

const roteiro = (P) => {
  const { page } = P;
  const g = async () => (await P.ler('config', 'contas'))?.value;
  const conta = async () => { const { rodada } = await g(); return contaDe(rodada.ids[rodada.respostas.length]); };
  const foto = async (nome) => { if (fotos) { await page.waitForTimeout(400); await page.screenshot({ path: `${pasta}${nome}.png` }); } };
  const tela = (id) => page.waitForSelector(`#${id}`, { timeout: 8000 });
  const cabe = () => page.evaluate(() => document.documentElement.scrollWidth <= innerWidth);
  const treino = (t) => P.gravar('config', [{ key: 'contas', value: { treino: { degrau: 1, comecou: true, bons: [], voltam: [], ultimoDia: '', completo: false, tipos: {}, erros: {}, ...t }, rodada: null } }]);
  // Responde a conta da vez (null = certa) e espera a correção
  const responder = async (texto = null) => { await tela('t-fazer-contas'); const c = await conta(); await page.fill('#digitado', texto ?? c.certa); await page.click('#conferir'); await page.waitForSelector('#proxima'); return c; };
  const proxima = async () => { const n = (await g()).rodada; await page.click('#proxima'); if (!n.fim) await page.waitForFunction((k) => document.querySelector('.contas-conta-n')?.textContent.startsWith(`Conta ${k}`), n.respostas.length + 1); };
  const dez = async (erradas = 0) => { for (let i = 0; i < 10; i += 1) { await responder(i < erradas ? '99999' : null); await proxima(); } await tela('t-contas-fim'); };
  return { g, conta, foto, tela, cabe, treino, responder, proxima, dez };
};

async function principal() {
  const P = await novaPessoa(browser, DIA, { timezoneId: 'America/Sao_Paulo', deviceScaleFactor: fotos ? 2 : 1 }), { page } = P, R = roteiro(P);
  await P.abrir(); await P.cadastrar('Ana Clara');
  await P.abrir('#/praticar');
  ok(await page.locator('#bloco-contas svg').count() === 1, 'Praticar: bloco "Contas do dia" com desenho');
  await R.foto('praticar');
  await page.click('#bloco-contas'); await R.tela('t-contas-comeco');
  ok((await page.locator('#conteudo').innerText()).includes('Vamos achar o seu ponto de partida') && await page.locator('.contas-heroi svg').count() === 1, 'primeira vez: explica o ponto de partida, com o astronauta');
  await R.foto('comeco');

  // Ponto de partida: teclado da tela, texto que não é número, acerto, saída no meio e dois "Pular"
  await page.click('.card .botao'); await R.tela('t-fazer-contas');
  ok(await page.locator('.pontos').count() === 0 && await page.locator('#pular').count() === 1, 'ponto de partida: sem pontinhos e com "Pular"');
  await page.click('#conferir');
  await page.waitForSelector('.aviso-toast', { timeout: 3000 }).catch(() => {});
  ok(await page.locator('.aviso-toast').count() === 1 && (await R.g()).rodada.respostas.length === 0, 'conferir vazio só avisa');
  for (const d of (await R.conta()).certa) await page.click(`[data-tecla="${d}"]`);
  await page.click('#conferir'); await page.waitForSelector('.feedback--acerto');
  ok((await page.locator('.feedback').innerText()).includes('Correto!') && await page.locator('#pular').count() === 0 && !(await page.locator('.teclado').isVisible()), 'acertou pelo teclado da tela: "Correto!", sem teclado e sem "Pular"');
  await R.proxima();
  await page.click('#sair'); await R.tela('t-contas-comeco');
  ok((await page.locator('.card .botao').innerText()).trim() === 'Continuar', 'saiu no meio: o botão vira "Continuar"');
  await P.abrir('#/fazer-contas'); await R.tela('t-fazer-contas');
  ok((await page.locator('.contas-conta-n').innerText()) === 'Conta 2', 'fechou o app: volta na conta 2');
  await page.click('#pular'); await page.waitForFunction(() => document.querySelector('.contas-conta-n')?.textContent === 'Conta 3');
  await page.click('#pular'); await R.tela('t-contas');
  ok((await R.g()).treino.degrau === 2 && await page.locator('.degrau--agora').innerText().then((t) => t.includes('Tabuada')), 'pulou duas do degrau 2: começa na Tabuada');
  ok(await page.locator('.degrau').count() === 10 && await page.locator('.degrau--ok').count() === 1 && await page.locator('.degrau button').count() === 0, 'caminho com 10 degraus, 1 feito, sem botão nas estrelas');
  ok(await page.locator('.degrau--agora').evaluate((e) => { const r = e.getBoundingClientRect(); return r.top > 0 && r.bottom < innerHeight; }), 'a tela abre mostrando o degrau de hoje');
  await R.foto('caminho');

  // Missão do dia: a conta respondida no ponto de partida já conta
  await P.abrir('#/inicio'); await page.click('[data-missoes]');
  const linha = page.locator('[data-missao="contas"]');
  ok((await linha.innerText()).includes('1 de 10') && await page.locator('.missao-linha').nth(1).getAttribute('data-missao') === 'contas', 'missões: contas no meio, com 1 de 10');
  await R.foto('missoes');
  await linha.locator('.missao-ir').click(); await R.tela('t-contas');
  ok(page.url().endsWith('#/contas'), '"Ir" da missão leva às contas');

  // Erro reconhecido: conta em pé com a explicação
  await R.treino({ degrau: 1 }); await P.abrir('#/contas'); await page.click('#fazer-contas'); await R.tela('t-fazer-contas');
  ok(await page.locator('.pontos span').count() === 10 && await page.locator('.conta-grande .pe').count() === 1, '10 pontinhos e a conta em pé');
  await R.foto('conta');
  const errada = (await R.conta()).erros[0];
  await R.responder(errada.resposta);
  const texto = await page.locator('.feedback--erro').innerText();
  ok(texto.includes(errada.titulo) && await page.locator('.conta-exp .pe__res').count() > 0 && await page.locator('.conta-exp li').count() > 0, `erro reconhecido: "${errada.titulo}", com a conta resolvida`);
  ok(await page.locator('.pontos .errado').count() === 1 && await R.cabe(), 'o pontinho fica de erro e nada vaza');
  ok(await page.evaluate(() => document.activeElement?.id === 'proxima'), 'o foco vai para "Próxima conta"');
  await R.foto('erro');

  // Fração: empilhada e com o aviso de simplificar
  await P.gravar('config', [{ key: 'contas', value: { treino: { ...(await R.g()).treino, degrau: 8 }, rodada: { dia: DIA, tipo: 'dia', numero: 1, ids: ['fsoma:1/6:1/3', 'tabuada:7:8'], respostas: [], fim: null } } }]);
  await P.abrir('#/fazer-contas'); await R.tela('t-fazer-contas');
  ok(await page.locator('.conta-grande .frac').count() === 2, 'frações empilhadas');
  await R.responder('3/6');
  ok((await page.locator('.feedback--acerto').innerText()).includes('Dá para simplificar'), 'fração certa sem simplificar vale, com o aviso');
  await R.foto('fracao');

  // Dia inteiro: 8 de 10, moedas uma vez, missão cumprida e as que voltam
  await R.treino({ degrau: 3 });
  const antes = (await P.ler('progresso', 'aluno')).moedas || 0;
  await P.abrir('#/fazer-contas'); await R.dez(2); await P.fecharBaus();
  const fim = await page.locator('#t-contas-fim').innerText();
  ok(fim.includes('8 de 10') && fim.includes('Falta 1 dia para subir') && fim.includes('+10 moedas') && fim.includes('Próximo dia'), 'fim do dia: 8 de 10, falta 1 dia e +10 moedas');
  ok(await page.locator('.contas-voltam li').count() === 2 && fim.includes('Estas voltam'), 'as 2 erradas voltam');
  ok(((await P.ler('progresso', 'aluno')).moedas || 0) === antes + 10, 'as 10 moedas foram guardadas');
  ok((await P.ler('config', 'missoes_dia')).value.contagem.contas >= 10, 'a missão das contas foi cumprida');
  await R.foto('fim');
  await page.click('#t-contas-fim > .botao'); await page.waitForSelector('.trilha-topo');
  await P.abrir('#/contas'); await R.tela('t-contas');
  ok((await page.locator('#t-contas').innerText()).includes('Contas de hoje: feitas') && (await page.locator('#fazer-contas').innerText()).includes('Treinar mais 10'), 'depois de feitas, o caminho avisa e oferece mais 10');
  await page.click('#fazer-contas'); await R.dez();
  ok((await page.locator('#t-contas-fim').innerText()).includes('Treino a mais feito') && (await P.ler('progresso', 'aluno')).moedas === antes + 10, 'a segunda rodada não dá moedas nem dia');

  // Dia fraco, 2º dia bom e subida
  await P.dia('2027-03-02'); await P.abrir('#/fazer-contas/fim'); await R.tela('t-contas');
  ok(true, 'o resultado de ontem não reabre: vai para o caminho');
  await page.click('#fazer-contas'); await R.dez(5); await P.fecharBaus();
  ok((await page.locator('#t-contas-fim').innerText()).includes('Com 8 de 10, o dia conta para subir'), 'dia com 5 de 10: diz o que falta, sem punir');
  await P.dia('2027-03-04'); await P.abrir('#/fazer-contas'); await R.dez(1); await P.fecharBaus();
  const subiu = await page.locator('#t-contas-fim').innerText();
  ok(subiu.includes('Você subiu para o degrau 4') && subiu.includes('01/03') && subiu.includes('Hoje') && subiu.includes('Dividir'), 'segundo dia bom: subiu para o degrau 4');
  await R.foto('subiu');
  await page.click('#t-contas-fim > .botao'); await R.tela('t-contas');
  ok(await page.locator('.degrau--ok').count() === 3, 'o caminho mostra 3 degraus feitos');

  // Último degrau
  await R.treino({ degrau: 10, bons: [{ dia: '2027-03-03', acertos: 9 }], ultimoDia: '2027-03-03' });
  await P.abrir('#/contas'); await R.tela('t-contas');
  ok((await page.locator('.contas-fala').innerText()).includes('complete o caminho'), 'no 10º degrau, o aviso fala em completar');
  await page.click('#fazer-contas'); await R.dez(); await P.fecharBaus();
  ok((await page.locator('#t-contas-fim').innerText()).includes('Você completou o caminho!') && (await page.locator('#t-contas-fim').innerText()).includes('Ontem'), 'completou os 10 degraus');
  await P.dia('2027-03-05'); await P.abrir('#/contas'); await R.tela('t-contas');
  ok(await page.locator('.degrau--ok').count() === 10 && (await page.locator('.contas-fala').innerText()).includes('Caminho completo!'), 'caminho completo no dia seguinte');
  await page.click('#fazer-contas'); await R.responder(); await R.proxima(); await page.click('#sair'); await R.tela('t-contas');
  ok((await page.locator('#fazer-contas').innerText()).includes('Continuar (1 de 10)'), 'saiu no meio do dia: "Continuar (1 de 10)"');
  await page.click('#fazer-contas'); for (let i = 0; i < 9; i += 1) { await R.responder(); await R.proxima(); } await R.tela('t-contas-fim');
  ok((await page.locator('#t-contas-fim').innerText()).includes('Contas de hoje feitas'), 'com o caminho completo, o fim do dia não fala em subir');
  ok(P.erros.length === 0, `sem erro no console (${P.erros.join(' | ')})`);
  await P.ctx.close();
}

async function pequenoEscuro() {
  const P = await novaPessoa(browser, DIA, { viewport: { width: 320, height: 640 }, colorScheme: 'dark', reducedMotion: 'reduce', deviceScaleFactor: fotos ? 2 : 1 }), { page } = P, R = roteiro(P);
  await P.abrir(); await P.cadastrar('Bruno');
  await R.treino({ degrau: 6 }); await P.abrir('#/contas'); await R.tela('t-contas');
  ok(await R.cabe(), '320 px: o caminho cabe');
  ok(await page.$$eval('.degrau', (l) => l.every((e) => { const r = e.getBoundingClientRect(); return r.left >= 0 && r.right <= innerWidth; })), '320 px: nenhum degrau sai da tela');
  await R.foto('caminho-320-escuro');
  for (const id of ['vezes:624:8', 'dsoma:12,75:3,5', 'vezes:24:13', 'fdividir:1/2:3/4', 'dmenos:15:1,25', 'ordem:mais_vezes:12:9:8']) {
    await P.gravar('config', [{ key: 'contas', value: { treino: { ...(await R.g()).treino }, rodada: { dia: DIA, tipo: 'dia', numero: 1, ids: [id, 'tabuada:7:8'], respostas: [], fim: null } } }]);
    await P.abrir('#/fazer-contas'); await R.responder(contaDe(id).erros[0].resposta);
    ok(await R.cabe() && await page.$$eval('.conta-exp, .conta-exp *', (l) => l.every((e) => e.getBoundingClientRect().right <= innerWidth)), `320 px: correção de ${id} cabe`);
    await R.foto(`erro-320-${id.split(':')[0]}-${id.length}`);
  }
  // Conta mais comprida de cada tipo (texto), das 150 primeiras sorteadas
  const largas = DEGRAUS.flatMap((d, i) => tiposDoDegrau(i + 1)).map((tipo) => { const prox = sorteioDe(tipo);
    return Array.from({ length: 150 }, () => novaConta(tipo, prox)).sort((a, b) => b.texto.length - a.texto.length)[0].id; });
  const vazam = [];
  for (const id of largas) {
    await P.gravar('config', [{ key: 'contas', value: { treino: (await R.g()).treino, rodada: { dia: DIA, tipo: 'dia', numero: 1, ids: [id, 'tabuada:7:8'], respostas: [], fim: null } } }]);
    await P.abrir('#/contas'); await P.abrir('#/fazer-contas'); await R.responder('99999');
    if (!(await R.cabe()) || !(await page.$$eval('.conta-grande > *, .conta-exp, .conta-exp *', (l) => l.every((e) => { const r = e.getBoundingClientRect(); return !r.width || (r.left >= 0 && r.right <= innerWidth); })))) vazam.push(id);
  }
  ok(largas.length >= 18 && !vazam.length, `320 px: a conta mais comprida de cada tipo cabe (${vazam.join(' ')})`);
  ok(P.erros.length === 0, `320 px: sem erro no console (${P.erros.join(' | ')})`);
  await P.ctx.close();
}

async function tester() {
  const S = await servirTester(8097);
  try {
    const P = await novaPessoa(browser, DIA, { url: S.url }), { page } = P, R = roteiro(P);
    await P.abrir(); await P.cadastrar('Teste');
    await R.treino({ degrau: 1 }); await P.abrir('#/contas'); await R.tela('t-contas');
    await page.click('[data-degrau="9"]'); await R.tela('t-fazer-contas');
    const { treino, rodada } = await R.g();
    ok(treino.degrau === 9 && rodada.ids.filter((id) => id.startsWith('sinais')).length === 7, 'app de teste: tocar no degrau 9 abre as contas dele');
    ok(P.erros.length === 0, `app de teste sem erro no console (${P.erros.join(' | ')})`);
  } finally { S.parar(); }
}

await Promise.all([principal(), pequenoEscuro(), tester()].map((p) => p.catch((e) => ok(false, e.stack.slice(0, 700)))));
await browser.close();
process.exit(estado.falhas ? 1 : 0);
