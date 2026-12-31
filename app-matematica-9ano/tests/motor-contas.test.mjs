// Contas do dia (A2): modelos de conta, erros reconhecidos e correção. O conferidor daqui refaz as contas por fora do motor.
import test from 'node:test';
import assert from 'node:assert/strict';
import { DEGRAUS, ULTIMO_DEGRAU, contaDe, corrigirConta, novaConta, tiposDoDegrau } from '../js/motor/contas.js';
import { ate, limparErros, erro } from '../js/motor/contas-numeros.js';
import { linhaDoVai, somar } from '../js/motor/contas-colunas.js';
import { sorteioDe } from '../js/motor/embaralhar.js';

const TIPOS = DEGRAUS.flatMap((_, i) => tiposDoDegrau(i + 1));
const errosDe = (id) => Object.fromEntries(contaDe(id).erros.map((e) => [e.resposta, e.codigo]));

// Calculadora independente: "1/2 + 1/3", "(4 + 3) × 5", "−7 − (−3)", "3/4 de 20" viram número
const calcular = (t) => {
  const js = t.replace(/(\d+)\/(\d+)/g, '($1/$2)').replaceAll(' de ', '*').replaceAll(',', '.').replaceAll('−', '-').replaceAll('×', '*').replaceAll('÷', '/').replace(/- *-/g, '- -');
  assert.match(js, /^[\d+\-*/(). ]+$/, `conta com texto estranho: ${t}`);
  return Function(`return (${js})`)();
};
const quase = (a, b) => Math.abs(a - b) < 1e-9;

test('degraus: são 10, na ordem do plano, e todo tipo pertence a um só', () => {
  assert.equal(ULTIMO_DEGRAU, 10);
  assert.deepEqual(DEGRAUS.map((d) => d.nome), ['Somar e subtrair', 'Tabuada', 'Multiplicar', 'Dividir', 'Ordem das operações', 'Decimais: + e −', 'Decimais: × e ÷', 'Frações', 'Sinais: + e −', 'Sinais: × e ÷']);
  assert.equal(new Set(TIPOS).size, TIPOS.length);
});

for (const tipo of TIPOS) {
  test(`${tipo}: 600 contas sorteadas com resposta, passos e erros conferidos por fora`, () => {
    const prox = sorteioDe(`teste-${tipo}`), vistas = new Set();
    for (let i = 0; i < 600; i += 1) {
      const c = novaConta(tipo, prox), onde = `${c.id} (${c.texto})`;
      vistas.add(c.id);
      assert.ok(quase(calcular(c.texto), calcular(c.certa)), `${onde}: resposta ${c.certa}`);
      assert.deepEqual(contaDe(c.id), c, `${onde}: o código remonta a mesma conta`);
      assert.equal(c.ambigua, false, `${onde}: dois erros com o mesmo número`);
      assert.ok(c.erros.length, `${onde}: nenhum erro reconhecido`);
      for (const e of c.erros) assert.deepEqual(corrigirConta(c, e.resposta), { lida: true, certa: false, codigo: e.codigo, titulo: e.titulo, dica: '' }, onde);
      assert.deepEqual(corrigirConta(c, c.certa), { lida: true, certa: true, codigo: '', titulo: '', dica: '' }, onde);
      // Toda igualdade escrita nos passos é verdadeira, e o último passo chega à resposta
      const passos = c.passos.join(' ').replace(/ e 7 × 2 = 14/, '. 7 × 2 = 14');
      for (const [, conta, valor] of passos.matchAll(/((?:[−(]*\d[\d,/)]*)(?: [+−×÷] [−(]*\d[\d,/)]*)+) = (−?\d[\d,/]*\d|−?\d)/g)) assert.ok(quase(calcular(conta), calcular(valor)), `${onde}: passo "${conta} = ${valor}"`);
      assert.ok(tipo === 'tabuada' || c.passos.at(-1).includes(c.certa), `${onde}: o último passo não mostra ${c.certa}`);
      assert.doesNotMatch([c.texto, ...c.passos, ...c.erros.map((e) => e.titulo)].join(' '), /undefined|NaN|null|\d-|-\d/, onde);
      if (c.resolvida) {
        assert.ok(quase(calcular(c.resolvida.res.at(-1)), calcular(c.certa)), `${onde}: conta em pé`);
        assert.ok(quase(calcular(c.resolvida.linhas.join(` ${c.resolvida.sinal} `)), calcular(c.certa)), `${onde}: linhas em pé`);
        assert.deepEqual(c.armada.linhas.map((l) => calcular(l)), c.resolvida.linhas.map((l) => calcular(l)), onde);
      }
    }
    assert.ok(vistas.size > 40, `${tipo}: só ${vistas.size} contas diferentes`);
  });
}

test('somar e subtrair: erros do caderno e passos', () => {
  assert.deepEqual(errosDe('soma:47:38'), { 75: 'sem_vai_um', 715: 'vai_um_escrito', 9: 'trocou_operacao' });
  assert.deepEqual(contaDe('soma:47:38').passos, ['7 + 8 = 15. Escreve 5 e vai 1.', '1 + 4 + 3 = 8. Dá 85.']);
  assert.equal(contaDe('soma:47:38').resolvida.vai, '1 ');
  assert.deepEqual(errosDe('menos:62:28'), { 46: 'trocou_algarismos', 44: 'nao_descontou', 90: 'trocou_operacao' });
  assert.equal(contaDe('menos:63:28').ambigua, true, 'em 63 − 28, o 45 pode vir de dois erros: o sorteio foge dela');
  assert.deepEqual(contaDe('menos:302:147').passos, ['De 2 não dá para tirar 7. Pega 1 dezena: 12 − 7 = 5.', 'O 0 não tem para emprestar: pega 1 centena e fica 9: 9 − 4 = 5.', 'O 3 virou 2: 2 − 1 = 1. Dá 155.']);
});

test('tabuada, multiplicar e dividir: erros e caminhos', () => {
  const t = contaDe('tabuada:7:8');
  assert.equal(corrigirConta(t, '49').titulo, 'Quase! 49 é 7 × 7');
  assert.equal(corrigirConta(t, '54').codigo, 'tabuada_perto');
  assert.deepEqual(t.passos, ['Comece por uma que você sabe: 7 × 7 = 49.', 'Some mais um 7: 49 + 7 = 56.']);
  assert.match(contaDe('tabuada:8:8').passos[1], /= 64/);
  assert.match(contaDe('tabuada:7:7').passos[1], /= 49/);
  assert.deepEqual(errosDe('vezes:24:13'), { 96: 'sem_deslocar', 72: 'so_unidades', 212: 'sem_cruzar', 37: 'trocou_operacao' });
  assert.deepEqual(contaDe('vezes:24:13').resolvida.res, ['72', '240', '312']);
  assert.deepEqual(errosDe('vezes:47:6'), { 242: 'sem_vai_um', 2442: 'vai_um_escrito', 53: 'trocou_operacao' });
  assert.equal(errosDe('dividir:612:6')[12], 'sem_zero');
  assert.deepEqual(contaDe('dividir:612:6').passos, ['6 ÷ 6 = 1.', 'Desce o 1: 1 não dá para dividir por 6. Escreve 0.', 'Desce o 2: 12 ÷ 6 = 2. Dá 102.']);
  assert.equal(errosDe('dividir:72:4')[10], 'resto_esquecido');
});

test('ordem, decimais, frações e sinais: o erro mais comum de cada um', () => {
  assert.deepEqual([errosDe('ordem:mais_vezes:4:3:5'), errosDe('ordem:parenteses:2:3:4'), errosDe('ordem:menos_mais:10:4:3')].map(Object.keys), [['35'], ['14'], ['3']]);
  assert.deepEqual(errosDe('dsoma:2,7:1,5'), { 42: 'sem_virgula', '3,12': 'partes_separadas', '3,2': 'sem_vai_um', '1,2': 'trocou_operacao' });
  assert.equal(errosDe('dsoma:3,5:1,25')['1,6'], 'desalinhou');
  assert.equal(errosDe('dsoma:3,5:1,25')['4,30'], 'desalinhou');
  assert.deepEqual(contaDe('dsoma:4:1,25').armada.linhas, ['4   ', '1,25']);
  assert.equal(errosDe('dmenos:5:1,25')['4,25'], 'sem_completar_zero');
  assert.equal(errosDe('dvezes:0,5:0,3')['1,5'], 'virgula_casas');
  assert.equal(errosDe('dvezes:3,4:10')['3,4'], 'zero_no_fim');
  assert.equal(errosDe('ddividir:3:0,5')['0,6'], 'virgula_casas');
  assert.equal(errosDe('ddividir:3,4:10')['34'], 'virgula_contrario');
  assert.equal(errosDe('fsoma:1/2:1/3')['2/5'], 'juntou_os_de_baixo');
  assert.equal(errosDe('fsoma:1/2:1/3')['1/3'], 'so_trocou_os_de_baixo');
  assert.equal(errosDe('fdividir:1/2:3/4')['3/8'], 'nao_inverteu');
  assert.equal(errosDe('fde:3/4:20')['5'], 'so_dividiu');
  assert.deepEqual(errosDe('sinais:-7:+:3'), { 4: 'sinal_trocado', '−10': 'juntou_errado', 10: 'juntou_errado' });
  assert.equal(errosDe('sinais:-4:-:6')['10'], 'regra_do_vezes');
  assert.equal(errosDe('sinais:6:-:-2')['4'], 'sinal_do_parenteses');
  assert.deepEqual(contaDe('sinais:-5:+:5').passos, ['Você deve 5 e paga 5.', 'Fica sem nada: −5 + 5 = 0.']);
  assert.equal(errosDe('svezes:-4:-6')['−24'], 'sinal_do_vezes');
});

test('correção: escritas equivalentes, milhar, fração sem simplificar, texto que não é número e erro desconhecido', () => {
  const f = contaDe('fsoma:1/6:1/3');
  assert.deepEqual([corrigirConta(f, '3/6'), corrigirConta(f, '0,5').certa], [{ lida: true, certa: true, codigo: '', titulo: '', dica: 'Dá para simplificar: 1/2.' }, true]);
  const m = contaDe('vezes:625:2');
  assert.deepEqual([m.certa, corrigirConta(m, '1.250').certa, corrigirConta(m, ' 1250 ').certa], ['1250', true, true]);
  assert.equal(corrigirConta(contaDe('sinais:-7:+:3'), '-4').certa, true);
  for (const nada of ['', undefined, 'abc', '3/0']) assert.equal(corrigirConta(m, nada).lida, false);
  assert.deepEqual(corrigirConta(m, '999'), { lida: true, certa: false, codigo: '', titulo: '', dica: '' });
  assert.equal(contaDe('raiz:9'), null);
});

test('ajudantes: sorteio com limite, erros repetidos e linha do "vai um" sobre a vírgula', () => {
  let n = 0;
  assert.equal(ate(() => { n += 1; return n; }, () => false), 81);
  assert.deepEqual(limparErros('10', [erro('a', 10, ''), erro('b', 5, ''), erro('b', '5,0', '')]), { erros: [erro('b', 5, '')], ambigua: false });
  assert.equal(linhaDoVai('12,75', somar(1275, 389).vais), ' 1 1 ');
});
