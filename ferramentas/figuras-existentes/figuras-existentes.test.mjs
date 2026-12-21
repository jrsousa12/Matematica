// Testes de figuras-existentes/: aplicar (ajustes e troca no banco), regras da 9N2.3 e ficha.
import test from 'node:test';
import assert from 'node:assert/strict';
import { aplicarAjustes, trocarNoBanco } from './aplicar.mjs';
import { gerarAjustes } from './regras/9N2.3.mjs';
import { fichaDasFiguras } from './ficha.mjs';

const H = new Set(['9N2.3']);
const mc = (id, enunciado, extra = {}) => ({ id, habilidade: '9N2.3', tipo: 'multipla_escolha', dificuldade: 'facil', contextualizada: true, fonte: { tipo: 'ia' }, uso: 'pratica', ativa: true,
  enunciado, alternativas: ['R$ 1,00', 'R$ 2,00', 'R$ 3,00', 'R$ 4,00'], correta: 'B', explicacao_alternativas: { A: 'a', C: 'c', D: 'd' },
  explicacao_acerto: 'Correto!', explicacao_erro: 'A resposta é B.', ...extra });
const TAB = { molde: 'tabela', dados: { cabecalho: ['A', 'B'], linhas: [['1', '2']] } };

test('aplicarAjustes: só enunciado e figura mudam, o resto fica igual', () => {
  const q = mc('9N2.3_q051', 'Antes.');
  const r = aplicarAjustes([q], [{ id: q.id, enunciado: 'A tabela mostra os dados.', figura: TAB }], H);
  assert.deepEqual(r.problemas, []);
  assert.equal(r.novas[0].enunciado, 'A tabela mostra os dados.');
  assert.deepEqual(r.novas[0].figura, TAB);
  assert.deepEqual({ ...r.novas[0], enunciado: q.enunciado, figura: undefined }, { ...q, figura: undefined });
  assert.equal(q.figura, undefined, 'a questão original não é alterada');
});

test('aplicarAjustes: recusa o que não pode (cada caso diz o porquê)', () => {
  const [a, d, f, i, e] = ['q151', 'q152', 'q153', 'q154', 'q155'].map((n) => `9N2.3_${n}`);
  const qs = [mc(a, 'x'), mc(d, 'x', { ativa: false }), mc(f, 'x', { figura: TAB }), mc(i, 'x', { imagem: { arquivo: 'i.svg' } }), mc(e, 'x')];
  const ok = { enunciado: 'novo', figura: TAB };
  const r = aplicarAjustes(qs, [
    { id: 'nada', ...ok }, { id: a, ...ok }, { id: a, ...ok }, { id: d, ...ok }, { id: f, ...ok }, { id: i, ...ok },
    { id: e, enunciado: 'x', figura: TAB },
  ], H);
  assert.equal(r.novas.length, 1);
  const t = r.problemas.join('\n');
  for (const frag of ['nada: a questão não existe', 'q151: ajuste repetido', 'q152: a questão está desativada', 'q153: a questão já tem figura', 'q154: a questão já tem figura',
    'q155: o enunciado precisa mudar']) assert.match(t, new RegExp(frag));
});

test('aplicarAjustes: figura inválida e enunciado que a conferência recusa', () => {
  const q = mc('9N2.3_q051', 'x');
  const r1 = aplicarAjustes([q], [{ id: q.id, enunciado: 'novo', figura: { molde: 'nao_existe', dados: {} } }], H);
  assert.match(r1.problemas[0], /figura: o molde "nao_existe" não existe/);
  const ruim = mc('9N2.3_q052', 'x', { explicacao_erro: '' });   // a conferência de sempre também vale para a questão nova
  const r2 = aplicarAjustes([ruim], [{ id: ruim.id, enunciado: 'novo', figura: TAB }], H);
  assert.equal(r2.novas.length, 0);
  assert.match(r2.problemas[0], /^9N2\.3_q052: sem "explicacao_erro"/);
});

test('trocarNoBanco: troca pelo mesmo ID, respeita --menos e avisa o que não bate', () => {
  const banco = [mc('1', 'a'), mc('2', 'b'), mc('3', 'c', { figura: TAB })];
  const rasc = [mc('1', 'novo 1', { figura: TAB }), mc('2', 'novo 2', { figura: TAB })];
  const r = trocarNoBanco(banco, rasc, ['2']);
  assert.deepEqual(r.trocadas, ['1']);
  assert.equal(r.banco[0].enunciado, 'novo 1');
  assert.equal(r.banco[1].enunciado, 'b');
  assert.deepEqual(r.problemas, []);
  const r2 = trocarNoBanco(banco, [mc('3', 'x', { figura: TAB }), mc('9', 'y', { figura: TAB })]);
  assert.equal(r2.trocadas.length, 0);
  assert.match(r2.problemas.join('\n'), /3: já tem figura no banco[\s\S]*9: não está no banco/);
});

test('regras 9N2.3: juros simples (com e sem nome, 1 mês, sem capital) e prazo', () => {
  const qs = [
    mc('9N2.3_q051', 'Heitor aplicou R$ 2.000,00 a juros simples de 8% ao mês. Quanto rende de juros em 6 meses?'),
    mc('9N2.3_q172', 'Um capital de R$ 500,00, aplicado a juros simples por 1 mês, rendeu R$ 60,00 de juros. Qual foi a taxa mensal?'),
    mc('9N2.3_q053', 'Uma aplicação a juros simples de 7% ao mês rendeu R$ 1.050,00 de juros em 5 meses. Qual era o capital aplicado?'),
    mc('9N2.3_q054', 'Uma geladeira custa R$ 1.140,00 à vista ou 6 parcelas de R$ 193,00. Quantos reais de juros paga quem compra a prazo?'),
    mc('9N2.3_q055', 'Um tênis custa R$ 200,00 à vista ou R$ 230,00 a prazo. Qual a taxa de juros cobrada sobre o preço à vista?'),
    mc('9N2.3_q161', 'Ana aplicou R$ 100,00 a juros simples de 2% ao mês durante 3 meses e ganhou 5 reais a mais. Quanto rendeu?'),   // número sobrando: sem regra
    mc('9N2.3_q162', 'Quanto é 25% de 80?'),                                                                                           // sem regra
    mc('9N2.3_q163', 'Heitor aplicou R$ 2.000,00 a juros simples de 8% ao mês.'),                                                       // sem pergunta: sem regra
    mc('b10_q04', 'Heitor aplicou R$ 2.000,00 a juros simples de 8% ao mês. Quanto rende de juros em 6 meses?'),                      // migrada: não mexe
    mc('9N2.3_q164', 'Heitor aplicou R$ 2.000,00 a juros simples de 8% ao mês. Quanto rende?', { figura: TAB }),                      // já tem figura
    mc('9N2.3_q165', 'Quanto custa?', { tipo: 'lacuna' }),
  ];
  const { ajustes, sem } = gerarAjustes(qs);
  const por = (id) => ajustes.find((a) => a.id === id);
  assert.deepEqual(sem, ['9N2.3_q161', '9N2.3_q162', '9N2.3_q163']);
  assert.deepEqual(ajustes.map((a) => a.id), ['9N2.3_q051', '9N2.3_q172', '9N2.3_q053', '9N2.3_q054', '9N2.3_q055']);
  assert.match(por('9N2.3_q051').enunciado, /^A tabela mostra a aplicação a juros simples de Heitor\. Quanto rende de juros em 6 meses\?$/);
  assert.deepEqual(por('9N2.3_q051').figura.dados.cabecalho, ['Capital', 'Taxa ao mês']);
  assert.deepEqual(por('9N2.3_q172').figura.dados.linhas, [['R$ 500,00', '1 mês', 'R$ 60,00']]);
  assert.match(por('9N2.3_q053').enunciado, /^A tabela mostra uma aplicação a juros simples\./);
  assert.deepEqual(por('9N2.3_q053').figura.dados.cabecalho, ['Taxa ao mês', 'Tempo', 'Juros']);
  assert.deepEqual(por('9N2.3_q054').figura.dados.linhas, [['À vista', 'R$ 1.140,00'], ['A prazo', '6 × R$ 193,00']]);
  assert.equal(por('9N2.3_q054').figura.dados.titulo, 'Preço da geladeira');
  assert.deepEqual(por('9N2.3_q055').figura.dados.linhas, [['À vista', 'R$ 200,00'], ['A prazo', 'R$ 230,00']]);
  assert.match(por('9N2.3_q055').enunciado, /^A tabela mostra as duas formas de pagar um tênis\./);
  assert.equal(aplicarAjustes(qs, ajustes, H).problemas.length, 0);
});

test('regras 9N2.3: as questões escritas à mão valem para as questões do banco', () => {
  const ids = ['9N2.3_q001', '9N2.3_q052', '9N2.3_q056', '9N2.3_q057', '9N2.3_q061', '9N2.3_q062', '9N2.3_q080', '9N2.3_q084'];
  const { ajustes, sem } = gerarAjustes(ids.map((id) => mc(id, 'texto antigo')));
  assert.deepEqual(sem, []);
  assert.equal(ajustes.length, ids.length);
  assert.equal(aplicarAjustes(ids.map((id) => mc(id, 'texto antigo')), ajustes, H).problemas.length, 0);
});

test('fichaDasFiguras: antes, depois, tabela e gabarito de cada tipo; lista o que ficou sem figura', () => {
  const nums = mc('n', 'Antes n', { tipo: 'numerica', resposta: '42' });
  const vf = mc('v', 'Antes v', { tipo: 'verdadeiro_falso', correta: false });
  const m = mc('m', 'Antes m');
  const novas = [nums, vf, m].map((q) => ({ ...q, enunciado: `Agora ${q.id}`, figura: { molde: 'tabela', dados: { titulo: 'Título', cabecalho: ['A', 'B'], linhas: [['1', '2']] } } }));
  const txt = fichaDasFiguras({ lote: 'figuras-9N2.3', habilidade: '9N2.3', data: '2026-12-21', novas, antes: [nums, vf, m], total: 10, sem: ['9N2.3_q099'] });
  for (const frag of ['3 questões** de 10 ativas', '**Antes:** Antes n', '**Agora:** Agora n', '| A | B |', 'Gabarito (não muda): resposta 42', 'Gabarito (não muda): falso',
    'Gabarito (não muda): B) R$ 2,00', 'Ficaram sem figura', '- 9N2.3_q099']) assert.ok(txt.includes(frag), frag);
  assert.ok(!fichaDasFiguras({ lote: 'l', habilidade: 'h', data: 'd', novas: [], antes: [], total: 0, sem: [] }).includes('Ficaram sem figura'));
});
