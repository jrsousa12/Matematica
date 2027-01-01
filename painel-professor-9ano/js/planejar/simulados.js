// Simulados montados pelo professor (Fase 5, partes 5d e 5e). Funções puras, sem banco nem tela.
// O código sai das MESMAS funções do app (js/compartilhado/motor/codigo-simulado.js, cópia idêntica):
// mesmo código + mesmo conteúdo = a mesma prova no painel e em todo celular.

import { respostaCerta } from '../compartilhado/motor/avaliar.js';
import {
  criarCodigoSimulado, lerCodigoSimulado, mascaraDe, habilidadesDoBimestre, habilidadesDoCodigo, montarSimuladoCodigo, MAX_SEMENTE
} from '../compartilhado/motor/codigo-simulado.js';

export { QUANTIDADES } from '../compartilhado/motor/codigo-simulado.js';

const ativa = (q) => q.ativa !== false && q.uso !== 'diagnostica';

// Habilidades de um bimestre, na ordem do ano, dizendo quantas questões cada uma tem para simulado.
export function opcoesDoBimestre(conteudo, bimestre) {
  const titulo = new Map(conteudo.habilidades.map((h) => [h.codigo, h.titulo]));
  return habilidadesDoBimestre(conteudo.habilidades, bimestre).map((codigo) => ({
    codigo, titulo: titulo.get(codigo) ?? '',
    questoes: conteudo.questoes.filter((q) => ativa(q) && q.habilidade === codigo).length
  }));
}

export const sementeAleatoria = (rand = Math.random) => Math.floor(rand() * (MAX_SEMENTE + 1));

// Registro do simulado guardado no painel (tabela "simulados").
export function novoSimulado({ nome, bimestre, escolhidas, quantidade, semente, conteudo, agora }) {
  const mascara = mascaraDe(conteudo.habilidades, bimestre, escolhidas);
  const codigo = criarCodigoSimulado({ bimestre, mascara, quantidade, semente });
  return {
    codigo, nome: String(nome || '').trim() || `Simulado do ${bimestre}º bimestre`, criado_em: agora,
    bimestre, habilidades: habilidadesDoCodigo(lerCodigoSimulado(codigo), conteudo.habilidades).codigos,
    quantidade, semente, content_version: conteudo.content_version
  };
}

// A prova de um código, com o texto de cada questão: [{ n, questao, habilidade, nivel }] ou null.
export function provaDoCodigo(conteudo, codigo) {
  const prova = montarSimuladoCodigo(conteudo, codigo);
  if (!prova) return null;
  const porId = new Map(conteudo.questoes.map((q) => [q.id, q]));
  return { ...prova, questoes: prova.itens.map((it, i) => ({ n: i + 1, ...it, questao: porId.get(it.questao_id) })) };
}

// Resultados por simulado: junta as sessões "simulado_codigo" dos alunos pelo código.
// salvos: registros da tabela "simulados". Código que o painel não gerou vira "Simulado sem nome".
export function resultadosSimulados(itens, salvos, { tipo = 'simulado_codigo', ler = lerCodigoSimulado, semNome = 'Simulado sem nome', primeira = false } = {}) {
  const normalizar = (codigo) => {
    const lido = ler(codigo);
    return lido.valido ? lido.codigo : String(codigo ?? '');
  };
  const porCodigo = new Map(salvos.map((s) => [s.codigo, { ...s, conhecido: true, alunos: [] }]));
  for (const item of itens) {
    const ultimas = new Map();
    for (const s of item.sessoes) {
      if (s.tipo !== tipo || !s.codigo) continue;
      const c = normalizar(s.codigo);
      const antes = ultimas.get(c);
      if (!antes || (primeira ? String(s.data) < String(antes.data) : String(s.data) > String(antes.data))) ultimas.set(c, s);
    }
    for (const [c, s] of ultimas) {
      if (!porCodigo.has(c)) porCodigo.set(c, { codigo: c, nome: semNome, criado_em: null, conhecido: false, alunos: [] });
      const porHabilidade = {};
      for (const r of item.respostas.filter((x) => x.sessao_id === s.id)) {
        const h = (porHabilidade[r.habilidade] ??= { acertos: 0, total: 0 });
        h.total += 1;
        if (r.correta) h.acertos += 1;
      }
      porCodigo.get(c).alunos.push({ ra: item.aluno.ra, nome: item.aluno.nome, data: s.data, acertos: s.acertos, total: s.total, porHabilidade });
    }
  }
  return [...porCodigo.values()].map((sim) => {
    const alunos = sim.alunos.sort((a, b) => a.nome.localeCompare(b.nome, 'pt-BR'));
    const soma = new Map();
    for (const a of alunos) {
      for (const [h, v] of Object.entries(a.porHabilidade)) {
        const t = soma.get(h) ?? { acertos: 0, total: 0 };
        soma.set(h, { acertos: t.acertos + v.acertos, total: t.total + v.total });
      }
    }
    const acertos = alunos.reduce((t, a) => t + a.acertos, 0);
    const total = alunos.reduce((t, a) => t + a.total, 0);
    return {
      ...sim, alunos, media: total ? Math.round((100 * acertos) / total) : null,
      porHabilidade: [...soma].map(([codigo, v]) => ({ codigo, ...v, percentual: Math.round((100 * v.acertos) / v.total) }))
        .sort((a, b) => a.codigo.localeCompare(b.codigo))
    };
  }).sort((a, b) => String(b.criado_em ?? '').localeCompare(String(a.criado_em ?? '')));
}

// Gabarito para a folha impressa (F12.2): "1) C", "2) 3/4", "3) Falso", na ordem da prova.
export function gabaritoDaProva(prova) {
  return prova.questoes.map((q, i) => {
    const x = q.questao;
    if (!x) return `${i + 1}) ?`;
    const certa = respostaCerta(x);
    return `${i + 1}) ${certa}`;
  });
}
