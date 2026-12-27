// Ponta a ponta da troca de celular (Firebase N4): celular novo que recebe tudo, internet que cai no meio, celular que já
// tem estudo e aluno que nunca usou a nuvem. O banco é o emulador, com as regras de verdade.
// Uso: node tests/e2e-trocar-celular.mjs [--fotos]   (sobe tudo sozinho; precisa de Java)
import { mkdirSync } from 'node:fs';
process.env.EMULADOR_PORTA ??= '8187';
const { chromium, conferidor, servirTester } = await import('./auxiliar-e2e.mjs');
const { convite, criarCelular, DONO, gravar, local, noBanco, subirBanco } = await import('./auxiliar-nuvem.mjs');

const { ok, estado } = conferidor();
const FOTOS = process.argv.includes('--fotos') ? new URL('../../ferramentas/saida/fotos-dois-celulares/', import.meta.url).pathname : null;
if (FOTOS) mkdirSync(FOTOS, { recursive: true });
const [emu, tester, browser] = await Promise.all([subirBanco(), servirTester(8123), chromium.launch()]);
const celular = (nome) => criarCelular(browser, tester.url, nome, FOTOS);
const RAIZ = 'turmas/9A-2027/alunos/7';
const RAIZ_D = 'turmas/9A-2027/alunos/8';
const cod = (l) => [l, 'X4TR', '9BWE', '3HQD'].join('-');
const iguais = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let onde = null;

try {
  await Promise.all([convite(cod('AAAA'), '7'), convite(cod('BBBB'), '7'), convite(cod('CCCC'), '7'), convite(cod('DDDD'), '8')]);
  const [A, B, C, D] = await Promise.all(['ana', 'novo', 'usado', 'zero'].map(celular));

  // ---- Ao mesmo tempo, em outro aluno: código de quem nunca usou a nuvem, num celular novo: cadastro de sempre, já ligado
  const alunoNovo = (async () => {
  await D.P.abrir(); await D.page.click('#tenho-codigo'); await D.titulo('Digite o seu código'); await D.digitar(cod('DDDD')); await D.page.click('#sou-eu');
  await D.page.waitForSelector('#form-cadastro:not(.oculto)'); await D.page.fill('#nome', 'Davi Lima'); await D.page.check('#form-cadastro [name=aceite]'); await D.page.click('#form-cadastro [type=submit]'); await D.page.click('#comecar'); await D.page.click('#pular-tour');
  await D.page.waitForSelector('.trilha-topo'); ok(await D.enviar() === 'em_dia' && Boolean(await noBanco(RAIZ_D)), 'aluno novo na nuvem: cadastro normal e envio ligado');
  // O outro celular grava sempre antes: desiste depois de 3 vezes, sem laço sem fim, e nada se perde
  await D.missao(); let recusas = 0; D.rede.falha = (u) => (u.endsWith(':commit') ? { status: 400, corpo: { error: { status: 'FAILED_PRECONDITION' } }, n: recusas++ } : null);
  ok(await D.enviar() === 'rede' && recusas === 3, 'recusado 3 vezes: fica guardado para depois'); D.rede.falha = null;
  ok(await D.enviar() === 'em_dia' && Boolean(await noBanco(`${RAIZ_D}/dias/${local()}`)), 'e vai na próxima');
  // Um dia que o banco recusa não segura a situação; e um dia já enviado muda junto com ela
  const texto = (id, dia, letras) => D.banco((db, _r, x) => db.respostas.put({ id: x.id, sessao_id: 'x', questao_id: 'b01_q01', habilidade: '9N1.5', tipo: 'numerica', origem: 'missao', resposta: 'z'.repeat(x.letras), correta: true, tempo_seg: 1, respondida_em: `${x.dia}T09:00:00-03:00` }), { id, dia, letras });
  await texto('g', local(-1), 210000); await texto('m0', local(-2), 1); await texto('m1', local(-3), 1);
  ok(await D.enviar() === 'parcial' && Boolean(await noBanco(`${RAIZ_D}/dias/${local(-2)}`)) && !(await noBanco(`${RAIZ_D}/dias/${local(-1)}`)), 'dia grande demais fica de fora, e o resto vai');
  await D.banco((db) => db.respostas.delete('g')); await texto('n0', local(-2), 210000); await texto('n1', local(-3), 5);
  ok(await D.enviar() === 'parcial' && /"n1"/.test((await noBanco(`${RAIZ_D}/dias/${local(-3)}`)).respostas.stringValue), 'dois dias mudaram, um com defeito: o bom vai');
  await D.banco((db, repo) => repo.obterConfig('nuvem').then((n) => repo.definirConfig('nuvem', { ...n, recebido: false, visto: null }))); await D.rota('mapa'); await D.rota('perfil');
  await D.page.waitForFunction(() => /Falta trazer o seu progresso/.test(document.querySelector('#estado-nuvem')?.innerText)); ok(true, 'o Perfil avisa quando faltou trazer');
  await gravar(DONO, ['vinculos/zero1', null]); await D.rota('ligar'); await D.page.waitForFunction(() => location.hash === '#/perfil' && /não está mais ligado/.test(document.querySelector('#estado-nuvem')?.innerText)); ok(true, 'desligado no meio: volta ao Perfil');
  })();
  alunoNovo.catch(() => {}); // o erro aparece no await do fim

  // ---- Celular A: estuda 23 dias, faz uma missão e liga pela primeira vez, com o envio falhando
  onde = A; await A.P.abrir(); await A.P.cadastrar('Ana Nomeúnico');
  const dias = Array.from({ length: 23 }, (_, i) => local(-i - 2));
  await A.banco(async (db, repo, l) => {
    await db.respostas.bulkPut(l.map((d, i) => ({ id: `r${i}`, sessao_id: `s${i}`, questao_id: 'b01_q01', habilidade: '9N1.5', tipo: 'multipla_escolha', origem: 'missao', resposta: 'B', correta: true, tempo_seg: 9, respondida_em: `${d}T10:00:00-03:00` })));
    await db.sessoes.bulkPut(l.map((d, i) => ({ id: `s${i}`, data: `${d}T10:01:00-03:00`, tipo: 'missao', habilidades: ['9N1.5'], questoes_ids: ['b01_q01'], xp_ganho: 50, acertos: 1, total: 1 })));
    await repo.salvarProgresso({ ...(await repo.obterProgresso()), xp_total: 1150, nivel: 4, moedas: 400, streak_atual: 23, streak_recorde: 23, ultima_missao_data: l[0] });
    await repo.definirConfig('trofeus_bimestre', { 1: l[0] }); await repo.definirConfig('cartas_bau', ['c01']);
    await repo.salvarBadges([{ id: 'primeiro_passo', conquistada: true, conquistada_em: l[22] }]);
  }, dias);
  await A.missao();
  await A.rota('ligar'); await A.titulo('Digite o seu código'); await A.digitar(cod('AAAA'));
  ok(/já tem estudo guardado[\s\S]*XP em 24 dias/.test(await A.texto()), 'antes de ligar, mostra o que já existe no celular');
  let commits = 0; A.rede.falha = (u) => (u.endsWith(':commit') && ++commits > 1 ? 'cai' : null);
  await A.page.click('#sou-eu'); await A.titulo('Celular ligado!');
  ok(/assim que a internet deixar/.test(await A.texto('.ligar__lista')), 'ligou, mas o envio falhou: a tela não diz que foi');
  A.rede.falha = null; ok(await A.enviar() === 'em_dia', 'depois vai tudo');
  const a1 = await A.resumo();

  // ---- Celular novo: volta, internet cai no meio, app fechado, nome e progresso igual
  onde = B; await B.P.abrir(); await B.page.waitForSelector('#tenho-codigo'); await B.page.locator('#tenho-codigo').scrollIntoViewIfNeeded(); await B.foto('1-comeco');
  ok(/vão pela\s+internet a turma[\s\S]*O seu nome não vai/.test(await B.texto()), 'o aviso de privacidade fala do envio');
  await B.page.click('#tenho-codigo'); await B.titulo('Digite o seu código'); await B.page.click('#voltar-cadastro'); await B.page.waitForSelector('#tenho-codigo');
  await B.page.click('#tenho-codigo'); await B.titulo('Digite o seu código'); await B.digitar(cod('BBBB'));
  let lidos = 0; const pedidosDeDias = []; B.rede.antes = async (u) => { if (u.endsWith(':batchGet')) pedidosDeDias.push(JSON.parse(B.rede.corpos.at(-1)).documents.length); };
  B.rede.falha = (u) => (u.endsWith(':batchGet') && ++lidos > 1 ? 'cai' : null);
  await B.page.click('#sou-eu'); await B.titulo('Não deu para trazer agora'); ok(/Nada se perdeu/.test(await B.texto()), 'a internet caiu no meio: explica e não pede outro código');
  await B.ctx.setOffline(true); await B.page.waitForFunction(() => !navigator.onLine); await B.page.click('#continuar-trazendo'); await B.titulo('A internet caiu no meio'); await B.foto('2-caiu'); await B.ctx.setOffline(false);
  let soltar; B.rede.falha = null; pedidosDeDias.length = 0;
  const antes = B.rede.antes; B.rede.antes = async (u) => { await antes(u); if (u.endsWith(':batchGet') && soltar === undefined) await new Promise((r) => { soltar = r; }); };
  await B.page.reload(); await B.page.waitForFunction(() => /10 de 24 dias/.test(document.querySelector('#dias-trazidos')?.textContent) && !document.querySelector('#carga:not([hidden])')); await B.foto('3-trazendo');
  while (!soltar) await B.page.waitForTimeout(50); soltar();
  await B.titulo('Como você se chama?'); await B.foto('4-nome');
  ok(iguais(pedidosDeDias, [10, 4]), 'fechou e abriu: continua de onde parou, sem baixar de novo');
  await B.page.click('#form-nome [type=submit]'); await B.page.waitForFunction(() => document.querySelector('[data-erro=nome]')?.textContent); ok(/Digite seu nome/.test(await B.texto()) && /confirmar a leitura/.test(await B.texto()), 'pede o nome e o aceite');
  await B.page.fill('#nome', 'Ana Nomeúnico'); await B.page.check('[name=aceite]'); await B.page.click('#form-nome [type=submit]');
  await B.titulo('Seu progresso voltou!'); await B.foto('5-voltou');
  const b1 = await B.resumo();
  ok(iguais(a1, b1), `o celular novo ficou igual ao antigo ${JSON.stringify([a1, b1])}`);
  const extras = await B.banco(async (db, repo) => [await repo.obterConfig('trofeus_bimestre'), await repo.obterConfig('cartas_bau'), (await repo.obterPerfil()).ra, (await db.badges.count()) > 0]);
  ok(Boolean(extras[0][1]) && iguais(extras[1], ['c01']) && extras[3], 'troféus, cartas e conquistas voltaram');
  ok(extras[2] === await A.banco(async (db, repo) => (await repo.obterPerfil()).ra), 'para o painel, os dois celulares são o mesmo aluno');
  await B.page.click('.ligar a.botao'); await B.page.waitForSelector('.trilha-topo'); ok(true, 'segue para a Início, sem cadastro');

  // ---- Celular que já tem estudo
  onde = C; await B.enviar(); await C.P.abrir(); await C.P.cadastrar('Ana Nomeúnico'); await C.missao(); const c0 = await C.resumo();
  await C.rota('ligar'); await C.titulo('Digite o seu código'); await C.digitar(cod('CCCC')); await C.foto('7-ja-tem-estudo');
  await C.page.click('#de-outro'); await C.titulo('Tudo bem, nada foi misturado'); await C.foto('8-de-outra-pessoa');
  ok(await C.page.getAttribute('#conteudo .card a.botao', 'href') === '#/adicionar-aluno' && !(await noBanco(`convites/${cod('CCCC')}`)).usado_por.stringValue, 'estudo de outra pessoa: oferece outro espaço e não gasta o código');
  await C.page.click('#voltar-codigo'); await C.titulo('Digite o seu código'); await C.digitar(cod('CCCC'));
  const nuvemXp = (await B.resumo()).xp; await C.page.click('#sou-eu'); await C.titulo('Juntei o seu estudo!'); await C.foto('9-juntou');
  const c1 = await C.resumo(); ok(c1.xp === c0.xp + nuvemXp, `a conta fecha: ${nuvemXp} + ${c0.xp} = ${c1.xp}`);
  ok(new RegExp(`Agora você tem\\s+${c1.xp.toLocaleString('pt-BR')} XP`).test(await C.texto()), 'a tela mostra a soma');

  // ---- Envio adulterado na nuvem não entra no celular; o vínculo cortado no meio volta ao começo
  await C.enviar(); const bom = await noBanco(RAIZ); await gravar(DONO, [RAIZ, { schema_version: '2.1', app_version: '1', content_version: null, enviado_em: new Date(), progresso: { xp_total: 5 }, extras: '{quebrado' }]);
  ok(Boolean(bom) && await A.enviar() === 'rede' && (await A.resumo()).xp > 5, 'texto quebrado na nuvem não estraga o celular');

  await alunoNovo;
  ok(![A, B, C, D].some((c) => c.rede.corpos.some((x) => /Nomeúnico|Davi/.test(x))), 'o nome não sai de nenhum celular');
  const graves = [A, B, C, D].flatMap((c) => c.P.erros).filter((e) => !/Failed to load resource|ERR_|reading 'update'/.test(e));
  ok(graves.length === 0, `sem erros na página ${graves.slice(0, 3).join(' | ')}`);
} catch (e) {
  ok(false, `parou: ${e.message.split('\n')[0]} | tela: ${(await onde?.page.locator('#conteudo').innerText().catch(() => ''))?.slice(0, 300)} | ${onde?.rede.pedidos.slice(-4)} | ${onde?.P.erros.slice(-3)}`);
  console.log(e.stack.split('\n').find((l) => l.includes('e2e-trocar')));
}
await browser.close(); tester.parar(); emu.desligar();
console.log(estado.falhas ? `${estado.falhas} falha(s)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
