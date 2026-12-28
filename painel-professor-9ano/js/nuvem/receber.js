// Recebe da nuvem só o que mudou desde a última vez e entrega ao painel pelo mesmo caminho da importação:
// validador, correção do painel e gravação tudo ou nada. Um aluno com defeito não segura os outros.
import { nuvemExiste } from './config.js';
import { buscar, lerDocumento } from './rede.js';
import { entrou, obterToken, sair } from './entrada.js';
import { lerConfig, db } from '../db/schema.js';
import { substituirSnapshot } from '../db/teacher-repo.js';
import * as repo from '../db/turma-repo.js';
import { montarDaNuvem } from '../import/montar-da-nuvem.js';
import { reconferir } from '../import/reconferir.js';
import { acertarCorrecoes } from './correcoes.js';
import { carregarConteudo } from '../conteudo/carregar.js';
import { isoLocal } from '../util/datas.js';

export const AVISO = 'painel-nuvem'; // evento na janela: começou ou terminou de receber
const POR_VEZ = 5;
let andamento = null;
let parado = false; // apagando ou restaurando: receber no meio traria de volta o que acabou de sair
let falha = null; // 'rede' | 'negado' | null: como terminou a última tentativa
const codigos = new Map(); // aluno -> código ainda sem uso. Só na memória: não vai para o banco nem para o backup.

export const estadoDoRecebimento = () => ({ recebendo: Boolean(andamento), falha });
export const codigoDe = (numero) => codigos.get(String(numero)) ?? null;
const avisar = (detail) => window.dispatchEvent(new CustomEvent(AVISO, { detail }));

// Celulares ligados e códigos sem uso desta turma.
export async function lerLigacoes(token, turma) {
  const [vinculos, convites] = await Promise.all([
    buscar(token, 'vinculos', { campo: 'turma', igual: turma }),
    buscar(token, 'convites', { campo: 'usado_por', igual: null })
  ]);
  const daTurma = convites.filter((c) => c.turma === turma).sort((a, b) => a.expira_em.localeCompare(b.expira_em));
  codigos.clear();
  daTurma.forEach((c) => codigos.set(c.aluno, c.id)); // fica o que vence por último
  return { vinculos: vinculos.map(({ id, aluno, criado_em }) => ({ id, aluno, criado_em })), convites: daTurma.map(({ aluno, expira_em }) => ({ aluno, expira_em })) };
}

async function baixar(token, turma, { id, enviado_em }) {
  const numero = Number(id);
  const raiz = `turmas/${turma}/alunos/${id}`;
  const antes = await repo.lerRecebido(numero);
  const dias = await buscar(token, `${raiz}/dias`, antes?.cursor ? { campo: 'enviado_em', depoisDe: antes.cursor } : {});
  const mudou = antes?.enviado_em !== enviado_em;
  if (!mudou && !dias.length) return antes.montar ? numero : null;
  const { id: _id, ...situacao } = mudou ? await lerDocumento(token, raiz) : antes.situacao;
  const cursor = dias.map((d) => d.enviado_em).reduce((a, b) => (Date.parse(b) >= Date.parse(a) ? b : a), antes?.cursor ?? dias[0]?.enviado_em ?? null);
  await repo.guardarPacotes(numero, { dias, situacao, cursor });
  return numero;
}

async function montar(numero, turma, nome, questoes) {
  const [{ situacao }, dias] = await Promise.all([repo.lerRecebido(numero), repo.lerDias(numero)]);
  const r = montarDaNuvem({ situacao, dias, nome, turma });
  if (!r.ok) return r.erro;
  const s = r.snapshot;
  const atual = await db.alunos.get(s.perfil.ra.trim());
  // Arquivo importado depois do último envio: fica o arquivo, que é mais novo.
  if (!atual || atual.origem === 'nuvem' || Date.parse(atual.exported_at) <= Date.parse(s.exported_at)) {
    await substituirSnapshot({ ...reconferir(s, questoes), origem: 'nuvem' }, isoLocal());
  }
  await repo.terminarMontagem(numero, s.perfil.ra.trim());
  return null;
}

async function receberAgora() {
  const { turma_codigo: turma } = await lerConfig();
  const token = await obterToken();
  const [ligacoes, situacoes, chamada, { questoes }] = await Promise.all([
    lerLigacoes(token, turma), buscar(token, `turmas/${turma}/alunos`, { so: ['enviado_em'] }), repo.lerChamada(), carregarConteudo()
  ]);
  const nomes = new Map(chamada.map((a) => [a.numero, a.nome]));
  const gabarito = new Map(questoes.map((q) => [q.id, q]));
  const nomeDe = (n) => nomes.get(n) ?? `Número ${n}`;
  const novidades = []; const problemas = [];
  const fila = situacoes.filter((s) => /^[1-9]\d{0,2}$/.test(s.id));
  for (let i = 0; i < fila.length; i += POR_VEZ) {
    const chegaram = await Promise.all(fila.slice(i, i + POR_VEZ).map((s) => baixar(token, turma, s)));
    for (const numero of chegaram.filter((n) => n !== null)) {
      const erro = await montar(numero, turma, nomeDe(numero), gabarito);
      if (erro) problemas.push(`${nomeDe(numero)}: ${erro}`); else novidades.push(nomeDe(numero));
    }
  }
  await repo.guardarNuvemTurma({ ...ligacoes, recebido_em: isoLocal(), novidades, problemas });
  return { novidades: novidades.length, token, turma };
}

// Espera o recebimento que estiver andando e não deixa outro começar até a tarefa acabar.
export async function semReceber(tarefa) {
  while (andamento) await andamento;
  parado = true;
  try { return await tarefa(); } finally { parado = false; }
}

// Uma vez por vez. Nunca lança: o resultado fica em estadoDoRecebimento() e o evento avisa as telas.
export function receber() {
  if (!nuvemExiste() || !entrou() || parado) return Promise.resolve();
  andamento ??= (async () => {
    let novidades = 0;
    try {
      const chegou = await receberAgora();
      ({ novidades } = chegou);
      await acertarCorrecoes(chegou.token, chegou.turma); // por último: se a internet cair aqui, o que já chegou fica registrado
      falha = null;
    } catch (erro) {
      if (erro.tipo === 'login') sair();
      else { falha = erro.tipo === 'negado' ? 'negado' : 'rede'; if (!erro.tipo) console.error(erro); }
    }
    andamento = null;
    avisar({ fim: true, novidades });
  })();
  avisar({ fim: false });
  return andamento;
}
