// Juntar dois celulares (Firebase N4). Além das regras de cada campo, uma simulação sorteia estudo, compras, envios e
// respostas perdidas em 3 celulares e confere que, no fim, todos ficam iguais e nada se perde nem conta em dobro.
import test from 'node:test';
import assert from 'node:assert/strict';
import { contasParaEnviar, juntar, novoAparelho } from '../js/motor/juntar.js';
import { juntarDominios } from '../js/motor/juntar-dominio.js';
import { montarSnapshot2 } from '../js/export/montador-2.js';
import { marcasDosDias, remontar, separarPacotes, textoDoQueChegou, deCampos, campos } from '../js/motor/nuvem.js';
import { dominioVazio, registrarResposta } from '../js/motor/dominio.js';
import { nivelPorXp } from '../js/motor/gamification.js';

globalThis.Dexie = class { version() { return { stores: () => {} }; } }; // o módulo importa o banco, que aqui não é usado
const { arquivoIntegro } = await import('../js/export/restaurar-2.js');

const HOJE = '2027-03-20';
const OPC = { hoje: HOJE };
const sessao = (id, dia, xp = 10, extra = {}) => ({ id, data: `${dia}T19:43:00-03:00`, tipo: 'missao', habilidades: ['9N1.5'], questoes_ids: ['q1'], xp_ganho: xp, acertos: 1, total: 1, ...extra });
const resposta = (id, dia, extra = {}) => ({ id, sessao_id: `s-${id}`, questao_id: 'q1', habilidade: '9N1.5', tipo: 'multipla_escolha', origem: 'missao', resposta: 'B', correta: true, tempo_seg: 9, respondida_em: `${dia}T19:42:10-03:00`, ...extra });
const arquivo = ({ progresso, trofeus, nuvem, congelados, ...extra } = {}) => {
  const a = montarSnapshot2({ quando: `${HOJE}T20:00:00-03:00`, perfil: { nome: 'Ana', ra: 'AAA', turma_codigo: '9A-2027', criado_em: '2027-02-10T08:00:00-03:00' },
    progresso: { xp_total: 0, moedas: 0, streak_atual: 0, streak_recorde: 0, ...progresso }, liberacao: { codigos: [] }, sessoes: [], respostas: [], dominio: [], revisao: [], badges: [], ...extra });
  return { ...a, progresso: { ...a.progresso, dias_congelados: congelados }, ...(trofeus ? { trofeus } : {}), ...(nuvem ? { nuvem } : {}) };
};
const J = { id: 'eu', raiz: 'x' };

test('XP e moedas: soma na primeira vez, não repete na segunda, e desconta o que foi gasto', () => {
  const nuvem = arquivo({ progresso: { xp_total: 1340, moedas: 410 }, sessoes: [sessao('n1', '2027-03-01', 1340)], nuvem: { aparelhos: { a: { xp: 1340, moedas: 410 } } } });
  const local = arquivo({ progresso: { xp_total: 120, moedas: 35 }, sessoes: [sessao('l1', '2027-03-18', 120)] });
  const r = juntar(local, nuvem, J, OPC);
  assert.deepEqual([r.arquivo.progresso.xp_total, r.arquivo.progresso.moedas, r.arquivo.progresso.nivel], [1460, 445, nivelPorXp(1460)]);
  assert.deepEqual(r.chegou, { missoes: 1, xp: 1340 });
  assert.equal(r.arquivo.perfil.ra, 'AAA');
  const outra = juntar(r.arquivo, nuvem, r.junta, OPC); // a mesma nuvem de novo
  assert.equal(outra.arquivo.progresso.xp_total, 1460); assert.deepEqual(outra.chegou, { missoes: 0, xp: 0 });
  const gastou = { ...r.arquivo, progresso: { ...r.arquivo.progresso, moedas: 345 } }; // comprou por 100
  assert.equal(contasParaEnviar(gastou, r.junta).eu.moedas, -65);
  const la = { ...nuvem, nuvem: { aparelhos: { a: { xp: 1400, moedas: 430 }, eu: { xp: 1, moedas: 1 } } } }; // a parte deste celular na nuvem é velha
  assert.deepEqual([juntar(gastou, la, r.junta, OPC).arquivo.progresso].map((p) => [p.xp_total, p.moedas])[0], [1520, 365]);
  const negativo = juntar({ ...r.arquivo, progresso: { ...r.arquivo.progresso, moedas: 0 } }, { ...nuvem, nuvem: { aparelhos: { a: { xp: 0, moedas: 0 } } } }, r.junta, OPC);
  assert.equal(negativo.arquivo.progresso.moedas, 0, 'os dois gastaram a mesma moeda sem internet: para no zero');
});

test('os dois celulares vieram do mesmo arquivo: não soma o que é igual', () => {
  const antigas = [sessao('s1', '2027-03-01', 300), sessao('s2', '2027-03-02', 200)];
  const nuvem = arquivo({ progresso: { xp_total: 540, moedas: 100 }, sessoes: [...antigas, sessao('n', '2027-03-05', 40)] }); // enviada pela versão anterior, sem contas
  const local = arquivo({ progresso: { xp_total: 560, moedas: 80 }, sessoes: [...antigas, sessao('l', '2027-03-06', 60)] });
  const p = juntar(local, nuvem, J, OPC).arquivo.progresso;
  assert.deepEqual([p.xp_total, p.moedas], [600, 100]);
});

test('dias seguidos: refaz com os dias dos dois, e o recorde não diminui', () => {
  const m = (dias) => dias.map((d) => sessao(`s${d}`, `2027-03-${d}`));
  const a = arquivo({ progresso: { streak_atual: 1, streak_recorde: 1, ultima_missao_data: '2027-03-19' }, sessoes: m(['17', '19']), congelados: ['2027-03-18'] });
  const b = arquivo({ progresso: { streak_atual: 1, streak_recorde: 8, ultima_missao_data: '2027-03-18' }, sessoes: m(['16', '18']), nuvem: { congelados: ['2027-03-02'] } });
  const p = juntar(a, b, J, OPC).arquivo.progresso;
  assert.deepEqual([p.streak_atual, p.streak_recorde, p.ultima_missao_data], [4, 8, '2027-03-19']);
  assert.ok(p.dias_congelados.includes('2027-03-02'));
  assert.equal(juntar(arquivo(), arquivo(), J, OPC).arquivo.progresso.ultima_missao_data, null);
});

test('revisão: vale o lado que respondeu a questão por último', () => {
  const f = (item, etapa, extra = {}) => ({ tipo_item: 'questao', item, habilidade: '9N1.5', etapa, proxima: '2027-03-25', tentativas: 1, ...extra });
  const local = arquivo({ respostas: [resposta('l1', '2027-03-10', { questao_id: 'qa' }), resposta('l2', '2027-03-15', { questao_id: 'qb' })],
    revisao: [f('qa', 1), f('qb', 3), f('qc', 1), f('qd', 7)] });
  const nuvem = arquivo({ respostas: [resposta('n1', '2027-03-12', { questao_id: 'qa' }), resposta('n2', '2027-03-12', { questao_id: 'qb' }), resposta('n3', '2027-03-12', { questao_id: 'qc' }), resposta('n4', '2027-03-13', { questao_id: 'qz', habilidade: '9A1.1' })],
    revisao: [f('qa', 21), f('qb', 1), f('qe', 1), f('9A1.1', 7, { tipo_item: 'habilidade' })] });
  const r = Object.fromEntries(juntar(local, nuvem, J, OPC).arquivo.revisao.map((x) => [x.item, x.etapa]));
  assert.deepEqual(r, { qa: 21, qb: 3, qd: 7, qe: 1, '9A1.1': 7 }, 'qc foi resolvida no outro celular');
});

test('medalhas, selos, cartas, loja, códigos, troféus e desafios: ficam os dos dois', () => {
  const t = (acertos, dia) => ({ acertos, total: 10, dia });
  const a = arquivo({ badges: [{ id: 'x', conquistada_em: '2027-03-05' }, { id: 'y', conquistada_em: '2027-03-01' }], liberacao: { codigos: ['L1'] }, trofeus: { 1: '2027-03-09' },
    selos: { N: { perfeitas: 3, datas: ['2027-03-04'] } }, bau: { cartas: ['c1'], acessorios: ['bone'] }, acabamentos: { c1: 'vitral' }, feitos: { licoes: ['l1'], usados: ['lab-sorte'], caderno: ['q1'] },
    loja: { dicas: 1, protecoes: 1, dicas_gratis: 2, gratis_em: HOJE, temas: ['aurora'], tema: null, compras: [{ item: 'dica', preco: 30, em: '2027-03-02' }] },
    desafios: [{ codigo: 'D-1', bimestre: 1, tentativas: [t(5, '2027-03-01'), t(6, '2027-03-03')] }, { codigo: 'D-2', bimestre: 1, tentativas: [] }] });
  const b = arquivo({ badges: [{ id: 'x', conquistada_em: '2027-03-02' }, { id: 'z', conquistada_em: '2027-03-02' }], liberacao: { codigos: ['L1', 'L2'] },
    selos: { N: { perfeitas: 2, datas: ['2027-03-02'] } }, bau: { cartas: ['c2', 'c1'], acessorios: [] }, acabamentos: { c1: 'metalico', c2: 'vibrante' }, feitos: { licoes: ['l2', 'l1'], dias: ['2027-03-02'], caderno: ['q1', 'q2'] },
    loja: { dicas: 2, dicas_gratis: 1, gratis_em: HOJE, temas: ['nebulosa'], tema: 'nebulosa', compras: [{ item: 'dica', preco: 30, em: '2027-03-01' }] },
    desafios: [{ codigo: 'D-1', bimestre: 1, tentativas: [t(5, '2027-03-01'), t(9, '2027-03-02'), t(7, '2027-03-04')] }],
    nuvem: { aparelhos: { o: { N: 2, dicas: 2 } }, trofeus: { 1: '2027-03-08', 2: '2027-03-10' } } });
  const r = juntar(a, b, J, OPC).arquivo;
  assert.deepEqual(r.badges.map((x) => [x.id, x.conquistada_em]).sort(), [['x', '2027-03-02'], ['y', '2027-03-01'], ['z', '2027-03-02']]);
  assert.deepEqual(r.selos.N, { perfeitas: 5, datas: ['2027-03-02', HOJE] }, 'a soma alcançou a Prata');
  assert.deepEqual([r.bau, r.acabamentos, r.liberacao.codigos, r.trofeus], [{ cartas: ['c1', 'c2'], acessorios: ['bone'] }, { c1: 'vitral', c2: 'vibrante' }, ['L1', 'L2'], { 1: '2027-03-08', 2: '2027-03-10' }]);
  assert.deepEqual(r.feitos, { licoes: ['l1', 'l2'], usados: ['lab-sorte'], dias: ['2027-03-02'], caderno: ['q1', 'q2'], labs: [] });
  assert.deepEqual([r.loja.dicas, r.loja.protecoes, r.loja.dicas_gratis, r.loja.temas, r.loja.tema, r.loja.compras.length], [3, 1, 1, ['aurora', 'nebulosa'], 'nebulosa', 2]);
  assert.deepEqual(r.desafios.find((d) => d.codigo === 'D-1').tentativas.map((x) => x.acertos), [9, 6, 7], '3 melhores, por dia');
  assert.equal(juntar(arquivo({ loja: { gratis_em: '2027-03-01', dicas_gratis: 1 } }), arquivo({ loja: { gratis_em: HOJE, dicas_gratis: 3 } }), J, OPC).arquivo.loja.dicas_gratis, 3);
});

test('domínio: refaz as últimas 10 com as respostas dos dois e fica com a melhor medalha', () => {
  const lista = (p, n, certa, dia) => Array.from({ length: n }, (_, i) => resposta(`${p}${i}`, dia, { correta: certa, sessao_id: p }));
  const dom = (rs) => rs.reduce((d, r) => registrarResposta(d, r.habilidade, r, r.respondida_em).dominio, null);
  const [a, b] = [lista('a', 12, true, '2027-03-10'), lista('b', 6, false, '2027-03-12')];
  const s = [sessao('a', '2027-03-10'), sessao('b', '2027-03-12'), sessao('d', '2027-03-12', 0, { tipo: 'diagnostica' })];
  const [d] = juntarDominios([{ ...dom(a), medalha: 'bronze', medalha_em: '2027-03-10' }], [{ ...dom(b), inicio: 'reforco' }], [...b, ...a, ...lista('d', 3, true, '2027-03-13')], s);
  assert.deepEqual([d.total, d.acertos_total, d.ultimas.filter((u) => u.correta).length, d.medalha, d.inicio, d.situacao], [18, 12, 4, 'bronze', 'reforco', 'reforco']);
  const [so] = juntarDominios([], [{ ...dominioVazio('9N1.5'), total: 30, acertos_total: 30, medalha: 'prata' }], [], []);
  assert.deepEqual([so.total, so.medalha], [30, 'prata'], 'sem as respostas antigas, vale o registro');
  const [m] = juntarDominios([{ ...dominioVazio('h'), medalha: 'prata', medalha_em: '2027-03-09' }], [{ ...dominioVazio('h'), medalha: 'prata', medalha_em: '2027-03-01' }], [], []);
  assert.equal(m.medalha_em, '2027-03-01');
});

test('volta da nuvem: o que foi separado em pacotes remonta igual, e texto adulterado é recusado', () => {
  const a = arquivo({ progresso: { xp_total: 20 }, sessoes: [sessao('s1', '2027-03-19'), sessao('s2', HOJE)], respostas: [resposta('r1', HOJE)] });
  const p = separarPacotes(a, { aparelhos: { eu: { xp: 20 } } });
  const situacao = deCampos(campos(p.situacao.campos));
  const dias = p.dias.map((d) => ({ id: d.dia, ...d.campos }));
  const r = remontar(situacao, dias);
  assert.ok(arquivoIntegro(r)); assert.deepEqual([r.sessoes, r.respostas, r.nuvem.aparelhos.eu.xp], [a.sessoes, a.respostas, 20]);
  assert.deepEqual(marcasDosDias(dias), Object.fromEntries(p.dias.map((d) => [d.dia, d.marca])));
  assert.equal(arquivoIntegro({ ...r, progresso: { xp_total: '<img>' } }), false); assert.equal(arquivoIntegro(null), false); assert.equal(arquivoIntegro({ ...r, badges: 1 }), false);
  assert.deepEqual(deCampos({ a: { timestampValue: 'T' }, b: { nullValue: null } }), { a: 'T', b: null }); assert.deepEqual(deCampos(), {});
  assert.deepEqual([textoDoQueChegou({ missoes: 2, xp: 60 }), textoDoQueChegou({ missoes: 1, xp: 0 })], ['2 missões e 60 XP', '1 missão']);
});

test('simulação: 3 celulares, sem internet, com resposta perdida e envio ao mesmo tempo, terminam iguais e com a soma certa', () => {
  for (let semente = 1; semente <= 60; semente++) {
    let n = semente * 7919; const sorte = (k) => { n = (n * 1103515245 + 12345) & 0x7fffffff; return (n >> 8) % k; };
    let nuvem = null; let versao = 0; let xp = 0; let moedas = 0; let feitas = 0;
    const celulares = ['a', 'b', 'c'].map((id) => ({ id, arq: arquivo(), junta: { id, raiz: 'x' }, visto: 0 }));
    const receber = (c) => { if (!nuvem || versao === c.visto) return; const r = juntar(c.arq, nuvem, c.junta, OPC); Object.assign(c, { arq: r.arquivo, junta: r.junta, visto: versao }); };
    const enviar = (c, { perde = false, atropela = null } = {}) => {
      receber(c); atropela?.();
      if (c.visto !== versao) { receber(c); } // o banco recusou: busca de novo
      c.junta.outros ??= {};
      nuvem = structuredClone({ ...c.arq, nuvem: { aparelhos: contasParaEnviar(c.arq, c.junta), trofeus: {} } }); versao += 1;
      if (!perde) c.visto = versao;
    };
    for (let passo = 0; passo < 40; passo++) {
      const c = celulares[sorte(3)]; const acao = sorte(6); const p = c.arq.progresso;
      if (acao <= 2) {
        const g = 10 + sorte(50); xp += g; moedas += 5; feitas += 1;
        c.arq = { ...c.arq, sessoes: [...c.arq.sessoes, sessao(`s${feitas}`, `2027-03-${10 + sorte(10)}`, g)], progresso: { ...p, xp_total: p.xp_total + g, moedas: p.moedas + 5 } };
      } else if (acao === 3) { if (p.moedas >= 4) { moedas -= 1; c.arq = { ...c.arq, progresso: { ...p, moedas: p.moedas - 1 } }; } } else {
        const outro = celulares.find((o) => o !== c);
        enviar(c, { perde: sorte(3) === 0, atropela: sorte(3) === 0 ? () => enviar(outro) : null });
      }
    }
    for (let i = 0; i < 2; i++) celulares.forEach((c) => enviar(c));
    for (const c of celulares) {
      assert.deepEqual([c.arq.progresso.xp_total, c.arq.sessoes.length], [xp, feitas], `semente ${semente}, celular ${c.id}`);
      assert.equal(c.arq.progresso.streak_atual, celulares[0].arq.progresso.streak_atual);
      assert.ok(Math.abs(c.arq.progresso.moedas - moedas) === 0, `moedas ${c.arq.progresso.moedas} x ${moedas}, semente ${semente}`);
    }
  }
});

test('cada celular tem um nome sorteado', () => { assert.match(novoAparelho(), /^[a-z2-9]{10}$/); assert.notEqual(novoAparelho(), novoAparelho()); });
