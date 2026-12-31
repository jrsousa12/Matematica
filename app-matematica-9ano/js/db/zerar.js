// Zerar progresso (F1.4): apaga tudo o que é do aluno neste aparelho e volta ao cadastro.
// Fica: o conteúdo (habilidades, questões, lições), o calendário de liberação e os ajustes do aparelho (letra, tema, som).
import { db } from './schema.js';
import { aplicarTema } from './loja-repo.js';

const TABELAS = ['perfil', 'progresso', 'sessoes', 'respostas', 'dominio_bloco', 'dominio_habilidade', 'fila_revisao',
  'revisao', 'revisao_hab', 'badges', 'eventos', 'export_log'];
const CONFIG_QUE_FICA = ['calendario', 'calendario_nuvem', 'migracao_habilidades'];

export async function zerarProgresso() {
  await db.transaction('rw', [...TABELAS.map((t) => db[t]), db.config], async () => {
    await Promise.all(TABELAS.map((t) => db[t].clear()));
    await db.config.where('key').noneOf(CONFIG_QUE_FICA).delete();
    await db.config.put({ key: 'migracao_habilidades', value: true });
  });
  aplicarTema(null);
}
