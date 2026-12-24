// Testes do detalhe do aluno (função pura). Rodar: cd painel-professor-9ano && node --test
import test from 'node:test';
import assert from 'node:assert/strict';
import { montarDetalhe } from '../js/analytics/detalhe-aluno.js';

const item = {
  aluno: { ra: '1', nome: 'Ana', turma_codigo: '9A-2026' },
  progresso: { xp_total: 10 },
  export_log: { total_exportacoes: 2 },
  sessoes: Array.from({ length: 12 }, (_, i) => ({ id: `s${i}`, tipo: i === 0 ? 'simulado_codigo' : 'missao', codigo: i === 0 ? 'S-AAAA-BBBB' : undefined, data: `2026-03-${String(i + 1).padStart(2, '0')}T10:00:00-03:00`, habilidades: ['9N1.5'], acertos: 3, total: 5, xp_ganho: 40 })),
  respostas: [{ tempo_seg: 10 }, { tempo_seg: 21 }, {}],
  dominio_habilidade: [
    { habilidade: '9N2.1', ultimas: [{ correta: true }, { correta: true }, { correta: true }, { correta: false }], total: 4, acertos_total: 3, situacao: 'pratica' },
    { habilidade: '9N1.5', ultimas: [{ correta: false }], total: 1, acertos_total: 0, situacao: 'reforco' }
  ],
  resumo_respostas: [],
  badges: [{ id: 'primeiro_passo', conquistada: true }, { id: 'streak_3', conquistada: false }]
};
const calc = { risco: { nivel: 'ok', motivos: [] }, faixa: 'alta', sessoesPorSemana: 3, acerto: 80, ultimaExportacao: '2026-03-19', diasSemExportar: 1 };

const HABILIDADES = [
  { codigo: '9N2.1', titulo: 'Problemas', bimestre: 1, ordem: 2 },
  { codigo: '9N1.5', titulo: 'Operações', bimestre: 1, ordem: 1 },
  { codigo: '9N1.1', titulo: 'Sem dados', bimestre: 1, ordem: 3 }
];

test('detalhe: só as habilidades com dados, na ordem do ano, com percentual das últimas 10', () => {
  const d = montarDetalhe(item, calc, HABILIDADES);
  assert.deepEqual(d.habilidades.map((h) => h.codigo), ['9N1.5', '9N2.1']);
  assert.equal(d.habilidades[1].percentual, 75);
  assert.equal(d.habilidades[1].titulo, 'Problemas');
  assert.equal(d.habilidades[0].situacao, 'reforco');
});

test('detalhe: 10 sessões mais recentes primeiro, tipos em português', () => {
  const d = montarDetalhe(item, calc);
  assert.equal(d.recentes.length, 10);
  assert.ok(d.recentes[0].data.startsWith('2026-03-12'));
  const simulado = montarDetalhe({ ...item, sessoes: [item.sessoes[0]] }, calc).recentes[0];
  assert.equal(simulado.tipo, 'Simulado com código');
  assert.equal(simulado.codigo, 'S-AAAA-BBBB');
  assert.equal(simulado.habilidades, '9N1.5');
});

test('detalhe: 15 badges, só os conquistados marcados; tempo médio ignora vazios', () => {
  const d = montarDetalhe(item, calc);
  assert.equal(d.badges.length, 15);
  assert.deepEqual(d.badges.filter((b) => b.conquistada).map((b) => b.id), ['primeiro_passo']);
  assert.equal(d.tempoMedio, 16);
  assert.equal(montarDetalhe({ ...item, respostas: [] }, calc).tempoMedio, null);
});

test('detalhe: trilha adaptada vem das preferências do arquivo; sem o campo, desligada', () => {
  assert.equal(montarDetalhe(item, calc).trilhaAdaptada, false);
  assert.equal(montarDetalhe({ ...item, liberacao: { preferencias: { trilha_adaptada: true } } }, calc).trilhaAdaptada, true);
});

test('ficha: o botão gera o código T- que liga ou desliga', async () => {
  const { htmlTrilhaAdaptada, mostrarCodigoTrilha } = await import('../js/ui/trilha-adaptada.js');
  const { lerCodigoTrilha } = await import('../js/compartilhado/motor/trilha-adaptada.js');
  assert.match(htmlTrilhaAdaptada(true), /ligada<\/strong>[\s\S]*data-trilha="desligar"/);
  assert.match(htmlTrilhaAdaptada(false), /desligada<\/strong>[\s\S]*data-trilha="ligar"/);
  for (const acao of ['ligar', 'desligar']) {
    const saida = { innerHTML: '' };
    mostrarCodigoTrilha({ dataset: { trilha: acao }, parentElement: { querySelector: () => saida } });
    const lido = lerCodigoTrilha(saida.innerHTML.match(/T-\w{4}/)[0]);
    assert.equal(lido.valido && lido.ligar, acao === 'ligar');
  }
});
