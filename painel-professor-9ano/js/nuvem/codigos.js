// Gerar e cancelar códigos e desligar celulares. Cada ação grava tudo junto ou nada e depois relê a situação da nuvem.
import { gravar } from './rede.js';
import { obterToken, sair } from './entrada.js';
import { lerLigacoes, codigoDe } from './receber.js';
import { lerConfig } from '../db/schema.js';
import { lerNuvemTurma, guardarNuvemTurma } from '../db/turma-repo.js';
import { novoCodigo, DIAS_DO_CODIGO } from '../planejar/chamada.js';

const FOLGA_MS = 3600 * 1000; // relógio do computador um pouco adiantado não faz a regra dos 60 dias recusar
const POR_VEZ = 10; // cada um apaga o código velho e cria o novo: 20 escritas, o máximo de consultas das regras por gravação

// Devolve null (deu certo) ou a frase do problema.
async function fazer(acao) {
  try {
    const { turma_codigo: turma } = await lerConfig();
    const token = await obterToken();
    await acao(token, turma);
    await guardarNuvemTurma({ ...(await lerNuvemTurma()), ...(await lerLigacoes(token, turma)) });
    return null;
  } catch (erro) {
    if (erro.tipo === 'login') { sair(); return 'Entre de novo com o Google para continuar.'; }
    if (erro.tipo === 'negado') return 'A nuvem recusou. Confira a data e a hora deste computador e tente de novo.';
    if (erro.tipo === 'rede') return 'Não deu para falar com a nuvem. Confira a internet e tente de novo.';
    console.error(erro);
    return 'Algo deu errado neste computador. Recarregue a página e tente de novo.';
  }
}

const apagarCodigo = (numero) => (codigoDe(numero) ? [{ apagar: `convites/${codigoDe(numero)}` }] : []);

// Um código para cada número; o código antigo do aluno, se houver, deixa de valer. Quem já ligou o celular fica de fora.
export const gerarCodigos = (pedidos) => fazer(async (token, turma) => {
  const { vinculos } = await lerLigacoes(token, turma); // outro computador pode ter gerado, e o aluno já ter usado
  const numeros = pedidos.filter((n) => !vinculos.some((v) => v.aluno === String(n)));
  for (let i = 0; i < numeros.length; i += POR_VEZ) {
    await gravar(token, numeros.slice(i, i + POR_VEZ).flatMap((n) => [...apagarCodigo(n), { criar: `convites/${novoCodigo()}`, hora: 'criado_em',
      dados: { turma, aluno: String(n), expira_em: new Date(Date.now() + DIAS_DO_CODIGO * 86400000 - FOLGA_MS), usado_por: null, usado_em: null } }]));
  }
});

export const cancelarCodigo = (numero) => fazer(async (token, turma) => {
  await lerLigacoes(token, turma); // já foi usado? Então não há o que cancelar, e o celular continua ligado
  if (codigoDe(numero)) await gravar(token, apagarCodigo(numero));
});

// Corta o acesso do aluno: apaga o código sem uso e desliga os celulares (todos, ou só o indicado).
export const desligar = (numero, celular = null) => fazer(async (token, turma) => {
  const { vinculos } = await lerLigacoes(token, turma);
  const alvos = vinculos.filter((v) => v.aluno === String(numero) && (!celular || v.id === celular)).map((v) => ({ apagar: `vinculos/${v.id}` }));
  const escritas = [...alvos, ...(celular ? [] : apagarCodigo(numero))];
  if (escritas.length) await gravar(token, escritas);
});
