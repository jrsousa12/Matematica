// Definicao das stores IndexedDB (Dexie carregado globalmente via vendor/dexie.min.js).
// Stores em portugues, conforme contrato de dados (secao 4.1 da especificacao).
import { EM_TESTE } from '../util/ambiente.js';

/* global Dexie */

export const db = new Dexie(EM_TESTE ? 'app_matematica_9ano_teste' : 'app_matematica_9ano'); // tester: banco próprio

db.version(1).stores({
  // Conteudo (estatico / versionado)
  meta: 'key',
  blocos: 'id, ordem',
  questoes: 'id, bloco_id, dificuldade',
  licoes: 'bloco_id',

  // Progresso (mutavel / exportavel). Registros unicos usam key = "aluno".
  perfil: 'key',
  progresso: 'key',
  sessoes: 'id, data, tipo, bloco_id',
  respostas: 'id, sessao_id, questao_id, bloco_id, respondida_em',
  dominio_bloco: 'bloco_id',
  fila_revisao: 'questao_id, bloco_id, proxima_revisao',
  badges: 'id',
  eventos: '++id, tipo, data',

  // Sistema
  export_log: 'key',
  config: 'key'
});

// Versão 2 (Fase 3, ano por habilidades): só soma tabelas; as da versão 1 continuam iguais enquanto as telas
// novas não ficam prontas. Conteúdo 2027 em tabelas próprias (os IDs b01_q01... existem nos dois formatos).
db.version(2).stores({
  habilidades: 'codigo, bimestre, ordem',
  questoes_hab: 'id, habilidade, dificuldade, tipo',
  licoes_hab: 'id, habilidade',
  respostas: 'id, sessao_id, questao_id, bloco_id, habilidade, respondida_em',
  dominio_habilidade: 'habilidade',
  revisao: 'questao_id, habilidade, proxima'
});

// Versão 3 (Fase 3): fila de revisão por item (questão ou habilidade), no formato do schema 2.0.
// A tabela "revisao" da versão 2 (chave questao_id) fica sem uso: a chave primária não pode mudar.
db.version(3).stores({
  revisao_hab: 'item, habilidade, proxima'
});

export const CHAVE_ALUNO = 'aluno';

export const CONFIG_PADRAO = {
  lembrete_exportacao_dias: 7,
  freeze_automatico: true,
  sessao_atual: null,
  desafio_data: null,
  codigos_liberacao: [],      // [{ codigo, em }] digitados pelo aluno
  diagnostica_feita: {},      // { bimestre: data }
  trofeus_bimestre: {},       // { bimestre: data }
  preferencias: {}
};

export function progressoInicial() {
  return {
    key: CHAVE_ALUNO,
    xp_total: 0,
    nivel: 1,
    moedas: 0,
    streak_atual: 0,
    streak_recorde: 0,
    ultima_missao_data: null,
    freezes_usados_semana: 0,
    semana_ref: null,
    dias_congelados: [],
    habilidade_atual: null,
    sequencia_acertos: 0
  };
}
