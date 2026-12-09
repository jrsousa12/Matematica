// Motor gerador da Revisão 7º ano: cria as questões novas a partir dos modelos de ferramentas/gerador/ (regra, juros, prob).
// Uso (na raiz do repositório): node revisao-setimo-ano/ferramentas/gerar-questoes.mjs
// Saída: revisao-setimo-ano/js/dados/questoes-geradas.js (não editar à mão). Depois rodar conferir-revisao.mjs.
// A semente é fixa: rodar de novo gera as mesmas questões. Para trocar todas de um tema, mude a semente em TEMAS.
// Por tema: 12 múltipla, 16 V/F (meio a meio), 12 numéricas e 4 de associar; os níveis 1, 2 e 3 se revezam.
import { writeFileSync } from 'node:fs';
import { semente, escolher, limpar, valido, montar } from './gerador/base.mjs';
import * as regra from './gerador/regra.mjs';
import * as juros from './gerador/juros.mjs';
import * as prob from './gerador/prob.mjs';
import { AUTORAIS } from '../js/dados/questoes.js';

const TEMAS = { regra: ['r', regra, 7101], juros: ['j', juros, 7202], prob: ['p', prob, 7303] };
const COTA = { multipla: 12, vf: 16, numero: 12, associar: 4 };
const chaveQ = (q) => q.enunciado + (q.pares ? JSON.stringify(q.pares) : '');

function sortearQuestao(r, mod, tipo, k, vistos) {
  const nivel = (k % 3) + 1;
  const modelos = mod.MODELOS.filter((m) => m.nivel === nivel && m.tipos.includes(tipo));
  for (let tentativa = 0; tentativa < 5000; tentativa++) {
    let q;
    if (tipo === 'associar') q = mod.associar(r, nivel);
    else {
      const m = escolher(r, modelos).criar(r);
      if (!m) continue;
      m.nivel = nivel;
      if (!valido(limpar(m))) continue;
      q = montar(m, tipo, k % 2 === 0, Math.floor(k / 2));
    }
    if (!vistos.has(chaveQ(q))) return q;
  }
  throw new Error(`não achei questão nova: ${tipo}, nível ${nivel}`);
}

const saida = [];
const vistos = new Set(AUTORAIS.map(chaveQ));
for (const [tema, [letra, mod, s]] of Object.entries(TEMAS)) {
  const r = semente(s);
  let n = AUTORAIS.filter((q) => q.tema === tema).length;
  for (const [tipo, cota] of Object.entries(COTA)) {
    for (let k = 0; k < cota; k++) {
      const q = sortearQuestao(r, mod, tipo, k, vistos);
      vistos.add(chaveQ(q));
      n++;
      saida.push({ id: `${letra}${String(n).padStart(2, '0')}`, tema, ...q });
    }
  }
}

const texto = ['// Gerado por ferramentas/gerar-questoes.mjs (modelos em ferramentas/gerador/). Não editar à mão: mude o modelo e rode de novo.',
  '// conta: a conta que confere a resposta (o motor de revisão refaz com frações exatas).', 'export const GERADAS = [',
  ...saida.map((q) => `  ${JSON.stringify(q)},`), '];', ''].join('\n');
writeFileSync(new URL('../js/dados/questoes-geradas.js', import.meta.url), texto);
console.log(`OK    ${saida.length} questões geradas em revisao-setimo-ano/js/dados/questoes-geradas.js`);
