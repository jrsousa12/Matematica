// Motor de teoria do formato 2027 (pasta conteudo-2027/): o padrão da especificação (seção 2.2) por habilidade.
// Uso (na raiz): node ferramentas/conferir-teoria-2027.mjs   (FALHA = fora do padrão; AVISO = para o professor decidir)
// A estrutura (campos, tipos, 40 palavras por tela) já é do conferir-estrutura-2027.mjs. Aqui:
// - textos de questões e lições: sem emoji, só as tags permitidas, sem imagem ou link (regras-texto.mjs);
// - exemplo de lição: pelo menos 2 passos e a resposta final;
// - "leia_mais": texto limpo e nunca o mesmo em 3 ou mais lições (texto colado no lugar errado);
// - por habilidade: pelo menos uma questão difícil (desafio diário), como aviso.
// Não confere a proporção de contextualizadas: na matriz, N1 é cálculo (quase nenhuma) e N2 é problema (quase todas).
import { lerConteudo } from './conteudo/leitor.mjs';
import { problemasDeTexto } from './conteudo/regras-texto.mjs';
import { leiaMaisRepetidos } from './conteudo/regras-licao.mjs';

// Questões retiradas (ativa: false) com aprovação do professor: não geram aviso. 9N1.3_q057: enunciado sem sentido (23/12/2026).
const RETIRADAS = new Set(['9N1.3_q057']);

const c = lerConteudo();
let falhas = 0, avisos = 0;
const falha = (m) => { falhas++; console.log(`FALHA ${m}`); };
const aviso = (m) => { avisos++; console.log(`AVISO ${m}`); };
const verTexto = (onde, ...textos) => problemasDeTexto(textos.filter(Boolean).join(' ')).forEach((p) => falha(`${onde}: ${p}`));

for (const q of c.questoes) {
  verTexto(q.id, q.enunciado, q.explicacao_acerto, q.explicacao_erro, q.figura?.descricao, ...(q.alternativas ?? []),
    ...Object.values(q.explicacao_alternativas ?? {}), ...(q.erros_previstos ?? []).map((e) => e.motivo));
  if (q.ativa === false && !RETIRADAS.has(q.id)) aviso(`${q.id}: questão inativa`);
}

for (const l of c.licoes) {
  const nome = `lição ${l.id} (${l.habilidade})`;
  const f = l.ficha ?? {};
  verTexto(`${nome}, leia_mais`, ...(Array.isArray(l.leia_mais) ? l.leia_mais : []));
  verTexto(`${nome}, ficha`, ...(Array.isArray(f.topicos) ? f.topicos : []), f.exemplo?.enunciado, f.exemplo?.resposta, f.cuidado);
  (l.telas ?? []).forEach((t, i) => {
    const onde = `${nome}, tela ${i + 1}`;
    verTexto(onde, t.texto, t.titulo, t.enunciado, t.dica, t.erro, t.certo, ...(t.passos ?? []));
    if (t.tipo === 'exemplo') {
      if ((t.passos ?? []).length < 2) falha(`${onde}: exemplo com menos de 2 passos`);
      if (!t.resposta && !(t.passos ?? []).some((p) => /Resposta/i.test(p))) falha(`${onde}: exemplo sem resposta final`);
    }
  });
}

leiaMaisRepetidos(c.licoes).forEach(falha);

// Por habilidade (só questões de prática ativas, as que vão para missão e treino).
const grupos = new Map();
c.questoes.filter((q) => q.ativa !== false && q.uso === 'pratica').forEach((q) => {
  if (!grupos.has(q.habilidade)) grupos.set(q.habilidade, []);
  grupos.get(q.habilidade).push(q);
});
for (const [hab, qs] of grupos) {
  if (!qs.some((q) => q.dificuldade === 'dificil')) aviso(`${hab}: nenhuma questão difícil (o desafio diário precisa de uma)`);
}

const provisorias = c.licoes.filter((l) => l.provisoria).length;
console.log(`${falhas ? 'FALHA' : 'OK   '} padrão da especificação 2027: ${grupos.size} habilidades com questões, ${c.questoes.length} questões, ${c.licoes.length} lições (${provisorias} provisórias); ${falhas} fora do padrão, ${avisos} avisos`);
process.exitCode = falhas ? 1 : 0; // sem process.exit: ele pode cortar o fim da saída quando outro programa a lê
