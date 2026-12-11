import test from 'node:test';
import assert from 'node:assert/strict';
import {
  criarCodigoSimulado, lerCodigoSimulado, mascaraDe, habilidadesDoCodigo, montarSimuladoCodigo, QUANTIDADES
} from '../js/motor/codigo-simulado.js';

const HABS = [
  { codigo: 'A', bimestre: 1, ordem: 1 }, { codigo: 'B', bimestre: 1, ordem: 2 }, { codigo: 'C', bimestre: 1, ordem: 3 },
  { codigo: 'D', bimestre: 2, ordem: 1 }
];
const DIFS = ['facil', 'media', 'dificil'];
const questoes = (hab, n, extra = {}) => Array.from({ length: n }, (_, i) => ({
  id: `${hab}_q${String(i + 1).padStart(2, '0')}`, habilidade: hab, dificuldade: DIFS[i % 3], uso: 'pratica', ativa: true, ...extra
}));
const CONTEUDO = { habilidades: HABS, questoes: [...questoes('A', 15), ...questoes('B', 15), ...questoes('C', 15), ...questoes('D', 15)] };

test('criar e ler: ida e volta em todos os bimestres, quantidades e sementes extremas', () => {
  for (const bimestre of [1, 2, 3, 4]) {
    for (const quantidade of QUANTIDADES) {
      for (const [mascara, semente] of [[1, 0], [2 ** 17 - 1, 1023], [0b10101, 517]]) {
        const codigo = criarCodigoSimulado({ bimestre, mascara, quantidade, semente });
        assert.match(codigo, /^S-[2-9A-HJ-NP-Z]{4}-[2-9A-HJ-NP-Z]{4}$/);
        assert.deepEqual(lerCodigoSimulado(codigo), { valido: true, codigo, bimestre, mascara, quantidade, semente });
      }
    }
  }
});

test('ler: aceita minúsculas, espaços e sem tracinhos', () => {
  const codigo = criarCodigoSimulado({ bimestre: 1, mascara: 5, quantidade: 10, semente: 42 });
  const sem = codigo.replace(/-/g, '').toLowerCase();
  assert.equal(lerCodigoSimulado(sem).codigo, codigo);
  assert.equal(lerCodigoSimulado(` ${sem.slice(1, 5)} ${sem.slice(5)} `).codigo, codigo);
});

test('ler: recusa erro de digitação, tamanho errado e símbolos fora do alfabeto', () => {
  const codigo = criarCodigoSimulado({ bimestre: 2, mascara: 3, quantidade: 20, semente: 7 });
  let recusados = 0, total = 0;
  for (let i = 2; i < codigo.length; i++) {
    if (codigo[i] === '-') continue;
    const troca = codigo[i] === 'Z' ? 'Y' : 'Z';
    total += 1;
    if (!lerCodigoSimulado(codigo.slice(0, i) + troca + codigo.slice(i + 1)).valido) recusados += 1;
  }
  assert.ok(recusados >= total - 1, `recusou só ${recusados} de ${total}`);
  assert.equal(lerCodigoSimulado('S-ABCD').valido, false);
  assert.equal(lerCodigoSimulado('S-0000-1111').valido, false);
  assert.equal(lerCodigoSimulado('L-2345').valido, false);
  assert.equal(lerCodigoSimulado('').valido, false);
});

test('criar: recusa dados fora das regras', () => {
  assert.throws(() => criarCodigoSimulado({ bimestre: 5, mascara: 1, quantidade: 10, semente: 1 }));
  assert.throws(() => criarCodigoSimulado({ bimestre: 1, mascara: 0, quantidade: 10, semente: 1 }));
  assert.throws(() => criarCodigoSimulado({ bimestre: 1, mascara: 1, quantidade: 12, semente: 1 }));
  assert.throws(() => criarCodigoSimulado({ bimestre: 1, mascara: 1, quantidade: 10, semente: 1024 }));
  assert.throws(() => mascaraDe(HABS, 1, ['D']));
});

test('máscara e habilidades do código, na ordem do ano', () => {
  const lido = lerCodigoSimulado(criarCodigoSimulado({ bimestre: 1, mascara: mascaraDe(HABS, 1, ['C', 'A']), quantidade: 10, semente: 3 }));
  assert.deepEqual(habilidadesDoCodigo(lido, HABS), { codigos: ['A', 'C'], faltando: 0 });
  const grande = lerCodigoSimulado(criarCodigoSimulado({ bimestre: 1, mascara: 0b1001, quantidade: 10, semente: 3 }));
  assert.deepEqual(habilidadesDoCodigo(grande, HABS), { codigos: ['A'], faltando: 1 });
});

test('prova: quantidade certa, só as habilidades do código, fácil → difícil, sem repetir', () => {
  const codigo = criarCodigoSimulado({ bimestre: 1, mascara: mascaraDe(HABS, 1, ['A', 'B', 'C']), quantidade: 20, semente: 99 });
  const p = montarSimuladoCodigo(CONTEUDO, codigo);
  assert.equal(p.itens.length, 20);
  assert.equal(new Set(p.itens.map((i) => i.questao_id)).size, 20);
  assert.ok(p.itens.every((i) => ['A', 'B', 'C'].includes(i.habilidade) && i.origem === 'simulado'));
  const niveis = p.itens.map((i) => i.nivel);
  assert.deepEqual(niveis, [...niveis].sort((a, b) => a - b));
  assert.equal(p.codigo, codigo);
  assert.equal(p.aviso, null);
});

test('prova igual em todo celular: não depende da ordem do conteúdo nem do histórico', () => {
  const codigo = criarCodigoSimulado({ bimestre: 1, mascara: 0b111, quantidade: 15, semente: 321 });
  const a = montarSimuladoCodigo(CONTEUDO, codigo).itens.map((i) => i.questao_id);
  const invertido = { ...CONTEUDO, questoes: [...CONTEUDO.questoes].reverse(), dominio: [{ habilidade: 'A', situacao: 'dominada' }],
    respostas: [{ questao_id: 'A_q01', correta: true, respondida_em: '2027-03-01', origem: 'missao' }] };
  const b = montarSimuladoCodigo(invertido, codigo).itens.map((i) => i.questao_id);
  assert.deepEqual(a, b);
  const outra = criarCodigoSimulado({ bimestre: 1, mascara: 0b111, quantidade: 15, semente: 322 });
  assert.notDeepEqual(montarSimuladoCodigo(CONTEUDO, outra).itens.map((i) => i.questao_id), a);
});

test('prova: diagnóstica nunca entra; habilidade desconhecida (conteúdo velho) gera aviso', () => {
  const conteudo = { habilidades: HABS, questoes: [...questoes('A', 10), ...questoes('B', 10, { uso: 'diagnostica' })] };
  const codigo = criarCodigoSimulado({ bimestre: 1, mascara: 0b11, quantidade: 10, semente: 5 });
  const p = montarSimuladoCodigo(conteudo, codigo);
  assert.ok(p.itens.every((i) => i.habilidade === 'A'));
  assert.deepEqual([p.faltando, p.semQuestao, p.aviso], [0, 1, null]);
  const velho = montarSimuladoCodigo(conteudo, criarCodigoSimulado({ bimestre: 1, mascara: 0b1001, quantidade: 10, semente: 5 }));
  assert.equal(velho.faltando, 1);
  assert.match(velho.aviso, /Atualize o app/);
  assert.equal(montarSimuladoCodigo(conteudo, 'S-XXXX-XXXX'), null);
});
