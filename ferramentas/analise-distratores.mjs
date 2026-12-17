// Contagem de distratores (Fase 2, parte 2e): qual resposta errada atrai mais e qual nunca é escolhida.
// Funções puras, usadas pelo analisar-questoes.mjs e testadas em analisar-questoes.test.mjs.
// Entram as respostas com a letra gravada (campo "resposta", schema 2.0 ou 1.0 a partir da versão 1.3.4)
// e os resumos de bimestres encerrados (resumo_respostas, com "escolhas" = quantas vezes cada resposta saiu).

const LETRAS = ['A', 'B', 'C', 'D', 'E'];

// Respostas possíveis de uma questão: letras na múltipla escolha, V/F, e nenhuma lista fixa na numérica.
function opcoes(q) {
  if (q.tipo === 'verdadeiro_falso') return ['V', 'F'];
  if (q.tipo === 'analise_erro') return (q.linhas || []).map((_, i) => String(i + 1));
  if (!['multipla_escolha', 'lacuna', 'predicao'].includes(q.tipo)) return null; // numérica e listas: resposta livre
  return LETRAS.slice(0, (q.alternativas || []).length || 4);
}

// Resposta certa como o app grava: nas listas (ordenar, ligar pares, cálculo guiado), "a | b | c" e pares "esq = dir";
// no V/F, "V" ou "F"; na numérica, o campo "resposta" (a questão não tem "correta").
function certaGravada(q) {
  if (q.tipo === 'verdadeiro_falso') return q.correta ? 'V' : 'F';
  if (q.tipo === 'numerica') return String(q.resposta);
  return Array.isArray(q.correta)
    ? q.correta.map((x) => (Array.isArray(x) ? x.join(' = ') : String(x))).join(' | ') : String(q.correta);
}

// Devolve uma linha por questão respondida (n = respostas com a letra; semLetra = sem a letra):
// { id, tipo, certa, n, escolhas, maisEscolhido: {resposta, vezes} | null, nunca: [], forte, semLetra }
//   forte: o distrator mais escolhido saiu tantas vezes quanto a certa ou mais (questão confunde).
//   nunca: só na múltipla escolha e só com n >= min (com poucos dados, "nunca" não quer dizer nada).
export function contarDistratores(respostas, resumos, questoes, min = 10) {
  const info = new Map(questoes.map((q) => [q.id, q]));
  const por = new Map();
  const linha = (id) => por.get(id) ?? por.set(id, { escolhas: {}, n: 0, semLetra: 0 }).get(id);
  const somar = (id, resposta, vezes) => {
    const l = linha(id);
    l.escolhas[resposta] = (l.escolhas[resposta] ?? 0) + vezes;
    l.n += vezes;
  };
  // Resposta que o app já corrigiu como certa conta como a certa (ex.: "0,75" numa numérica de resposta "3/4").
  for (const r of respostas) {
    if (!info.has(r.questao_id)) continue;
    if (r.resposta === undefined || r.resposta === null || r.resposta === '') linha(r.questao_id).semLetra++;
    else somar(r.questao_id, r.correta === true ? certaGravada(info.get(r.questao_id)) : String(r.resposta), 1);
  }
  for (const s of resumos) {
    if (!info.has(s.questao_id)) continue;
    for (const [resp, v] of Object.entries(s.escolhas || {})) somar(s.questao_id, resp, Number(v) || 0);
  }
  const linhas = [];
  for (const [id, l] of por) {
    const q = info.get(id);
    const certa = certaGravada(q);
    const lista = opcoes(q);
    const erradas = Object.entries(l.escolhas).filter(([r]) => r !== certa && r !== 'outras').sort((a, b) => b[1] - a[1]);
    const top = erradas[0] ? { resposta: erradas[0][0], vezes: erradas[0][1] } : null;
    const nunca = lista && ['multipla_escolha', 'lacuna', 'predicao', 'analise_erro'].includes(q.tipo) && l.n >= min
      ? lista.filter((x) => x !== certa && !l.escolhas[x]) : [];
    const certas = l.escolhas[certa] ?? 0;
    linhas.push({ id, tipo: q.tipo, certa, n: l.n, escolhas: l.escolhas, certas, maisEscolhido: top, nunca, forte: !!top && l.n >= min && top.vezes >= certas, semLetra: l.semLetra });
  }
  return linhas.sort((a, b) => a.id.localeCompare(b.id));
}

const pct = (v, n) => `${Math.round((100 * v) / n)}%`;

// Texto de uma linha para o terminal.
export function descrever(l) {
  const partes = [`certa ${l.certa} ${pct(l.certas, l.n)}`];
  if (l.maisEscolhido) partes.push(`mais escolhida errada ${l.maisEscolhido.resposta} ${pct(l.maisEscolhido.vezes, l.n)}`);
  if (l.nunca.length) partes.push(`nunca escolhida: ${l.nunca.join(', ')}`);
  return `${l.id} (n=${l.n}): ${partes.join('; ')}`;
}
