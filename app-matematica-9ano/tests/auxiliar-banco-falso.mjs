// Banco falso em memoria que imita o pedacinho do Dexie usado pelo app, para testar session-runner e resumos
// sem navegador. Uso: import e chamar instalarBancoFalso() ANTES de importar qualquer modulo de js/db.
import { readFileSync, readdirSync } from 'node:fs';

class Tabela {
  constructor(chave, autoIncremento) { this.chave = chave; this.auto = autoIncremento; this.linhas = new Map(); this.proximo = 1; }
  async get(k) { const r = this.linhas.get(k); return r === undefined ? undefined : structuredClone(r); }
  async put(o) { this.linhas.set(o[this.chave], structuredClone(o)); return o[this.chave]; }
  async add(o) { if (this.auto && o[this.chave] === undefined) o = { ...o, [this.chave]: this.proximo++ }; return this.put(o); }
  async bulkPut(lista) { for (const o of lista) await this.put(o); }
  async delete(k) { this.linhas.delete(k); }
  async clear() { this.linhas.clear(); }
  async toArray() { return [...this.linhas.values()].map((r) => structuredClone(r)); }
  orderBy(campo) {
    const tabela = this;
    return { async toArray() { return (await tabela.toArray()).sort((a, b) => (a[campo] > b[campo] ? 1 : a[campo] < b[campo] ? -1 : 0)); } };
  }
}

class DexieFalso {
  constructor() { this.tabelas = {}; }
  version() {
    return { stores: (spec) => {
      for (const [nome, indices] of Object.entries(spec)) {
        const primeiro = indices.split(',')[0].trim();
        const tabela = new Tabela(primeiro.replace('++', ''), primeiro.startsWith('++'));
        this.tabelas[nome] = tabela; this[nome] = tabela;
      }
    } };
  }
  async transaction(_modo, _tabelas, fn) { return fn(); }
}

export function instalarBancoFalso() { globalThis.Dexie = DexieFalso; }

// Carrega blocos, lições e questões reais do app nas tabelas do banco falso.
export async function carregarConteudo(db) {
  const dir = new URL('../js/data/', import.meta.url);
  const ler = (f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
  const lote = (pre) => readdirSync(dir).filter((f) => f.startsWith(pre)).sort().flatMap(ler);
  const meta = ler('blocos.json');
  await db.blocos.bulkPut(meta.blocos);
  await db.licoes.bulkPut(lote('licoes-lote'));
  await db.questoes.bulkPut(lote('questoes-lote'));
  return { turma: meta.turma };
}
