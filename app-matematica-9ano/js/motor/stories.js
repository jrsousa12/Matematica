// Stories da Início (P3f): quais existem hoje, em que ordem e com que slides. Regras puras, sem tela nem banco.
// Entra o resumo da Início (resumoHome) e o contexto do aparelho; sai a lista pronta para a fileira e o visor.

import { numeroDoDia } from '../util/datas.js';
import { mostrarContagem, faseDaProva, textoFaltam } from './prova.js';

// Ordem de base dos stories (fora o "instalar", que é sempre o primeiro). A cada dia a fila gira um passo.
export const ORDEM_BASE = ['exportar', 'tarefa', 'chefao', 'desafioBim', 'diagnostica', 'desafio', 'mini', 'semana', 'curiosidade', 'prova', 'passagem', 'visual'];

const bim = (n) => `${n}º bimestre`;
const story = (id, rotulo, nome, icone, cor, slides, cta = null, acao = false) => ({ id, rotulo, nome, icone, cor, slides, cta, acao });

// Cada construtor devolve uma lista (vazia quando o story não faz sentido hoje).
const CONSTRUTORES = {
  exportar: (r) => !r.lembrarExportacao ? [] : [story('exportar', 'Exportar', 'Hora de exportar', 'envio', 'vermelho', [
    { titulo: r.nuncaExportou ? 'Ainda não enviou' : `Faz ${r.diasSemExportar} dias`,
      texto: r.nuncaExportou ? 'Você ainda não enviou seu progresso ao professor.' : 'Você não envia seu progresso há um tempo.' },
    { titulo: 'Como entregar', texto: 'Toque em exportar, baixe o arquivo e entregue ao professor.' }],
  { texto: 'Exportar agora', href: '#/perfil/exportar' }, true)],

  tarefa: (r) => {
    const t = r.tarefaProfessor;
    if (!t) return [];
    const hab = t.habilidades?.[0];
    return [story('tarefa', 'Tarefa', 'Tarefa do professor', 'prancheta', 'vermelho',
      [{ titulo: t.titulo, texto: t.recado || 'Seu professor passou uma tarefa.' }],
      hab ? { texto: `Praticar ${hab}`, href: `#/habilidade/${hab}` } : null, true)];
  },

  chefao: (r) => r.sessaoEmAndamento ? [] : (r.chefoes || []).map((b) => story(`chefao-${b}`, 'Chefão', `Chefão do ${bim(b)}`, 'escudo', 'vermelho', [
    { titulo: '15 questões', texto: 'Acerte 12 (80%) para conquistar o troféu do bimestre.' },
    { titulo: 'Sem pressa', texto: 'Se não passar, dá para tentar de novo.' }],
  { texto: 'Enfrentar chefão', acao: 'chefao', bimestre: b }, true)),

  // Desafio do bimestre (P6d, decisão 4 A): um story por desafio com tentativa sobrando; anel vermelho na semana da prova.
  desafioBim: (r, c) => r.sessaoEmAndamento ? [] : (c.desafios || []).map((d) => story(`desafio-bim-${d.codigo}`, 'Desafio', `Desafio do ${bim(d.bimestre)}`, 'trofeu', 'laranja', [
    { titulo: `Tentativa ${d.tentativa} de 3`, texto: d.feitas ? `Sua melhor nota até agora: ${Math.round(d.melhor * 100)}%. Precisa de 80%.` : 'Acerte 80% para ganhar o tatu-bola como parceiro do astronauta.' },
    { titulo: d.fim ? `Vale até ${d.fim.slice(8)}/${d.fim.slice(5, 7)}` : 'Sem pressa', texto: 'Cada tentativa tem questões novas.' }],
  { texto: `Fazer a tentativa ${d.tentativa}`, href: `#/desafio/${d.codigo}` }, d.perto)),

  diagnostica: (r) => r.sessaoEmAndamento ? [] : (r.diagnosticas || []).map((b) => story(`diagnostica-${b}`, 'Diagnóstica', `Diagnóstica do ${bim(b)}`, 'lapis', 'vermelho', [
    { titulo: '2 questões por habilidade', texto: 'Cerca de 15 minutos. Ela mostra por onde começar.' },
    { titulo: 'Sem XP de acerto', texto: 'É só para o app conhecer você.' }],
  { texto: 'Fazer a diagnóstica', acao: 'diagnostica', bimestre: b }, true)),

  desafio: (r) => {
    if (r.semLiberacao || !r.podeMissao) return [];
    const aberta = r.sessaoEmAndamento;
    if (aberta && aberta.tipo !== 'desafio') return [];
    if (!aberta && !r.desafioDisponivel) return [];
    return [story('desafio', 'Desafio', 'Desafio diário', 'raio', 'laranja',
      [{ titulo: aberta ? 'Desafio aberto' : 'Uma questão difícil', texto: aberta ? 'Você tem um desafio aberto. Falta terminar.' : 'Estilo SAEB e OBMEP. Acertou, ganha +15 XP extra.' }],
      { texto: aberta ? 'Continuar desafio' : 'Aceitar desafio', acao: aberta ? 'continuar' : 'desafio' })];
  },

  mini: (r, c) => c.miniLivre && r.sessoesHoje && r.podeMissao && !r.semLiberacao && !r.sessaoEmAndamento
    ? [story('mini', 'Mini', 'Mini-simulado da semana', 'alvo', 'azul', [
      { titulo: '10 questões', texto: 'Das habilidades abertas, como numa prova. O resultado aparece no fim.' },
      { titulo: 'Prêmio', texto: 'Concluiu, ganha +20 XP e +10 moedas.' }], { texto: 'Fazer o mini-simulado', acao: 'mini' })] : [],

  semana: (r) => {
    const s = r.resumoSemana;
    if (!s || !s.questoes) return [];
    return [story('semana', 'Semana', 'Sua semana', 'grafico', 'verde', [
      { titulo: 'Últimos 7 dias', dados: [[String(s.dias), s.dias === 1 ? 'dia de estudo' : 'dias de estudo'], [String(s.questoes), 'questões'], [`${s.pct}%`, 'de acerto']] }])];
  },

  curiosidade: (r, c) => !c.curiosidade ? [] : [story('curiosidade', 'Curiosidade', 'Curiosidade do dia', 'lampada', 'roxo',
    [{ titulo: 'Você sabia?', texto: c.curiosidade }])],

  prova: (r) => {
    if (!mostrarContagem(r.prova)) return [];
    const perto = faseDaProva(r.prova.faltam) !== 'contagem';
    const alvo = perto ? '#/vespera' : (r.habilidade ? `#/habilidade/${r.habilidade.codigo}` : '#/mapa');
    return [story('prova', 'Prova', 'Prova chegando', 'calendario', 'laranja',
      [{ titulo: textoFaltam(r.prova), texto: perto ? 'Veja o plano da véspera.' : 'Estude um pouco a cada dia.' }],
      { texto: perto ? 'Abrir o plano da véspera' : (r.habilidade ? 'Estudar agora' : 'Abrir o mapa do ano'), href: alvo })];
  },

  passagem: (r, c) => !c.passagem ? [] : [story('passagem', 'Visual novo', 'O app ganhou um visual novo', 'estrela', 'roxo',
    [{ titulo: 'Agora é a Constelação', texto: 'Seu progresso, suas moedas e suas medalhas continuam iguais.' }])],

  visual: (r, c) => !c.novosVisuais ? [] : [story('visual', 'Visual novo', 'Visual novo', 'estrela', 'roxo',
    [{ titulo: 'O app ganhou um visual novo', texto: 'Seu progresso, suas moedas e suas medalhas continuam iguais.' }],
    { texto: 'Conhecer', href: '#/visual' })]
};

const INSTALAR = story('instalar', 'Instalar', 'Instale o app', 'celular', 'azul',
  [{ titulo: 'Fica na tela do celular', texto: 'Abre mais rápido e funciona sem internet.' }], { texto: 'Instalar', acao: 'instalar' });
// No iPhone e no iPad não há botão: o caminho é pelo Safari.
const INSTALAR_IOS = story('instalar', 'Instalar', 'Instale o app', 'celular', 'azul', [
  { titulo: 'Fica na tela do celular', texto: 'Abre mais rápido e funciona sem internet.' },
  { titulo: 'Como instalar', texto: 'No Safari, toque em Compartilhar (o quadrado com a seta para cima) e depois em Adicionar à Tela de Início.' }]);

// r = resumoHome(); ctx = { dia: 'AAAA-MM-DD', desafios (desafiosAbertos()), instalar, ios, passagem, novosVisuais, curiosidade (texto ou null), miniLivre, vistos: { id: dia } }.
// Ordem: "instalar" sempre primeiro; os demais giram a cada dia (um deles abre a fila); os já vistos hoje vão para o fim.
export function montarStories(r, ctx = {}) {
  const vistos = ctx.vistos || {};
  const pool = ORDEM_BASE.flatMap((nome) => CONSTRUTORES[nome](r, ctx));
  const passo = pool.length ? numeroDoDia(ctx.dia) % pool.length : 0;
  const girada = [...pool.slice(passo), ...pool.slice(0, passo)].map((s) => ({ ...s, visto: vistos[s.id] === ctx.dia }));
  const lista = [...girada.filter((s) => !s.visto), ...girada.filter((s) => s.visto)];
  return ctx.instalar ? [{ ...(ctx.ios ? INSTALAR_IOS : INSTALAR), visto: vistos.instalar === ctx.dia }, ...lista] : lista;
}

// Marca um story como visto hoje e descarta o que sobrou de outros dias. Não altera o objeto recebido.
export const marcarVisto = (vistos, id, dia) =>
  ({ ...Object.fromEntries(Object.entries(vistos || {}).filter(([, d]) => d === dia)), [id]: dia });
