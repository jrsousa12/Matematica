// Motor do gerador por variação (Fase 6, parte 6b). Um modelo é um sorteio de números + a regra que monta a questão e os erros típicos;
// o motor sorteia com semente, evita repetição, equilibra a letra certa e devolve questões no formato do rascunho (com a "conta").
// Modelo = { nome, habilidade, tipo, dificuldade, contextualizada?, descricao, forma?, gerar(r, alvo?) -> parte | null }.
//   multipla_escolha: parte = { enunciado, certa, erros: [{ texto, motivo }], acerto, erro, conta? }
//   numerica:         parte = { enunciado, certa (texto da resposta), erros: [{ texto, motivo }], acerto, erro, conta? }
//   verdadeiro_falso: parte = { enunciado, correta (boolean = alvo), acerto, erro }   (o motor alterna verdadeiras e falsas)
import { criarRng } from './util.mjs';

export const MAXIMO_POR_MODELO = 12;   // regra 3 do plano (somado ao que o modelo já tem no banco e nos rascunhos)

function montar(modelo, parte, letra) {
  const base = { tipo: modelo.tipo, dificuldade: modelo.dificuldade, contextualizada: !!modelo.contextualizada, enunciado: parte.enunciado };
  const fim = { fonte: { tipo: 'variacao', referencia: `modelo ${modelo.nome}` } };
  if (modelo.tipo === 'verdadeiro_falso') {
    return { ...base, correta: parte.correta, explicacao_acerto: `${parte.correta ? 'Correto!' : 'Correto, é falso!'} ${parte.acerto}`, explicacao_erro: parte.erro, ...fim };
  }
  const q = { ...base };
  if (modelo.tipo === 'multipla_escolha') {
    const erros = [];
    for (const e of parte.erros) {
      if (e.texto !== parte.certa && !erros.some((x) => x.texto === e.texto)) erros.push(e);
    }
    if (erros.length < 3) return null;
    const escolhidos = erros.slice(0, 3);
    const alternativas = [], motivos = {};
    let k = 0;
    'ABCD'.split('').forEach((l, i) => {
      if (l === letra) { alternativas[i] = parte.certa; return; }
      alternativas[i] = escolhidos[k].texto; motivos[l] = escolhidos[k].motivo; k += 1;
    });
    Object.assign(q, { alternativas, correta: letra, explicacao_alternativas: motivos });
  } else {
    const erros = parte.erros.filter((e, i, l) => e.texto !== parte.certa && l.findIndex((x) => x.texto === e.texto) === i);
    if (!erros.length) return null;
    Object.assign(q, { resposta: parte.certa, ...(modelo.forma ? { forma: modelo.forma } : {}),
      erros_previstos: erros.slice(0, 3).map((e) => ({ resposta: e.texto, motivo: e.motivo })) });
  }
  Object.assign(q, { explicacao_acerto: `Correto! ${parte.acerto}`, explicacao_erro: parte.erro });
  if (parte.conta) q.conta = parte.conta;
  return { ...q, ...fim };
}

// Gera até "quantidade" questões diferentes. Devolve { itens, tentativas }; itens pode ter menos que o pedido se o modelo esgotar as combinações.
export function gerarQuestoes(modelo, quantidade, semente = 1) {
  const r = criarRng(semente);
  const letras = [];
  const proxLetra = () => { if (!letras.length) letras.push(...r.embaralhar(['A', 'B', 'C', 'D'])); return letras.shift(); };
  const itens = [], vistos = new Set();
  let verdadeira = r.prox() < 0.5, tentativas = 0;
  while (itens.length < quantidade && tentativas < quantidade * 80) {
    tentativas += 1;
    const letra = modelo.tipo === 'multipla_escolha' ? proxLetra() : null;
    const parte = modelo.gerar(r, verdadeira);
    if (!parte || vistos.has(parte.enunciado)) { if (letra) letras.unshift(letra); continue; }
    const q = montar(modelo, parte, letra);
    if (!q || (modelo.tipo === 'verdadeiro_falso' && parte.correta !== verdadeira)) { if (letra) letras.unshift(letra); continue; }
    vistos.add(parte.enunciado);
    itens.push(q);
    verdadeira = !verdadeira;
  }
  return { itens, tentativas };
}
