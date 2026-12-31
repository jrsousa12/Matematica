// Celular compartilhado: a sequência que a tela "Quem vai estudar?" mostra, lida do banco de cada aluno (Dexie de mentira).
import test from 'node:test';
import assert from 'node:assert/strict';
import { hoje, somarDias } from '../js/util/datas.js';

const { sequenciaDoAluno } = await import('../js/db/alunos-resumo.js');
let fechados = 0;
const comBancos = (bancos) => {
  globalThis.Dexie = class {
    static async exists(nome) { if (bancos === null) throw new Error('bloqueado'); return nome in bancos; }
    constructor(nome) { this.dados = bancos[nome]; }
    async open() { return this; }
    table(loja) { return { get: async (chave) => this.dados[loja]?.[chave] }; }
    close() { fechados += 1; }
  };
};
const aluno = (dias, diasAtras) => ({
  perfil: { aluno: { nome: 'Ana' } },
  progresso: { aluno: { streak_atual: dias, ultima_missao_data: somarDias(hoje(), -diasAtras), dias_congelados: [] } }
});

test('mostra a sequência de hoje e fecha o banco', async () => {
  comBancos({ app_matematica_9ano: aluno(6, 1), app_matematica_9ano_a2: aluno(6, 20) });
  assert.equal(await sequenciaDoAluno(1), 6);
  assert.equal(await sequenciaDoAluno(2), 0, 'ficou 20 dias fora: a sequência já quebrou');
  assert.equal(fechados, 2);
});

test('sem banco, sem cadastro ou com o banco bloqueado: null, sem quebrar a tela', async () => {
  comBancos({ app_matematica_9ano: { perfil: {} } });
  assert.equal(await sequenciaDoAluno(1), null, 'banco criado, cadastro não feito');
  assert.equal(await sequenciaDoAluno(3), null, 'não cria banco para quem não existe');
  comBancos(null);
  assert.equal(await sequenciaDoAluno(1), null);
});

test('recesso publicado pelo painel não zera a sequência na lista de alunos', async () => {
  const pausas = [{ de: somarDias(hoje(), -19), ate: somarDias(hoje(), -1) }];
  comBancos({ app_matematica_9ano: { ...aluno(6, 20), config: { calendario: { value: { versao: '2026-01-01' } },
    calendario_nuvem: { value: { publicado_em: new Date().toISOString(), calendario: { pausas } } } } } });
  assert.equal(await sequenciaDoAluno(1), 6);
});
