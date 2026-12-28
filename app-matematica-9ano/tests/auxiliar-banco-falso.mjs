// Banco falso em memoria que imita o pedacinho do Dexie usado pelo app, para testar sessao.js, sessao-fim.js e resumos
// sem navegador. Uso: import e chamar instalarBancoFalso() ANTES de importar qualquer modulo de js/db.
import { readFileSync, readdirSync } from 'node:fs';

class Tabela {
  constructor(chave, autoIncremento) { this.chave = chave; this.auto = autoIncremento; this.linhas = new Map(); this.proximo = 1; }
  chaveDe(o) { return this.chave.startsWith('[') ? this.chave.slice(1, -1).split('+').map((c) => o[c]).join('|') : o[this.chave]; } // [ra+id]
  async get(k) { const r = this.linhas.get(Array.isArray(k) ? k.join('|') : k); // [ra, id]
    return r === undefined ? undefined : structuredClone(r); }
  async put(o) { this.linhas.set(this.chaveDe(o), structuredClone(o)); return this.chaveDe(o); }
  async add(o) { if (this.auto && o[this.chave] === undefined) o = { ...o, [this.chave]: this.proximo++ }; return this.put(o); }
  async bulkPut(lista) { for (const o of lista) await this.put(o); }
  async delete(k) { this.linhas.delete(k); }
  async clear() { this.linhas.clear(); }
  async count() { return this.linhas.size; }
  async toArray() { return [...this.linhas.values()].map((r) => structuredClone(r)); }
  where(campo) {
    const tabela = this;
    const iguais = (v) => [...tabela.linhas].filter(([, r]) => r[campo] === v);
    return { equals: (v) => ({ async count() { return iguais(v).length; }, async toArray() { return iguais(v).map(([, r]) => structuredClone(r)); },
      async primaryKeys() { return iguais(v).map(([k]) => k); },
      async delete() { iguais(v).forEach(([k]) => tabela.linhas.delete(k)); } }),
    noneOf: (lista) => ({ async delete() {
      for (const [k, r] of tabela.linhas) if (!lista.includes(r[campo])) tabela.linhas.delete(k);
    } }) };
  }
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
        if (indices === null) { delete this.tabelas[nome]; delete this[nome]; continue; } // Dexie: null apaga a tabela
        const primeiro = indices.split(',')[0].trim();
        const tabela = new Tabela(primeiro.replace('++', ''), primeiro.startsWith('++'));
        this.tabelas[nome] = tabela; this[nome] = tabela;
      }
      return { upgrade: () => ({}) }; // a conversão entre versões fica para os testes no navegador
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

// Carrega o conteúdo 2027 (habilidades, questões e lições por habilidade) e um calendário com o 1º bimestre aberto.
export async function carregarConteudo2027(db, desde = '2027-01-01') {
  const dir = new URL('../js/data/2027/', import.meta.url);
  const ler = (f) => JSON.parse(readFileSync(new URL(f, dir), 'utf8'));
  const indice = ler('indice.json');
  await db.habilidades.bulkPut(indice.habilidades);
  for (const b of indice.bimestres.filter((x) => x.questoes + x.licoes > 0)) {
    const p = ler(b.arquivo);
    await db.questoes_hab.bulkPut(p.questoes);
    await db.licoes_hab.bulkPut(p.licoes);
  }
  await db.meta.put({ key: 'content_version_2027', value: indice.content_version });
  const abertas = indice.habilidades.filter((h) => h.bimestre === 1).map((h) => ({ codigo: h.codigo, desde }));
  await db.config.put({ key: 'calendario', value: { versao: desde, habilidades: abertas } });
  return indice;
}
