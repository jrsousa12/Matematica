// Apagar da nuvem e daqui (Firebase N5). Ordem: primeiro os códigos e os celulares, para nada novo chegar; depois os dias e as correções;
// por último a situação e os códigos já usados. Se parar no meio, o aluno continua aparecendo e dá para continuar.
import { nuvemExiste } from './config.js';
import { buscar, gravar } from './rede.js';
import { obterToken, precisaConfirmar, sair } from './entrada.js';
import { semReceber } from './receber.js';
import { lerConfig } from '../db/schema.js';
import { lerNuvemTurma, guardarNuvemTurma } from '../db/turma-repo.js';
import { apagarDaqui } from '../db/apagar-repo.js';
import { resetarDados } from '../db/backup.js';

const POR_VEZ = 20; // as regras fazem até 20 consultas por gravação (aqui, uma por documento)
const JUNTAS = 4;

async function apagarTodos(token, caminhos) {
  const lotes = Array.from({ length: Math.ceil(caminhos.length / POR_VEZ) }, (_, i) => caminhos.slice(i * POR_VEZ, (i + 1) * POR_VEZ));
  for (let i = 0; i < lotes.length; i += JUNTAS) await Promise.all(lotes.slice(i, i + JUNTAS).map((lote) => gravar(token, lote.map((apagar) => ({ apagar })))));
}

// Apaga os códigos sem uso e desliga os celulares de quem passa no filtro. Lê de novo até não sobrar nenhum: um código
// pode ser usado bem na hora. Devolve os alunos que tinham ligação e os códigos já usados, que saem por último.
async function cortar(token, turma, filtro) {
  const alunos = new Set();
  for (;;) {
    const [vinculos, convites] = (await Promise.all(['vinculos', 'convites'].map((c) => buscar(token, c, { campo: 'turma', igual: turma })))).map((l) => l.filter((x) => filtro(x.aluno)));
    [...vinculos, ...convites].forEach((x) => alunos.add(x.aluno));
    const saem = [...vinculos.map((v) => `vinculos/${v.id}`), ...convites.filter((c) => c.usado_por === null).map((c) => `convites/${c.id}`)];
    if (!saem.length) {
      const nuvem = await lerNuvemTurma();
      const fica = (x) => !filtro(x.aluno);
      await guardarNuvemTurma({ ...nuvem, vinculos: (nuvem.vinculos ?? []).filter(fica), convites: (nuvem.convites ?? []).filter(fica) });
      return { alunos, usados: convites };
    }
    await apagarTodos(token, saem);
  }
}

async function apagarProgresso(token, turma, aluno, usados) {
  const raiz = `turmas/${turma}/alunos/${aluno}`;
  const [dias, correcoes] = await Promise.all([buscar(token, `${raiz}/dias`, { so: ['enviado_em'] }), buscar(token, `${raiz}/correcoes`, { so: ['marca'] })]);
  await apagarTodos(token, [...dias.map((d) => `${raiz}/dias/${d.id}`), ...correcoes.map((c) => `${raiz}/correcoes/${c.id}`)]);
  await apagarTodos(token, [...usados.filter((c) => c.aluno === aluno).map((c) => `convites/${c.id}`), raiz]);
}

// { ok: true } ou { ok: false, motivo: 'confirmar' (entrar de novo) | 'rede' | 'negado' | 'erro', cortou: celulares já desligados }
const tentar = (tarefa) => semReceber(async () => {
  const passo = { cortou: false };
  try {
    await tarefa(passo);
    return { ok: true };
  } catch (erro) {
    if (erro.tipo === 'login') sair();
    if (!erro.tipo) console.error(erro);
    const velha = ['login', 'negado'].includes(erro.tipo) && precisaConfirmar();
    return { ok: false, motivo: velha ? 'confirmar' : erro.tipo ?? 'erro', ...passo };
  }
});

export const apagarAluno = (numero, onde) => tentar(async (passo) => {
  const { turma_codigo: turma } = await lerConfig();
  if (nuvemExiste()) {
    const token = await obterToken();
    const { usados } = await cortar(token, turma, (a) => a === String(numero));
    passo.cortou = true;
    await apagarProgresso(token, turma, String(numero), usados);
  }
  await apagarDaqui({ turma, numero, onde });
});

// aoAndar(feitos, total). Só limpa este computador depois que a nuvem ficou vazia.
export const apagarTurma = (aoAndar) => tentar(async (passo) => {
  const { turma_codigo: turma } = await lerConfig();
  const token = await obterToken();
  const { alunos, usados } = await cortar(token, turma, () => true);
  passo.cortou = true;
  (await buscar(token, `turmas/${turma}/alunos`, { so: ['enviado_em'] })).forEach((s) => alunos.add(s.id));
  let feitos = 0;
  for (const aluno of alunos) {
    aoAndar(feitos, alunos.size);
    await apagarProgresso(token, turma, aluno, usados);
    feitos += 1;
  }
  aoAndar(feitos, alunos.size);
  await apagarTodos(token, [`turmas/${turma}/publico/calendario`]); // a liberação publicada
  await resetarDados();
});
