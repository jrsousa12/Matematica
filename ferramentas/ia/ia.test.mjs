// Testes do pedido para a IA e do recebimento da resposta. Rodar: cd ferramentas && node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { distribuicao, repartir, montarPedido } from './pedido.mjs';
import { extrairLista, proximoNumero, conferirConta, processarLote } from './receber.mjs';
import { montarCodigos, tabelaCodigos, conferirCodigos, codigoQuestao, cotaImagem } from './codigos.mjs';
import { fichaDoLote } from './ficha.mjs';

const ME = (o = {}) => ({ tipo: 'multipla_escolha', dificuldade: 'facil', contextualizada: false, enunciado: 'Quanto é 3 + 4?',
  alternativas: ['6', '7', '8', '12'], correta: 'B', explicacao_alternativas: { A: 'a', C: 'c', D: 'd' },
  explicacao_acerto: 'Correto!', explicacao_erro: 'Some.', conta: '3 + 4', ...o });
const ctx = (extra = {}) => ({ habilidade: '9N1.5', lote: 't', data: '2026-12-11', idsExistentes: ['9N1.5_q001', 'b01_q01'],
  enunciadosExistentes: [], habilidades: new Set(['9N1.5']), ...extra });

test('repartir soma sempre N e distribuicao fecha as contas', () => {
  for (const n of [3, 10, 20, 37]) {
    const d = distribuicao(n);
    assert.equal(Object.values(d.tipos).reduce((a, b) => a + b), n);
    assert.equal(Object.values(d.dificuldades).reduce((a, b) => a + b), n);
    assert.equal(Object.values(d.letras).reduce((a, b) => a + b), d.tipos.multipla_escolha);
    assert.equal(d.verdadeiras + d.falsas, d.tipos.verdadeiro_falso);
  }
  assert.deepEqual(distribuicao(50).dificuldades, { facil: 25, media: 15, dificil: 10 }, 'lote de 50: 25 fáceis, 15 médias, 10 difíceis');
  assert.deepEqual(distribuicao(20).dificuldades, { facil: 10, media: 6, dificil: 4 });
  assert.deepEqual(repartir(4, { a: 1, b: 1, c: 1, d: 1 }), { a: 1, b: 1, c: 1, d: 1 });
});

test('o pedido traz habilidade, distribuição e enunciados existentes', () => {
  const t = montarPedido({ habilidade: { codigo: '9N1.5', texto: 'Calcular.' }, quantidade: 20, existentes: ['Quanto é 2 + 2?'] });
  for (const parte of ['9N1.5', 'exatamente 20 questões', 'múltipla escolha: 12', '- Quanto é 2 + 2?', '"conta"', 'fáceis: 10', 'Decimal com vírgula', 'nada de "2/8"', 'y é norte e sul']) assert.ok(t.includes(parte), parte);
});

test('extrairLista aceita texto em volta, cerca de código, vírgula sobrando e aspas curvas', () => {
  assert.equal(extrairLista('Claro! ```json\n[{"a":1},]\n``` Pronto.').lista.length, 1);
  assert.ok(extrairLista('Claro! [{"a":1}] ok').avisos.length >= 1);
  assert.equal(extrairLista('[{“a”:1}]').lista[0].a, 1);
  assert.ok(extrairLista('sem json').erro);
  assert.ok(extrairLista('[{"a":').erro);
});

test('proximoNumero começa em 051 e segue o maior ID da habilidade', () => {
  assert.equal(proximoNumero('9N1.5', ['9N1.5_q001', 'b01_q01']), 51);
  assert.equal(proximoNumero('9N1.5', ['9N1.5_q051', '9N1.5_q052', '9N2.3_q090']), 53);
});

test('conferirConta: porcentagem aceita a conta que dá o número da porcentagem ou a fração', () => {
  const q = { tipo: 'multipla_escolha', alternativas: ['30%', '70%', '75%', '80%'], correta: 'C' };
  assert.equal(conferirConta(q, '(30 ÷ 40) × 100'), null);   // dá 75, número da porcentagem
  assert.equal(conferirConta(q, '30 ÷ 40'), null);            // dá 3/4, a fração
  assert.match(conferirConta(q, '(30 ÷ 40) × 90').problema, /não dá/);
});

test('conferirConta: confere, recusa conta errada, avisa sem conta', () => {
  assert.equal(conferirConta({ tipo: 'multipla_escolha', alternativas: ['6', '7', '8', '9'], correta: 'B' }, '3 + 4'), null);
  assert.match(conferirConta({ tipo: 'multipla_escolha', alternativas: ['6', '7', '8', '9'], correta: 'C' }, '3 + 4').problema, /não dá/);
  assert.equal(conferirConta({ tipo: 'numerica', resposta: '-1/4' }, '-3/4 + 1/2'), null);
  assert.ok(conferirConta({ tipo: 'numerica', resposta: '0,5' }, '1/2') === null);
  assert.ok(conferirConta({ tipo: 'numerica', resposta: '5' }).aviso);
  assert.ok(conferirConta({ tipo: 'numerica', resposta: '5' }, 'abc').problema);
  assert.equal(conferirConta({ tipo: 'verdadeiro_falso', correta: true }), null);
});

test('processarLote completa os campos, numera e recusa o que está errado', () => {
  const r = processarLote([ME(), ME({ enunciado: 'Quanto é 5 + 4?', correta: 'A' }), ME(), { tipo: 'x' }], ctx());
  assert.equal(r.aceitas.length, 1);
  assert.equal(r.aceitas[0].id, '9N1.5_q051');
  assert.equal(r.aceitas[0].fonte.tipo, 'ia');
  assert.equal(r.aceitas[0].conta, '3 + 4');   // a conta fica na questão (o publicar retira)
  assert.equal(r.recusadas.length, 3);
  assert.match(r.recusadas[0].problemas.join(), /conta/);
  assert.match(r.recusadas[1].problemas.join(), /enunciado igual/);
});

test('processarLote recusa enunciado que já existe no banco', () => {
  const r = processarLote([ME()], ctx({ enunciadosExistentes: ['Quanto é 3 + 4?|null|'] }));
  assert.equal(r.aceitas.length, 0);
});

// ---- Etapa 6: tipos novos no pedido e na recepção ----
import { MODELO_NOVOS, SO_NOVOS, TIPOS_NOVOS_PEDIDO } from './pedido-tipos-novos.mjs';

test('pedido com --tipos-novos: ~30% dos tipos novos, regras e modelo no texto; sem a opção, nada muda', () => {
  const d = distribuicao(20, true);
  assert.equal(Object.values(d.tipos).reduce((a, b) => a + b, 0), 20);
  assert.ok(TIPOS_NOVOS_PEDIDO.every((t) => d.tipos[t] >= 1));
  assert.equal(Object.values(d.letras).reduce((a, b) => a + b, 0), d.tipos.multipla_escolha + d.tipos.lacuna + d.tipos.predicao);
  assert.equal(distribuicao(20).tipos.lacuna, undefined);
  const hab = { codigo: '9N1.5', texto: 'Calcular.' };
  const com = montarPedido({ habilidade: hab, quantidade: 20, tiposNovos: true });
  assert.match(com, /## Tipos novos/);
  assert.match(com, /"tipo": "analise_erro"/);
  assert.match(com, /análise do erro: 1/);
  assert.doesNotMatch(montarPedido({ habilidade: hab, quantidade: 20 }), /Tipos novos/);
});

test('pedido só de tipos novos: 2 de cada, sem múltipla escolha, numérica nem V/F, e metade com imagem', () => {
  const d = distribuicao(12, SO_NOVOS);
  TIPOS_NOVOS_PEDIDO.forEach((t) => assert.equal(d.tipos[t], 2, t));
  assert.equal(d.tipos.multipla_escolha + d.tipos.numerica + d.tipos.verdadeiro_falso, 0);
  assert.deepEqual(d.letras, { A: 1, B: 1, C: 1, D: 1 });
  assert.deepEqual(d.dificuldades, { facil: 7, media: 3, dificil: 2 });
  const codigos = montarCodigos({ habilidade: '9N1.7', quantidade: 12, numero: 6, tiposNovos: SO_NOVOS });
  assert.ok(codigos.every((c) => TIPOS_NOVOS_PEDIDO.includes(c.tipo)));
  assert.equal(codigos.filter((c) => c.imagem).length, 6);
  const t = montarPedido({ habilidade: { codigo: '9N1.7', texto: 'Ler.' }, quantidade: 12, tiposNovos: SO_NOVOS, codigos });
  assert.doesNotMatch(t, /"tipo": "(multipla_escolha|numerica|verdadeiro_falso)"|erros_previstos|Verdadeiro ou falso|V\/F|undefined|: 0;/);
  assert.equal(t.split('"tipo": "ordenar"').length, 2, 'o modelo aparece uma vez só');
  assert.match(t, /nas questões de lacuna e predição: A: 1; B: 1/);
  assert.match(t, /dois itens nunca têm o mesmo valor/);
});

test('o modelo de tipos novos do pedido é um JSON que o receptor aceita (cada tipo passa nos conferidores)', () => {
  const lista = JSON.parse(MODELO_NOVOS);
  assert.deepEqual(lista.map((q) => q.tipo), TIPOS_NOVOS_PEDIDO);
  const habilidades = new Set(['9N1.5']);
  const r = processarLote(lista.map((q) => ({ ...q, contextualizada: false })), { habilidade: '9N1.5', lote: 't', data: '2026-12-13', idsExistentes: [], enunciadosExistentes: [], habilidades });
  assert.deepEqual(r.recusadas.map((x) => x.problemas), []);
  assert.equal(r.aceitas.length, 6);
});

test('recepção: a conta do cálculo guiado vale para o último passo; conta errada recusa', () => {
  const habilidades = new Set(['9N1.5']);
  const base = JSON.parse(MODELO_NOVOS).find((q) => q.tipo === 'calculo_guiado');
  const r = processarLote([base, { ...base, enunciado: 'Outra.', conta: '(7 + 1) / 2' }], { habilidade: '9N1.5', lote: 't', data: '2026-12-13', idsExistentes: [], enunciadosExistentes: [], habilidades });
  assert.equal(r.aceitas.length, 1);
  assert.match(r.recusadas[0].problemas.join(' '), /não dá a resposta/);
});

test('ficha do lote mostra numérica (resposta, forma e erros previstos), V/F e tipo novo', async () => {
  const { fichaDoLote } = await import('./ficha.mjs');
  const base = { dificuldade: 'facil', explicacao_acerto: 'Certo.', explicacao_erro: 'Reveja.' };
  const aceitas = [
    { ...base, id: 'n1', tipo: 'numerica', enunciado: 'Quanto é 1/2 + 1/4?', resposta: '3/4', forma: 'fracao_irredutivel', erros_previstos: [{ resposta: '2/6', motivo: 'Somou em cima e embaixo.' }] },
    { ...base, id: 'v1', tipo: 'verdadeiro_falso', enunciado: '7 é primo.', correta: true },
    { ...base, id: 'o1', tipo: 'ordenar', enunciado: 'Ordene.', itens: ['1', '2'], correta: ['1', '2'] },
  ];
  const texto = fichaDoLote({ lote: 'x', habilidade: '9N1.5', data: 'hoje', total: 3, avisosExtracao: [], aceitas, recusadas: [], avisos: [], avisosLote: [], limpar: (t) => t });
  assert.match(texto, /Resposta: 3\/4 \(fracao_irredutivel\)/);
  assert.match(texto, /Erro previsto 2\/6: Somou em cima e embaixo\./);
  assert.match(texto, /Gabarito: verdadeiro/);
  assert.match(texto, /Ordem certa: 1 → 2/);
});

// ---- Fase 6, passo 6.1b: códigos por questão (decisão A) ----

test('montarCodigos: 50 questões = 25 fáceis, 15 médias, 10 difíceis; metade com imagem, mais nas difíceis e médias', () => {
  const g = montarCodigos({ habilidade: '9N1.7', quantidade: 50 });
  assert.equal(g.length, 50);
  assert.deepEqual(g.map((s) => s.codigo).slice(0, 2), ['9N1.7-L1-01', '9N1.7-L1-02']);
  assert.equal(new Set(g.map((s) => s.codigo)).size, 50);
  const conta = (campo, lista = g) => lista.reduce((o, s) => ({ ...o, [s[campo]]: (o[s[campo]] ?? 0) + 1 }), {});
  assert.deepEqual(conta('dificuldade'), { facil: 25, media: 15, dificil: 10 });
  assert.deepEqual(conta('dificuldade', g.filter((s) => s.imagem)), { facil: 5, media: 11, dificil: 9 }, '25 com imagem: 9 difíceis, 11 médias, 5 fáceis');
  assert.deepEqual(cotaImagem({ facil: 3, media: 1, dificil: 0 }), { facil: 1, media: 1, dificil: 0 });
  assert.deepEqual(cotaImagem({ facil: 0, media: 0, dificil: 10 }), { facil: 0, media: 0, dificil: 9 }, 'sem fáceis, nada sobra para elas');
  const letras = g.filter((s) => typeof s.correta === 'string').map((s) => s.correta);
  assert.equal(letras.length, conta('tipo').multipla_escolha);
  assert.ok(new Set(letras).size >= 3, 'a letra certa varia');
  g.filter((s) => s.tipo === 'verdadeiro_falso').forEach((s) => assert.equal(typeof s.correta, 'boolean'));
  g.filter((s) => s.tipo === 'numerica').forEach((s) => assert.equal(s.correta, null));
  assert.deepEqual(montarCodigos({ habilidade: '9N1.7', quantidade: 50 }), g, 'mesma entrada, mesma tabela');
  assert.equal(montarCodigos({ habilidade: '9N1.7', quantidade: 15, numero: 3 })[4].codigo, '9N1.7-L3-05');
  assert.equal(montarCodigos({ habilidade: '9M1.1', quantidade: 4 }).filter((s) => s.imagem).length, 2);
  const novos = montarCodigos({ habilidade: '9N1.7', quantidade: 20, tiposNovos: true });
  assert.ok(novos.some((s) => s.tipo === 'lacuna' || s.tipo === 'predicao' || s.tipo === 'ordenar'), 'tipos novos entram');
  assert.equal(codigoQuestao('9N1.7', 2, 7), '9N1.7-L2-07');
});

test('tabelaCodigos mostra o que cada código pede e o pedido leva a tabela e as regras da imagem', () => {
  const specs = [{ codigo: 'X-L1-01', tipo: 'multipla_escolha', dificuldade: 'media', correta: 'C', imagem: true },
    { codigo: 'X-L1-02', tipo: 'verdadeiro_falso', dificuldade: 'facil', correta: true, imagem: false },
    { codigo: 'X-L1-03', tipo: 'verdadeiro_falso', dificuldade: 'dificil', correta: false, imagem: false },
    { codigo: 'X-L1-04', tipo: 'numerica', dificuldade: 'facil', correta: null, imagem: false }];
  const t = tabelaCodigos(specs);
  assert.match(t, /\| X-L1-01 \| múltipla escolha \| média \| C \| com imagem \|/);
  assert.match(t, /\| X-L1-02 \| verdadeiro ou falso \| fácil \| verdadeira \| sem imagem \|/);
  assert.match(t, /\| X-L1-03 \| .* \| difícil \| falsa \|/);
  assert.match(t, /\| X-L1-04 \| numérica \| fácil \| sem letra \|/);
  const pedido = montarPedido({ habilidade: { codigo: '9G1.1', texto: 'Medir.' }, quantidade: 4, codigos: specs });
  for (const parte of ['Códigos das questões', 'X-L1-01', 'SVG', '`X-L1-01.svg`', 'viewBox', 'Proibido', 'único que você acrescenta']) assert.ok(pedido.includes(parte), parte);
  assert.ok(!montarPedido({ habilidade: { codigo: '9G1.1', texto: 'Medir.' }, quantidade: 4 }).includes('Códigos das questões'), 'sem códigos, o pedido é o de antes');
  assert.ok(montarPedido({ habilidade: { codigo: '9G1.1', texto: 'Medir.' }, quantidade: 4, codigos: [{ ...specs[1] }] }).includes('`X-L1-02.svg`'), 'sem código com imagem, usa o primeiro');
});

test('conferirCodigos: diferença do pedido, código repetido, fora do pedido e faltando viram AVISO', () => {
  const specs = [{ codigo: 'X-L1-01', tipo: 'multipla_escolha', dificuldade: 'media', correta: 'C', imagem: true },
    { codigo: 'X-L1-02', tipo: 'verdadeiro_falso', dificuldade: 'facil', correta: true, imagem: false },
    { codigo: 'X-L1-03', tipo: 'numerica', dificuldade: 'facil', correta: null, imagem: false },
    { codigo: 'X-L1-04', tipo: 'numerica', dificuldade: 'dificil', correta: null, imagem: false }];
  const certa = { codigo: 'X-L1-01', tipo: 'multipla_escolha', dificuldade: 'media', correta: 'C', imagem: {} };
  assert.deepEqual(conferirCodigos(specs.slice(0, 1), [certa]), { avisosLote: [], avisosPorPos: {} });
  const r = conferirCodigos(specs, [
    { ...certa, tipo: 'numerica', dificuldade: 'facil', correta: 'B', imagem: undefined },   // 1: tudo diferente
    { codigo: 'X-L1-02', tipo: 'verdadeiro_falso', dificuldade: 'facil', correta: false, imagem: { descricao: 'x' } },   // 2: V/F e imagem a mais
    { tipo: 'numerica' },                                                                       // 3: sem código
    { codigo: 'X-L9-99' },                                                                      // 4: fora do pedido
    { codigo: 'X-L1-03', tipo: 'coisa', dificuldade: 'coisa' },                                 // 5: tipo e dificuldade desconhecidos
    { codigo: 'X-L1-03', tipo: 'numerica', dificuldade: 'facil' },                              // 6: repetido
    null,
  ]);
  assert.deepEqual(r.avisosPorPos[1], ['o pedido era múltipla escolha; veio numérica', 'o pedido era dificuldade média; veio fácil', 'o pedido era resposta certa C; veio B', 'o pedido era com imagem; veio sem']);
  assert.deepEqual(r.avisosPorPos[2], ['o pedido era resposta certa verdadeira; veio falsa', 'o pedido era sem imagem; veio com']);
  assert.match(r.avisosPorPos[3][0], /sem "codigo"/);
  assert.match(r.avisosPorPos[4][0], /X-L9-99 não estava no pedido/);
  assert.match(r.avisosPorPos[5][0], /veio coisa/);
  assert.deepEqual(r.avisosLote, ['código X-L1-03 repetido (questões #5 e #6)', 'faltou o código X-L1-04 (numérica, difícil)']);
  assert.match(conferirCodigos(specs, [{ codigo: 'X-L1-02', tipo: 'verdadeiro_falso', dificuldade: 'facil' }]).avisosPorPos[1][0], /veio sem letra/);
});

test('processarLote: "codigo" sai da questão, a posição liga imagem e questão, avisos e problemas de fora entram', () => {
  const itens = [ME({ codigo: 'X-L1-01' }), ME({ codigo: 'X-L1-02', enunciado: 'Quanto é 5 + 4?', alternativas: ['7', '8', '9', '10'], correta: 'C', explicacao_alternativas: { A: 'a', B: 'b', D: 'd' }, conta: '5 + 4' }),
    ME({ codigo: 'X-L1-03', enunciado: 'Quanto é 6 + 4?', alternativas: ['7', '8', '9', '10'], correta: 'D', explicacao_alternativas: { A: 'a', B: 'b', C: 'c' }, conta: '6 + 4' })];
  const r = processarLote(itens, ctx({ problemasPorPos: { 2: ['imagem pedida, mas falta'] }, avisosPorPos: { 3: ['aviso de fora'] } }));
  assert.deepEqual(r.aceitas.map((q) => q.id), ['9N1.5_q051', '9N1.5_q052']);
  assert.deepEqual(r.posAceitas, [1, 3]);
  assert.deepEqual(r.codigos, { '9N1.5_q051': 'X-L1-01', '9N1.5_q052': 'X-L1-03' });
  assert.ok(r.aceitas.every((q) => q.codigo === undefined && q.conta), 'o código sai; a conta fica');
  assert.deepEqual(r.recusadas.map((x) => [x.pos, x.codigo, x.problemas]), [[2, 'X-L1-02', ['imagem pedida, mas falta']]]);
  assert.deepEqual(r.avisos, { '9N1.5_q052': ['aviso de fora'] });
});

test('a ficha mostra o código ao lado do id e da recusada', () => {
  const q = { id: '9N1.5_q051', tipo: 'verdadeiro_falso', dificuldade: 'facil', correta: true, enunciado: 'Afirmação.', explicacao_acerto: 'a', explicacao_erro: 'b' };
  const ficha = fichaDoLote({ lote: 'l', habilidade: '9N1.5', data: 'hoje', total: 2, avisosExtracao: [], aceitas: [q], avisos: {}, avisosLote: [],
    recusadas: [{ pos: 2, codigo: 'X-L1-02', q: { tipo: 'numerica' }, problemas: ['p'] }, { pos: 3, q: {}, problemas: ['p'] }], limpar: (t) => t, codigos: { [q.id]: 'X-L1-01' } });
  assert.match(ficha, /### 9N1\.5_q051 \(código X-L1-01\) · /);
  assert.match(ficha, /- #2 \(código X-L1-02\) \(numerica\): p/);
  assert.match(ficha, /- #3 \(\?\): p/);
});
