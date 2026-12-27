// Lista da chamada e códigos de acesso (Firebase N3): regras puras. O número da chamada é o que identifica o aluno na
// nuvem; o nome fica só neste computador. Por isso um número já em uso na nuvem não pode passar para outro aluno.
const LETRAS = '23456789ABCDEFGHJKMNPQRSTVWXYZ'; // sem 0, 1, I, L, O e U, que se confundem (firebase/firestore.rules)
export const DIAS_DO_CODIGO = 60;
export const DIAS_DE_ALERTA = 7;
const igual = (a, b) => a.trim().toLocaleLowerCase('pt-BR') === b.trim().toLocaleLowerCase('pt-BR');

// "7 Ana Lima" ou só "Ana Lima" (vale a ordem). { alunos: [{ numero, nome }] } ou { erro }.
export function lerLista(texto) {
  const alunos = [];
  for (const linha of String(texto).split('\n').map((l) => l.trim()).filter(Boolean)) {
    const m = /^(\d{1,3})[\s.)-]+(.+)$/.exec(linha);
    const numero = m ? Number(m[1]) : (alunos.at(-1)?.numero ?? 0) + 1;
    const nome = (m ? m[2] : linha).replace(/\s+/g, ' ').trim();
    if (!/\p{L}/u.test(nome)) return { erro: `Falta o nome nesta linha: "${linha.slice(0, 40)}".` };
    if (!numero) return { erro: 'O número da chamada começa em 1.' };
    if (nome.length > 80) return { erro: `Nome comprido demais no número ${numero}.` };
    if (alunos.some((a) => a.numero === numero)) return { erro: `O número ${numero} aparece duas vezes.` };
    alunos.push({ numero, nome });
  }
  if (!alunos.length) return { erro: 'Escreva pelo menos um nome.' };
  if (alunos.length > 60) return { erro: 'A lista passou de 60 alunos. Confira se colou só uma turma.' };
  return { alunos };
}

// Quem é quem entre as duas listas: Map aluno antigo -> aluno novo. Primeiro número e nome iguais, depois só o nome; cada
// um casa uma vez, para dois alunos com o mesmo nome não se confundirem.
function casar(antiga, nova) {
  const par = new Map();
  for (const serve of [(a, n) => n.numero === a.numero && igual(n.nome, a.nome), (a, n) => igual(n.nome, a.nome)]) {
    for (const a of antiga.filter((x) => !par.has(x))) {
      const n = nova.find((x) => serve(a, x) && ![...par.values()].includes(x));
      if (n) par.set(a, n);
    }
  }
  return par;
}

// Troca a lista sem perder o termo e sem misturar alunos na nuvem. emUso: números com celular, código ou progresso.
// { alunos } | { erro } | { alunos, confirmar: 'pergunta' }
export function juntarLista(antiga, nova, emUso) {
  const trocas = [];
  const par = casar(antiga, nova);
  for (const a of antiga) {
    const mesmo = par.get(a);
    if (!emUso.has(a.numero) || mesmo?.numero === a.numero) continue;
    if (mesmo) return { erro: `${a.nome} já usa a nuvem com o número ${a.numero}. Mantenha esse número.` };
    const outro = nova.find((n) => n.numero === a.numero);
    if (!outro) return { erro: `${a.nome} (número ${a.numero}) usa a nuvem. Desligue o celular antes de tirar da lista; se já enviou progresso, deixe o nome.` };
    trocas.push([a, outro]);
  }
  const alunos = nova.map((n) => {
    const antes = antiga.find((a) => par.get(a) === n) ?? trocas.find(([, novo]) => novo === n)?.[0];
    return { ...n, termo: Boolean(antes?.termo) };
  });
  if (!trocas.length) return { alunos };
  return { alunos, confirmar: `Mudou o nome de quem já usa a nuvem: ${trocas.map(([a, n]) => `${a.numero}, de ${a.nome} para ${n.nome}`).join('; ')}. É só correção do nome? Se for outro aluno, cancele e use um número novo.` };
}

export function novoCodigo() {
  const letras = [];
  while (letras.length < 16) { // descarta o que sobra da divisão, para todas as letras terem a mesma chance
    for (const b of crypto.getRandomValues(new Uint8Array(24))) if (b < 240 && letras.length < 16) letras.push(LETRAS[b % 30]);
  }
  return letras.join('').match(/.{4}/g).join('-');
}

// Junta a lista com o que a nuvem respondeu: cada aluno com estado 'ligado', 'codigo', 'venceu' ou 'sem'.
export function situacaoDaTurma(chamada, { vinculos = [], convites = [] }, recebidos, agora = Date.now()) {
  const envio = new Map(recebidos.map((r) => [r.numero, r]));
  return chamada.map((a) => {
    const id = String(a.numero);
    const celulares = vinculos.filter((v) => v.aluno === id);
    const abertos = convites.filter((c) => c.aluno === id).sort((x, y) => Date.parse(y.expira_em) - Date.parse(x.expira_em));
    const dias = abertos.length ? Math.ceil((Date.parse(abertos[0].expira_em) - agora) / 86400000) : null;
    const estado = celulares.length ? 'ligado' : dias === null ? 'sem' : dias > 0 ? 'codigo' : 'venceu';
    return { ...a, estado, celulares, diasDoCodigo: dias, enviado_em: envio.get(a.numero)?.enviado_em ?? null, soArquivo: Boolean(envio.get(a.numero)?.so_arquivo) };
  });
}

export const FILTROS = {
  todos: ['Todos', () => true],
  ligado: ['Ligados', (a) => a.estado === 'ligado'],
  falta: ['Falta ligar', (a) => a.termo && a.estado !== 'ligado'],
  termo: ['Sem termo', (a) => !a.termo]
};
export const precisaDeCodigo = (a) => a.termo && (a.estado === 'sem' || a.estado === 'venceu');

export const mensagemDoCodigo = (nome, codigo) =>
  `Olá! Este é o código de ${nome.split(' ')[0]} no app de Matemática: ${codigo}. Abra o app, toque em Perfil e em "Digitar o código". Ele vale uma vez só.`;

// ["Ana", "Bia", "Caio"] -> "Ana, Bia e Caio"
export const juntarNomes = (n) => (n.length < 2 ? n.join('') : `${n.slice(0, -1).join(', ')} e ${n.at(-1)}`);
export function textoNovidades(nomes) {
  if (!nomes.length) return 'Nenhuma novidade desde a última vez.';
  const primeiros = nomes.map((n) => n.split(' ')[0]);
  const lista = nomes.length > 5 ? `${primeiros.slice(0, 5).join(', ')} e mais ${nomes.length - 5}` : juntarNomes(primeiros);
  return `${nomes.length === 1 ? '1 aluno' : `${nomes.length} alunos`} com novidade: ${lista}.`;
}
