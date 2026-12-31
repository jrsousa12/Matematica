// Montador do arquivo de exportação no schema 2.0 (ano por habilidades). Formato: materiais/schema-2.0.md.
// Funções puras, sem banco: quem chama lê os dados (o app, na Fase 3; os alunos fictícios, em ferramentas/).
// Hoje o app ainda exporta no 1.0 (snapshot.js); este módulo já fica pronto e testado.

// 2.1 (Etapa 6): igual ao 2.0, com os tipos novos de questão nas respostas. O painel lê 1.0, 2.0 e 2.1.
export const SCHEMA_VERSION_2 = '2.1';
export const VERSOES_2 = ['2.0', '2.1'];
export const MAX_ESCOLHAS_NUMERICA = 5; // na numérica, guarda as 5 respostas mais dadas e junta o resto em "outras"

const PREFERENCIAS = { letra_grande: false, alto_contraste: false, leitura_voz: false, trilha_adaptada: false };
const LIBERACAO = { origem: null, calendario_versao: null, codigos: [], habilidades: [] };
const CAMPOS_PROGRESSO = [
  'xp_total', 'nivel', 'moedas', 'streak_atual', 'streak_recorde', 'freezes_usados_semana',
  'semana_ref', 'ultima_missao_data', 'habilidade_atual'
];

// Tira campos internos do banco (a chave "key" do Dexie).
function limpar(registro) {
  const { key: _key, ...resto } = registro;
  return resto;
}

// Desafio do bimestre (P6c, opcional): { codigo, bimestre, tentativas: [{ acertos, total, dia }] }.
const limparDesafio = (d) => ({ codigo: d.codigo, bimestre: d.bimestre, tentativas: d.tentativas.map(({ acertos, total, dia }) => ({ acertos, total, dia })) });

const escolher = (obj, campos) => Object.fromEntries(campos.map((c) => [c, obj[c] ?? null]));

// dados: { quando, meta, perfil, progresso, liberacao, preferencias, sessoes, respostas,
//          resumo, dominio, revisao, badges, log, loja }. Listas ausentes viram listas vazias.
// desafios (P6c, opcional): lista de desafios do aluno; some do arquivo quando vazia.
// selos (opcional): rodadas perfeitas e datas dos selos por área, para a troca de celular; o painel ignora.
// loja (V6.7, opcional): estoque e temas comprados, para voltarem na troca de celular; o painel ignora.
// bau (opcional): cartas e acessórios que saíram do baú, para a troca de celular; some quando não há nenhum.
// feitos (opcional): lições lidas, jogos usados, dias completos e questões que saíram do caderno, para as conquistas; o painel ignora.
// abertas (F10.4, opcional): [{ atividade, texto, enviada_em }], o que o aluno enviou nas atividades de escrever; o rascunho não vai.
// olimpiadas (opcional): { certas, temas, simulados }, o resumo das olimpíadas (motor/olimpiadas-envio.js).
// avisos (opcional): [{ questao_id, motivo, em }], os erros que o aluno avisou (motor/avisos.js).
// contas (A4, opcional): o treino das "Contas do dia" (motor/contas-treino.js), para o painel e para a troca de celular.
// acabamentos (opcional): acabamento escolhido em cada figurinha e carta; some quando o aluno não escolheu nenhum.
export function montarSnapshot2(dados) {
  const { quando, meta = {}, perfil, progresso, log = {} } = dados;
  const lista = (nome) => (dados[nome] || []).map(limpar);
  return {
    schema_version: SCHEMA_VERSION_2,
    exported_at: quando,
    app_version: meta.app_version || '2.0.0',
    content_version: meta.content_version || null,
    turma_codigo: perfil.turma_codigo,
    perfil: { nome: perfil.nome, ra: perfil.ra, criado_em: perfil.criado_em ?? null },
    progresso: escolher(progresso, CAMPOS_PROGRESSO),
    liberacao: { ...LIBERACAO, ...(dados.liberacao || {}) },
    preferencias: { ...PREFERENCIAS, ...(dados.preferencias || {}) },
    sessoes: lista('sessoes'),
    respostas: lista('respostas'),
    resumo_respostas: lista('resumo'),
    dominio_habilidade: lista('dominio'),
    revisao: lista('revisao'),
    badges: lista('badges').filter((b) => b.conquistada !== false),
    export_log: { ultima_exportacao: quando, total_exportacoes: (log.total_exportacoes || 0) + 1 },
    ...(dados.loja ? { loja: dados.loja } : {}),
    ...(dados.desafios?.length ? { desafios: dados.desafios.map(limparDesafio) } : {}),
    ...(dados.abertas?.length ? { abertas: dados.abertas } : {}),
    ...(dados.avisos?.length ? { avisos: dados.avisos } : {}),
    ...(dados.olimpiadas ? { olimpiadas: dados.olimpiadas } : {}),
    ...(dados.contas ? { contas: dados.contas } : {}),
    ...(dados.selos ? { selos: dados.selos } : {}),
    ...(dados.bau?.cartas.length || dados.bau?.acessorios.length ? { bau: dados.bau } : {}),
    ...(Object.keys(dados.acabamentos || {}).length ? { acabamentos: dados.acabamentos } : {}),
    ...(Object.values(dados.feitos || {}).some((l) => l.length) ? { feitos: dados.feitos } : {})
  };
}

// Na numérica, junta o que passar das 5 respostas mais dadas em "outras" (seção 6 do schema).
function limitarEscolhas(escolhas) {
  const { outras = 0, ...resto } = escolhas;
  const ordem = Object.entries(resto).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]));
  const fica = Object.fromEntries(ordem.slice(0, MAX_ESCOLHAS_NUMERICA));
  const sobra = outras + ordem.slice(MAX_ESCOLHAS_NUMERICA).reduce((t, [, n]) => t + n, 0);
  return sobra ? { ...fica, outras: sobra } : fica;
}

// Ao encerrar um bimestre: as respostas dele viram uma linha por questão, somadas ao resumo que já existia.
// respostas: só as do bimestre que fecha (quem chama separa pelas datas). Resposta sem letra (null) conta
// em "vezes" e "acertos", mas não em "escolhas". Devolve a lista nova, sem mudar a anterior.
export function resumirRespostas(respostas, bimestre, anterior = []) {
  const linhas = new Map(anterior.map((l) => [`${l.questao_id}|${l.bimestre}`, { ...l, escolhas: { ...l.escolhas } }]));
  const numericas = new Set();
  for (const r of respostas) {
    const chave = `${r.questao_id}|${bimestre}`;
    if (!linhas.has(chave)) {
      linhas.set(chave, { questao_id: r.questao_id, habilidade: r.habilidade, bimestre, vezes: 0, acertos: 0, escolhas: {} });
    }
    const l = linhas.get(chave);
    l.vezes += 1;
    if (r.correta) l.acertos += 1;
    if (r.resposta != null) l.escolhas[r.resposta] = (l.escolhas[r.resposta] || 0) + 1;
    if (r.tipo === 'numerica') numericas.add(chave);
  }
  for (const chave of numericas) linhas.get(chave).escolhas = limitarEscolhas(linhas.get(chave).escolhas);
  return [...linhas.values()].sort((a, b) => a.bimestre - b.bimestre || a.questao_id.localeCompare(b.questao_id));
}
