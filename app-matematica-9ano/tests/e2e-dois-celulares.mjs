// Ponta a ponta do mesmo aluno em dois celulares (Firebase N4): estudam no mesmo dia, enviam ao mesmo tempo, a resposta se
// perde, há prática aberta. Nada some nem conta em dobro. O banco é o emulador, com as regras de verdade.
// Uso: node tests/e2e-dois-celulares.mjs [--fotos]   (sobe tudo sozinho; precisa de Java)
import { mkdirSync } from 'node:fs';
process.env.EMULADOR_PORTA ??= '8189';
const { chromium, conferidor, servirTester } = await import('./auxiliar-e2e.mjs');
const { convite, criarCelular, local, noBanco, subirBanco } = await import('./auxiliar-nuvem.mjs');

const { ok, estado } = conferidor();
const FOTOS = process.argv.includes('--fotos') ? new URL('../../ferramentas/saida/fotos-dois-celulares/', import.meta.url).pathname : null;
if (FOTOS) mkdirSync(FOTOS, { recursive: true });
const [emu, tester, browser] = await Promise.all([subirBanco(), servirTester(8125), chromium.launch()]);
const celular = (nome) => criarCelular(browser, tester.url, nome, FOTOS);
const HOJE = local();
const RAIZ = 'turmas/9A-2027/alunos/7';
const cod = (l) => [l, 'X4TR', '9BWE', '3HQD'].join('-');
const iguais = (a, b) => JSON.stringify(a) === JSON.stringify(b);
let onde = null;

try {
  await Promise.all([convite(cod('AAAA'), '7'), convite(cod('BBBB'), '7')]);
  const [A, B] = await Promise.all(['ana', 'novo'].map(celular));

  // ---- A já estudou e liga; B é novo e recebe tudo (os detalhes da troca estão em e2e-trocar-celular.mjs)
  onde = A; await A.P.abrir(); await A.P.cadastrar('Ana Nomeúnico');
  await A.banco(async (db, _r, l) => {
    await db.respostas.bulkPut(l.map((d, i) => ({ id: `r${i}`, sessao_id: `s${i}`, questao_id: 'b01_q01', habilidade: '9N1.5', tipo: 'multipla_escolha', origem: 'missao', resposta: 'B', correta: true, tempo_seg: 9, respondida_em: `${d}T10:00:00-03:00` })));
  }, [local(-2), local(-3)]);
  await A.missao(); await A.rota('ligar'); await A.titulo('Digite o seu código'); await A.digitar(cod('AAAA')); await A.page.click('#sou-eu'); await A.titulo('Celular ligado!');
  onde = B; await B.P.abrir(); await B.page.click('#tenho-codigo'); await B.titulo('Digite o seu código'); await B.digitar(cod('BBBB')); await B.page.click('#sou-eu'); await B.titulo('Como você se chama?');
  await B.page.fill('#nome', 'Ana Nomeúnico'); await B.page.check('[name=aceite]'); await B.page.click('#form-nome [type=submit]'); await B.titulo('Seu progresso voltou!');
  const a1 = await A.resumo(); await B.page.click('.ligar a.botao'); await B.page.waitForSelector('.trilha-topo');

  // ---- Os dois estudam no mesmo dia, um deles sem internet
  await B.enviar(); await A.missao(); onde = A; ok(await A.enviar() === 'em_dia', 'A enviou');
  onde = B; B.rede.falha = () => 'cai'; await B.missao(); ok(await B.enviar() === 'rede', 'B sem internet guarda');
  B.rede.falha = null; ok(await B.enviar() === 'em_dia', 'B voltou e enviou');
  onde = A; await A.rota('perfil'); await A.page.waitForSelector('#cartao-nuvem'); await A.enviar();
  await A.page.waitForFunction(() => /Chegou do outro celular[\s\S]*1 missão e \d+ XP/.test(document.querySelector('#estado-nuvem')?.innerText)); await A.foto('10-chegou');
  // O baú da missão abre na Início depois do envio: as moedas dele vão no envio seguinte.
  await B.enviar(); await A.enviar();
  const [a2, b2] = [await A.resumo(), await B.resumo()];
  ok(iguais(a2, b2) && a2.sessoes === a1.sessoes + 2, `os dois celulares ficaram iguais ${JSON.stringify([a2, b2])}`);
  ok(JSON.parse((await noBanco(`${RAIZ}/dias/${HOJE}`)).sessoes.stringValue).length === 3, 'na nuvem, o dia tem as missões dos dois (antes, uma apagava a outra)');

  // ---- Contas do dia (A4): um dia bom em cada celular, no mesmo degrau, faz subir nos dois; a rodada aberta continua
  const treinou = (c, dia, rodada) => c.banco(async (_d, repo, x) => repo.definirConfig('contas', { rodada: x.rodada, treino: { degrau: 3, comecou: true, completo: false, voltam: [], ultimoDia: x.dia,
    bons: [{ dia: x.dia, acertos: 9 }], dias: { [x.dia]: 3 }, erros: { [x.dia]: { 'vezes:sem_vai_um': 1 } } } }), { dia, rodada });
  const contas = (c) => c.banco(async (_d, repo) => repo.obterConfig('contas'));
  const aberta = { dia: HOJE, tipo: 'dia', numero: 1, ids: ['soma:47:38'], respostas: [], fim: null };
  await treinou(A, local(-1), null); await treinou(B, HOJE, aberta); await A.enviar(); await B.enviar(); await A.enviar(); await B.enviar();
  const [cA, cB] = [await contas(A), await contas(B)];
  ok(iguais(cA.treino, cB.treino) && cA.treino.degrau === 4 && Object.keys(cA.treino.dias).length === 2 && Object.keys(cA.treino.erros).length === 2, `contas do dia: os dois celulares subiram juntos ${JSON.stringify(cA.treino)}`);
  ok(iguais(cB.rodada, aberta), 'contas do dia: a rodada aberta não se perde');

  // ---- Envio ao mesmo tempo: A grava entre a leitura e a gravação de B; e a resposta de B se perde
  await B.missao(); await A.missao(); let vez = 0;
  B.rede.antes = async (u) => { if (u.endsWith(':commit') && !vez++) await A.enviar(); };
  onde = B; ok(await B.enviar() === 'em_dia' && vez >= 2, 'o banco recusou passar por cima, e o app juntou e enviou de novo'); B.rede.antes = null;
  await B.missao(); B.rede.falha = (u) => (u.endsWith(':commit') ? 'perde' : null); ok(await B.enviar() === 'rede', 'a resposta do envio se perdeu');
  B.rede.falha = null; await B.enviar(); await A.enviar(); await B.enviar();
  const [a3, b3] = [await A.resumo(), await B.resumo()];
  ok(iguais(a3, b3) && a3.sessoes === a2.sessoes + 3, `nada perdido nem em dobro ${JSON.stringify([a3, b3])}`);

  // ---- No meio de uma prática, juntar espera
  await B.missao(); await B.enviar(); onde = A; await A.page.evaluate(async () => (await import('./js/motor/sessao.js')).iniciarMissao()); await A.rota('pratica'); await A.page.waitForSelector('[data-formato]'); await A.page.waitForFunction(() => location.hash === '#/pratica');
  ok(await A.enviar() === 'depois' && (await A.resumo()).sessoes === a3.sessoes, 'durante a prática, nada muda embaixo do aluno');
  await A.rota('home'); await A.enviar(); const [a4, b4] = [await A.resumo(), await B.resumo()]; ok(a4.sessoes === a3.sessoes + 1 && a4.xp === b4.xp, 'ao sair, junta');

  ok(![A, B].some((c) => c.rede.corpos.some((x) => /Nomeúnico|Davi/.test(x))), 'o nome não sai de nenhum celular');
  const graves = [A, B].flatMap((c) => c.P.erros).filter((e) => !/Failed to load resource|ERR_|reading 'update'/.test(e));
  ok(graves.length === 0, `sem erros na página ${graves.slice(0, 3).join(' | ')}`);
} catch (e) {
  ok(false, `parou: ${e.message.split('\n')[0]} | tela: ${(await onde?.page.locator('#conteudo').innerText().catch(() => ''))?.slice(0, 300)} | ${onde?.rede.pedidos.slice(-4)} | ${onde?.P.erros.slice(-3)}`);
  console.log(e.stack.split('\n').find((l) => l.includes('e2e-dois')));
}
await browser.close(); tester.parar(); emu.desligar();
console.log(estado.falhas ? `${estado.falhas} falha(s)` : 'Tudo certo.');
process.exit(estado.falhas ? 1 : 0);
