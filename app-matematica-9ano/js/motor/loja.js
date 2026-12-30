// Loja (V6.7): moedas com 3 usos (decisão do professor, plano V6 seção 12). Regras puras, sem banco.
// Moeda só se ganha estudando; nada é pago com dinheiro. Estoque e temas ficam em config "loja" e vão na exportação.
//  - dica: risca uma alternativa errada (2 nas de 5) numa questão difícil de múltipla escolha (missão, treino, revisão; nunca
//    no simulado nem na diagnóstica). A resposta conta normalmente; o uso fica registrado no log de eventos.
//  - proteção da sequência: guarda a sequência num dia perdido quando a proteção da semana já foi usada.
//  - temas do céu: trocam as cores do céu; alguns só abrem em níveis mais altos.
//  - símbolos do perfil (F2.4): 3 de graça (preço 0) e 5 comprados; ficam fora de ITENS (não entram na oferta do dia).

import { LETRAS } from './avaliar.js';

export const ITENS = [
  { id: 'dica', tipo: 'estoque', nome: 'Dica', preco: 30, maximo: 5, icone: 'dica',
    descricao: 'Risca uma alternativa errada numa questão difícil. Não vale no simulado.' },
  { id: 'protecao', tipo: 'estoque', nome: 'Proteção da sequência', preco: 50, maximo: 3, icone: 'escudo',
    descricao: 'Guarda a sua sequência se você perder um dia a mais na semana.' },
  { id: 'aurora', tipo: 'tema', nome: 'Céu Aurora', preco: 120, nivel: 1, icone: 'estrela', descricao: 'Verde e azul do norte.' },
  { id: 'nebulosa', tipo: 'tema', nome: 'Céu Nebulosa', preco: 130, nivel: 3, icone: 'estrela', descricao: 'Rosa e violeta.' },
  { id: 'por-do-sol', tipo: 'tema', nome: 'Céu Pôr do sol', preco: 150, nivel: 5, icone: 'estrela', descricao: 'Laranja e vinho.' }
];

// Preços provisórios, aguardando o professor aprovar (como os dos temas).
export const AVATARES = [
  { id: 'foguete', tipo: 'avatar', nome: 'Foguete', preco: 0 },
  { id: 'lua', tipo: 'avatar', nome: 'Lua', preco: 0 },
  { id: 'planeta', tipo: 'avatar', nome: 'Planeta', preco: 0 },
  { id: 'cometa', tipo: 'avatar', nome: 'Cometa', preco: 60 },
  { id: 'satelite', tipo: 'avatar', nome: 'Satélite', preco: 80 },
  { id: 'telescopio', tipo: 'avatar', nome: 'Telescópio', preco: 80 },
  { id: 'astronauta', tipo: 'avatar', nome: 'Astronauta', preco: 100 },
  { id: 'buraco-negro', tipo: 'avatar', nome: 'Buraco negro', preco: 120 }
];
export const AVATAR_PADRAO = 'foguete';

const CAMPO_ESTOQUE = { dica: 'dicas', protecao: 'protecoes' };

export const lojaVazia = () => ({ dicas: 0, dicas_gratis: 0, gratis_em: null, protecoes: 0, temas: [], tema: null, avatares: [], avatar: null, compras: [] });
export const normalizarLoja = (l) => ({ ...lojaVazia(), ...(l || {}), temas: [...(l?.temas || [])], avatares: [...(l?.avatares || [])], compras: [...(l?.compras || [])] });

// Oferta do dia: um item com 20% de desconto, o mesmo para todos no mesmo dia (dia = 'AAAA-MM-DD').
export function ofertaDoDia(dia) {
  const n = [...String(dia)].reduce((t, c) => (t * 31 + c.charCodeAt(0)) >>> 0, 7);
  return ITENS[n % ITENS.length].id;
}
// Símbolos que o aluno pode usar: os de graça e os comprados.
export const avatarTem = (loja, id) => { const a = AVATARES.find((x) => x.id === id); return !!a && (a.preco === 0 || normalizarLoja(loja).avatares.includes(id)); };
export const avatarAtual = (loja) => { const id = normalizarLoja(loja).avatar; return avatarTem(loja, id) ? id : AVATAR_PADRAO; };
export const precoHoje = (item, dia) => (ofertaDoDia(dia) === item.id ? Math.round(item.preco * 0.8) : item.preco);

// { ok, motivo } : nivel = nível do aluno; moedas = saldo.
export function podeComprar(item, { moedas, nivel, loja, dia }) {
  const l = normalizarLoja(loja);
  if (item.tipo === 'avatar' && avatarTem(l, item.id)) return { ok: false, motivo: 'Você já tem' };
  if (item.tipo === 'tema' && l.temas.includes(item.id)) return { ok: false, motivo: 'Você já tem' };
  if (item.tipo === 'tema' && nivel < item.nivel) return { ok: false, motivo: `Abre no nível ${item.nivel}` };
  if (item.tipo === 'estoque' && l[CAMPO_ESTOQUE[item.id]] >= item.maximo) return { ok: false, motivo: `Máximo de ${item.maximo}` };
  if (moedas < precoHoje(item, dia)) return { ok: false, motivo: 'Moedas insuficientes' };
  return { ok: true, motivo: '' };
}

// Compra: devolve { progresso, loja } novos (ou lança erro se não pode).
export function comprar(item, progresso, loja, { nivel, dia, quando }) {
  const pode = podeComprar(item, { moedas: progresso.moedas || 0, nivel, loja, dia });
  if (!pode.ok) throw new Error(pode.motivo);
  const preco = precoHoje(item, dia);
  const l = normalizarLoja(loja);
  if (item.tipo === 'estoque') l[CAMPO_ESTOQUE[item.id]] += 1;
  else if (item.tipo === 'avatar') { l.avatares.push(item.id); l.avatar = item.id; }
  else { l.temas.push(item.id); l.tema = item.id; }
  l.compras.push({ item: item.id, preco, em: quando });
  return { progresso: { ...progresso, moedas: (progresso.moedas || 0) - preco }, loja: l };
}

// Escolhe o tema do céu (null = céu de sempre). Só temas comprados.
export function escolherTema(loja, tema) {
  const l = normalizarLoja(loja);
  if (tema !== null && !l.temas.includes(tema)) return l;
  return { ...l, tema };
}

// Escolhe o símbolo do perfil (só os que tem).
export const escolherAvatar = (loja, id) => { const l = normalizarLoja(loja); return avatarTem(l, id) ? { ...l, avatar: id } : l; };

// Dicas grátis (F3.5): 1 por dia, acumulam até 3 (decisão do professor, 17/12/2026: com mais, ninguém compra a dica de 30 moedas).
// Quem já tinha mais de 3 guardadas fica com 3 no dia seguinte.
export const DICAS_GRATIS_POR_DIA = 1;
export const LIMITE_DICAS_GRATIS = 3;
export const totalDicas = (loja) => { const l = normalizarLoja(loja); return l.dicas + l.dicas_gratis; };
// Primeira vez no dia: credita as grátis (só uma vez por dia, mesmo se ficar vários dias sem abrir).
export function creditarGratis(loja, dia) {
  const l = normalizarLoja(loja);
  if (l.gratis_em === dia) return l;
  return { ...l, gratis_em: dia, dicas_gratis: Math.min(LIMITE_DICAS_GRATIS, l.dicas_gratis + DICAS_GRATIS_POR_DIA) };
}
// Gasta uma dica: primeiro as grátis, depois as compradas.
export const gastarDica = (loja) => { const l = normalizarLoja(loja); return l.dicas_gratis > 0 ? { ...l, dicas_gratis: l.dicas_gratis - 1 } : gastar(l, 'dicas'); };

// Dica: só em questão difícil de múltipla escolha, fora do simulado e da diagnóstica, com estoque.
export const dicaPermitida = (q, origem, loja) => totalDicas(loja) > 0 && q.tipo === 'multipla_escolha'
  && q.dificuldade === 'dificil' && !['simulado', 'diagnostica'].includes(origem);

// Quais erradas riscar: sobram sempre 3 opções (1 riscada nas questões de 4, 2 nas de 5), sempre as mesmas para a mesma questão.
export function alternativasRiscadas(q) {
  const erradas = LETRAS.slice(0, q.alternativas?.length ?? 4).filter((x) => x !== q.correta);
  const n = [...String(q.id || '')].reduce((t, c) => (t * 31 + c.charCodeAt(0)) >>> 0, 3);
  return Array.from({ length: erradas.length - 2 }, (_, i) => erradas[(n + i) % erradas.length]);
}

export const gastar = (loja, campo, n = 1) => { const l = normalizarLoja(loja); l[campo] = Math.max(0, l[campo] - n); return l; };
