import test from 'node:test';
import assert from 'node:assert/strict';
import { sortearBau, bausDoDia, podeAbrir, marcarAberto, aplicarPremio, pendentes, TABELA, TROCA, PEQUENOS_POR_DIA } from '../js/motor/bau.js';

const faltam = { cartas: ['euclides', 'hipatia', 'souza'], acessorios: ['bone', 'capa'], escudos: 0 };
const dias = Array.from({ length: 28 }, (_, i) => `2027-02-${String(i + 1).padStart(2, '0')}`);

test('mesmo dia, mesmo aluno e mesmo baú dão o mesmo prêmio; outro baú ou outro aluno podem mudar', () => {
  const a = sortearBau('grande', { dia: '2027-03-01', semente: 'ra-1', faltam });
  assert.deepEqual(sortearBau('grande', { dia: '2027-03-01', semente: 'ra-1', faltam }), a);
  const variados = new Set(dias.map((dia) => JSON.stringify(sortearBau('grande', { dia, semente: 'ra-1', faltam }))));
  assert.ok(variados.size > 10);
  const p1 = sortearBau('pequeno', { dia: '2027-03-01', semente: 'ra-1', chave: 'pequeno-1', faltam });
  const outros = ['pequeno-2', 'pequeno-3'].map((chave) => sortearBau('pequeno', { dia: '2027-03-01', semente: 'ra-1', chave, faltam }));
  const alunos = ['ra-2', 'ra-3', 'ra-4'].map((semente) => sortearBau('pequeno', { dia: '2027-03-01', semente, chave: 'pequeno-1', faltam }));
  assert.ok([...outros, ...alunos].some((p) => p.moedas !== p1.moedas));
  assert.throws(() => sortearBau('medio', { dia: '2027-03-01' }), /Baú desconhecido/);
});

test('moedas na faixa de cada baú; o grande traz carta, escudo, acessório ou +25 moedas (sem figurinha); o pequeno quase sempre só moedas', () => {
  const tipos = { pequeno: new Set(), grande: new Set() };
  let pequenoSoMoedas = 0;
  for (const dia of dias) {
    for (const semente of ['a', 'b', 'c', 'd']) {
      for (const tipo of ['pequeno', 'grande']) {
        const p = sortearBau(tipo, { dia, semente, faltam });
        const [min, max] = TABELA[tipo].moedas;
        const extra = tipo === 'grande' && !p.item ? TROCA : 0;
        assert.ok(p.moedas >= min + extra && p.moedas <= max + extra, `${tipo} ${p.moedas}`);
        assert.equal(p.trocado, false);
        tipos[tipo].add(p.item?.tipo || (extra ? 'moedas' : 'nada'));
        if (tipo === 'pequeno' && !p.item) pequenoSoMoedas += 1;
        if (p.item?.tipo === 'acessorio') assert.ok(tipo === 'grande' && faltam.acessorios.includes(p.item.id));
        if (p.item?.tipo === 'carta') assert.ok(faltam.cartas.includes(p.item.id));
      }
    }
  }
  assert.deepEqual([...tipos.grande].sort(), ['acessorio', 'carta', 'escudo', 'moedas']);
  assert.ok(![...tipos.pequeno].includes('figurinha'));
  assert.ok(tipos.pequeno.has('nada') && tipos.pequeno.size > 1);
  assert.ok(pequenoSoMoedas > 112 * 0.6, `pequeno só moedas em ${pequenoSoMoedas} de 112`);
});

test('acessório: 1 em cada 10 baús grandes; com os 8 ganhos, vira moedas', () => {
  let n = 0;
  for (let i = 0; i < 4000; i += 1) if (sortearBau('grande', { dia: '2027-03-01', semente: `s${i}`, faltam }).item?.tipo === 'acessorio') n += 1;
  assert.ok(n > 320 && n < 480, `${n} em 4000`);
  const todos = { ...faltam, acessorios: [] };
  const antes = Array.from({ length: 200 }, (_, i) => ({ dia: '2027-03-01', semente: `s${i}` })).filter((o) => sortearBau('grande', { ...o, faltam }).item?.tipo === 'acessorio');
  assert.ok(antes.length > 0);
  for (const o of antes) { const p = sortearBau('grande', { ...o, faltam: todos }); assert.equal(p.item, null); assert.equal(p.trocado, true); assert.ok(p.moedas >= 20 + TROCA); }
});

test('sem carta para tirar e com escudos no máximo, o item vira moedas (sem repetir)', () => {
  const nada = { cartas: [], escudos: 3 };
  for (const dia of dias) {
    const p = sortearBau('grande', { dia, semente: 'x', faltam: nada });
    assert.equal(p.item, null);
    const [min, max] = TABELA.grande.moedas;
    assert.ok(p.moedas >= min + TROCA && p.moedas <= max + TROCA);
  }
  // Sem "faltam", também não quebra (tudo vira moedas, menos o escudo, que tem espaço).
  const semDados = dias.map((dia) => sortearBau('grande', { dia }));
  assert.ok(semDados.every((p) => p.item === null || p.item.tipo === 'escudo'));
});

test('baús do dia: até 3 pequenos e um grande, só com as 3 missões cumpridas; outro dia zera', () => {
  let b = bausDoDia(null, '2027-03-01');
  assert.deepEqual(b, { dia: '2027-03-01', pequenos: 0, grande: false });
  for (let i = 1; i <= PEQUENOS_POR_DIA; i += 1) {
    assert.deepEqual(podeAbrir(b, 'pequeno'), { ok: true, chave: `pequeno-${i}` });
    b = marcarAberto(b, 'pequeno');
  }
  assert.deepEqual(podeAbrir(b, 'pequeno'), { ok: false, chave: null });
  assert.deepEqual(podeAbrir(b, 'grande'), { ok: false, chave: null });
  assert.deepEqual(podeAbrir(b, 'grande', { todasCumpridas: true }), { ok: true, chave: 'grande' });
  b = marcarAberto(b, 'grande');
  assert.deepEqual(podeAbrir(b, 'grande', { todasCumpridas: true }), { ok: false, chave: null });
  assert.deepEqual(podeAbrir(b, 'outro', { todasCumpridas: true }), { ok: false, chave: null });
  assert.equal(bausDoDia(b, '2027-03-01'), b);
  assert.deepEqual(bausDoDia(b, '2027-03-02'), { dia: '2027-03-02', pequenos: 0, grande: false });
});

test('baús pendentes: um pequeno por missão da trilha (até 3) e o grande com as missões cumpridas', () => {
  const b = bausDoDia(null, '2027-03-01');
  assert.deepEqual(pendentes(b), []);
  assert.deepEqual(pendentes(b, { trilhas: 1 }), ['pequeno']);
  assert.deepEqual(pendentes(b, { trilhas: 5, todas: true }), ['pequeno', 'pequeno', 'pequeno', 'grande']);
  const aberto = marcarAberto(marcarAberto(b, 'pequeno'), 'grande');
  assert.deepEqual(pendentes(aberto, { trilhas: 1, todas: true }), []);
  assert.deepEqual(pendentes(aberto, { trilhas: 2, todas: true }), ['pequeno']);
});

test('aplicar o prêmio: soma moedas, guarda o escudo até o máximo e devolve a carta', () => {
  const r1 = aplicarPremio({ moedas: 12, item: { tipo: 'escudo' } }, { moedas: 40, xp: 9 }, { protecoes: 1 });
  assert.deepEqual(r1.progresso, { moedas: 52, xp: 9 });
  assert.equal(r1.loja.protecoes, 2);
  assert.equal(r1.ganhou, null);
  assert.equal(aplicarPremio({ moedas: 1, item: { tipo: 'escudo' } }, {}, { protecoes: 3 }).loja.protecoes, 3);
  const r2 = aplicarPremio({ moedas: 30, item: { tipo: 'carta', id: 'hipatia' } });
  assert.deepEqual(r2.ganhou, { tipo: 'carta', id: 'hipatia' });
  assert.equal(r2.progresso.moedas, 30);
  assert.equal(r2.loja.protecoes, 0);
  assert.equal(aplicarPremio({ moedas: 5, item: null }, { moedas: 1 }).ganhou, null);
});
