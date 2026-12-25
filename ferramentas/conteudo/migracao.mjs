// Conversão do conteúdo antigo (js/data/, blocos 1 a 10) para o formato 2027 (Fase 1, parte 1c). Funções puras, testadas em conteudo.test.mjs.
// O encaixe questão -> habilidade vem da tabela "Proposta por habilidade" de materiais/encaixe-questoes.md (validada em 09/12/2026).
// O script que grava os arquivos é ferramentas/migrar-2027.mjs.

// Lições antigas: cada uma vai, sem cópia, para a habilidade onde está a maior parte das questões do bloco (decisão de 09/12/2026).
export const LICAO_DO_BLOCO = { 1: '9N1.5', 2: '9N1.5', 3: '9N1.5', 4: '9N1.5', 5: '9N1.5', 6: '9N1.8', 7: '9N1.5', 8: '9N1.5', 9: '9N1.5', 10: '9N2.3' };

const dois = (n) => String(n).padStart(2, '0');

// "b06: 04; b10: 01 a 04, 06 a 15" -> ["b06_q04", "b10_q01", ..., "b10_q15"]
export function lerListaQuestoes(celula) {
  const ids = [];
  for (const parte of celula.split(';').map((s) => s.trim()).filter(Boolean)) {
    const m = parte.match(/^b(\d{2}):\s*(.+)$/);
    if (!m) throw new Error(`trecho do encaixe ilegível: "${parte}"`);
    for (const item of m[2].split(',').map((s) => s.trim())) {
      const faixa = item.match(/^(\d{2})(?:\s*a\s*(\d{2}))?$/);
      if (!faixa) throw new Error(`número de questão ilegível: "${item}" em "${parte}"`);
      const ini = Number(faixa[1]), fim = Number(faixa[2] ?? faixa[1]);
      for (let n = ini; n <= fim; n += 1) ids.push(`b${m[1]}_q${dois(n)}`);
    }
  }
  return ids;
}

// Texto de encaixe-questoes.md -> Map(id antigo -> habilidade). Erro se uma questão aparecer em duas habilidades.
export function lerEncaixe(markdown) {
  const mapa = new Map();
  const inicio = markdown.indexOf('## Proposta por habilidade');
  if (inicio < 0) throw new Error('encaixe-questoes.md sem a seção "Proposta por habilidade"');
  for (const linha of markdown.slice(inicio).split('\n')) {
    const m = linha.match(/^\|\s*(9[NAGME][12]\.\d+)\s[^|]*\|\s*(\d+)\s*\|\s*(.+?)\s*\|\s*$/);
    if (!m) continue;
    const ids = lerListaQuestoes(m[3]);
    if (ids.length !== Number(m[2])) throw new Error(`${m[1]}: a tabela diz ${m[2]} questões, mas a lista tem ${ids.length}`);
    for (const id of ids) {
      if (mapa.has(id)) throw new Error(`${id} aparece em ${mapa.get(id)} e em ${m[1]}`);
      mapa.set(id, m[1]);
    }
  }
  return mapa;
}

// Ajustes feitos só no formato 2027, reaplicados a cada migração (sem eles, rodar a migração de novo apagaria a mudança).
// Parte 1e (decisão do encaixe, item 1): b06_q01 e b06_q05 ficam em 9N1.7 e ganham figura; o enunciado passa a citar a figura.
export const AJUSTES = {
  b06_q01: {
    enunciado: 'Uma barra de chocolate foi dividida em 8 pedaços iguais, e Marina comeu os 3 pedaços pintados na figura. Que fração representa a parte que sobrou da barra?',
    figura: { molde: 'fracao_barra', dados: { partes: 8, pintadas: 3 }, descricao: 'Barra de chocolate dividida em 8 pedaços iguais, com 3 pedaços pintados (os que Marina comeu).' },
  },
  b06_q05: {
    enunciado: 'Em uma semana de 7 dias, choveu em 2 dias, pintados na figura. Qual fração representa os dias da semana em que choveu?',
    figura: { molde: 'fracao_barra', dados: { partes: 7, pintadas: 2 }, descricao: 'Barra dividida em 7 partes iguais (os dias da semana), com 2 partes pintadas (os dias de chuva).' },
  },
};

// Questão antiga (bloco_id, habilidade_saeb) -> questão 2027. Texto, alternativas, gabarito e explicações não mudam,
// salvo o que estiver em AJUSTES (enunciado e figura).
export function converterQuestao(q, habilidade, ajustes = AJUSTES) {
  const ajuste = ajustes[q.id] ?? {};
  const nova = {
    id: q.id, habilidade, tipo: q.tipo, dificuldade: q.dificuldade, contextualizada: q.contextualizada,
    uso: 'pratica', ativa: q.ativa,
    fonte: { tipo: 'autoral', referencia: `app 2026, bloco ${q.bloco_id} (descritor antigo ${q.habilidade_saeb})` },
    enunciado: ajuste.enunciado ?? q.enunciado,
  };
  const figura = ajuste.figura ?? q.figura;
  if (figura) nova.figura = figura;
  nova.alternativas = q.alternativas;
  nova.correta = q.correta;
  nova.explicacao_acerto = q.explicacao_acerto;
  nova.explicacao_erro = q.explicacao_erro;
  nova.explicacao_alternativas = q.explicacao_alternativas;
  return nova;
}

// Lição antiga (parágrafos + exemplos) -> lição provisória em telas: cada parágrafo vira tela de texto, cada exemplo, tela de exemplo.
export function converterLicao(l) {
  return {
    id: `b${dois(l.bloco_id)}`,
    habilidade: LICAO_DO_BLOCO[l.bloco_id],
    titulo: l.titulo,
    provisoria: true,
    telas: [
      ...l.paragrafos.map((texto) => ({ tipo: 'texto', texto })),
      ...l.exemplos.map((e) => ({ tipo: 'exemplo', titulo: e.titulo, enunciado: e.enunciado, passos: e.passos })),
    ],
  };
}

// Junta as migradas (IDs bNN_qNN) com as que já estavam no arquivo e não vieram da migração (ex.: as novas 9N1.5_q001).
// Rodar de novo não duplica nada: as antigas são sempre substituídas pela conversão do dia.
// Vale para lições também (antiga = /^b\d{2}$/).
export function juntar(migradas, existentes = [], antiga = /^b\d{2}_q\d{2}$/) {
  const ordem = (a, b) => (a.id < b.id ? -1 : 1);
  // Campo que entrou depois no item migrado (ex.: "leia_mais" das lições) não pode sumir ao migrar de novo.
  const porId = new Map(existentes.map((e) => [e.id, e]));
  const comExtras = migradas.map((m) => {
    const velho = porId.get(m.id);
    // Figura posta depois numa questão antiga (aprovar-figuras.mjs) fica, com o enunciado feito para ela.
    if (velho?.figura && !m.figura && velho.enunciado) return { ...m, enunciado: velho.enunciado, contextualizada: velho.contextualizada, figura: velho.figura };
    const extras = Object.entries(velho || {}).filter(([k]) => !(k in m));
    const junto = extras.length ? { ...m, ...Object.fromEntries(extras) } : m;
    // Figura posta depois numa tela da lição (figura-em-licao.mjs) fica, enquanto o texto da tela for o mesmo.
    if (!junto.telas || !velho?.telas) return junto;
    return { ...junto, telas: junto.telas.map((t, i) => (velho.telas[i]?.figura && velho.telas[i].texto === t.texto ? { ...t, figura: velho.telas[i].figura } : t)) };
  });
  return comExtras.sort(ordem).concat(existentes.filter((q) => !antiga.test(q.id)));
}
