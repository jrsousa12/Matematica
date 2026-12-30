// Nome de cada erro das "Contas do dia" para o professor, com a conta do exemplo. A resposta errada e a certa do exemplo
// saem do próprio motor do app. Chave "tipo da conta:código do erro". Erro novo no motor ganha nome aqui (o teste cobra).
import { contaDe } from '../compartilhado/motor/contas.js';

const TROCOU = 'Fez outra operação';
export const NOMES_DOS_ERROS = {
  'soma:sem_vai_um': ['Faltou o “vai um”', 'soma:28:97'],
  'soma:vai_um_escrito': ['Escreveu o “vai um” na resposta', 'soma:29:23'],
  'soma:trocou_operacao': [`${TROCOU} em vez de somar`, 'soma:29:23'],
  'menos:trocou_algarismos': ['Tirou o de cima do de baixo', 'menos:281:188'],
  'menos:nao_descontou': ['Não descontou o que foi emprestado', 'menos:83:44'],
  'menos:trocou_operacao': [`${TROCOU} em vez de subtrair`, 'menos:83:44'],
  'tabuada:trocou_operacao': ['Somou em vez de multiplicar', 'tabuada:3:8'],
  'tabuada:tabuada_vizinha': ['Resultado vizinho na tabuada', 'tabuada:3:4'],
  'tabuada:tabuada_perto': ['Chegou perto na tabuada', 'tabuada:8:7'],
  'vezes:sem_deslocar': ['O número das dezenas foi tratado como unidade', 'vezes:13:51'],
  'vezes:so_unidades': ['Multiplicou só pelas unidades', 'vezes:69:36'],
  'vezes:sem_cruzar': ['Não multiplicou as dezenas pelas unidades', 'vezes:32:89'],
  'vezes:trocou_operacao': ['Somou em vez de multiplicar', 'vezes:28:4'],
  'vezes:sem_vai_um': ['Esqueceu de somar o “vai”', 'vezes:25:9'],
  'vezes:vai_um_escrito': ['Escreveu o “vai” na resposta', 'vezes:28:4'],
  'dividir:resto_esquecido': ['Esqueceu de descer o que sobrou', 'dividir:56:4'],
  'dividir:divisao_perto': ['Chegou perto na divisão', 'dividir:96:4'],
  'dividir:sem_zero': ['Faltou um zero no resultado', 'dividir:90:3'],
  'ordem:ordem_trocada': ['Fez fora da ordem das operações', 'ordem:mais_vezes:6:3:3'],
  'dsoma:sem_virgula': ['Esqueceu a vírgula na soma', 'dsoma:3:2,9'],
  'dsoma:desalinhou': ['Vírgula não ficou embaixo de vírgula', 'dsoma:7:6,8'],
  'dsoma:trocou_operacao': [`${TROCOU} em vez de somar decimais`, 'dsoma:6:1,8'],
  'dsoma:partes_separadas': ['Somou as partes depois da vírgula em separado', 'dsoma:7,4:7,8'],
  'dsoma:sem_vai_um': ['Faltou o “vai um” nos decimais', 'dsoma:18:5,8'],
  'dmenos:sem_virgula': ['Esqueceu a vírgula na subtração', 'dmenos:5:2,7'],
  'dmenos:sem_completar_zero': ['Não completou com zero depois da vírgula', 'dmenos:5:2,7'],
  'dmenos:nao_descontou': ['Não descontou o emprestado nos decimais', 'dmenos:9:3,1'],
  'dmenos:trocou_operacao': ['Somou os decimais em vez de subtrair', 'dmenos:9:3,1'],
  'dmenos:trocou_algarismos': ['Tirou o de cima do de baixo nos decimais', 'dmenos:7,5:2,6'],
  'dvezes:zero_no_fim': ['Só colocou um zero no fim ao multiplicar por 10', 'dvezes:5,7:10'],
  'dvezes:virgula_contrario': ['Andou com a vírgula para o lado errado na multiplicação', 'dvezes:6,2:10'],
  'dvezes:virgula_casas': ['Errou as casas depois da vírgula', 'dvezes:0,8:0,2'],
  'dvezes:sem_virgula': ['Esqueceu a vírgula na multiplicação', 'dvezes:4,7:4'],
  'dvezes:trocou_operacao': ['Somou os decimais em vez de multiplicar', 'dvezes:7,4:3'],
  'ddividir:virgula_casas': ['Errou as casas da vírgula na divisão', 'ddividir:3:0,5'],
  'ddividir:trocou_operacao': ['Multiplicou os decimais em vez de dividir', 'ddividir:1,8:3'],
  'ddividir:virgula_contrario': ['Andou com a vírgula para o lado errado na divisão', 'ddividir:6,2:10'],
  'ddividir:sem_virgula': ['Esqueceu a vírgula na divisão', 'ddividir:8,4:7'],
  'fsoma:juntou_os_de_baixo': ['Somou os números de baixo da fração', 'fsoma:4/8:1/8'],
  'fsoma:so_trocou_os_de_baixo': ['Trocou os de baixo e esqueceu os de cima, na soma', 'fsoma:3/5:1/4'],
  'fsoma:trocou_operacao': ['Subtraiu as frações em vez de somar', 'fsoma:4/8:3/8'],
  'fmenos:trocou_operacao': ['Somou as frações em vez de subtrair', 'fmenos:5/7:3/7'],
  'fmenos:juntou_os_de_baixo': ['Subtraiu os números de baixo da fração', 'fmenos:3/4:2/3'],
  'fmenos:so_trocou_os_de_baixo': ['Trocou os de baixo e esqueceu os de cima, na subtração', 'fmenos:2/5:1/8'],
  'fvezes:multiplicou_cruzado': ['Multiplicou as frações em cruz', 'fvezes:4/5:3/5'],
  'fvezes:repetiu_o_de_baixo': ['Repetiu o número de baixo na multiplicação', 'fvezes:4/5:3/5'],
  'fvezes:trocou_operacao': ['Somou as frações em vez de multiplicar', 'fvezes:4/5:3/5'],
  'fdividir:nao_inverteu': ['Dividiu frações sem virar a segunda', 'fdividir:1/2:5/6'],
  'fdividir:inverteu_a_primeira': ['Virou a primeira fração em vez da segunda', 'fdividir:1/2:5/6'],
  'fde:so_dividiu': ['Fração de um número: só dividiu pelo de baixo', 'fde:3/4:8'],
  'fde:so_multiplicou': ['Fração de um número: só multiplicou pelo de cima', 'fde:3/4:8'],
  'fde:trocou_cima_e_baixo': ['Fração de um número: trocou o de cima pelo de baixo', 'fde:2/3:6'],
  'sinais:sinal_trocado': ['Errou o sinal do resultado', 'sinais:4:-:8'],
  'sinais:juntou_errado': ['Somou quando era para subtrair, ou o contrário', 'sinais:-9:-:4'],
  'sinais:regra_do_vezes': ['Usou a regra do vezes na soma', 'sinais:-6:-:9'],
  'sinais:sinal_do_parenteses': ['Não trocou o sinal ao tirar os parênteses', 'sinais:5:-:-2'],
  'svezes:sinal_do_vezes': ['Errou o sinal da multiplicação', 'svezes:-5:8'],
  'svezes:trocou_operacao': ['Juntou os números com sinal em vez de multiplicar', 'svezes:-5:8'],
  'sdividir:sinal_do_vezes': ['Errou o sinal da divisão', 'sdividir:-36:4']
};

// { nome, degrau, conta, errada, certa } ou null (erro de uma versão do app que o painel não conhece)
export function erroDaConta(chave) {
  if (!Object.hasOwn(NOMES_DOS_ERROS, chave)) return null;
  const [nome, id] = NOMES_DOS_ERROS[chave], c = contaDe(id);
  return { nome, degrau: c.degrau, conta: c.texto, errada: c.erros.find((e) => e.codigo === chave.split(':')[1])?.resposta, certa: c.certa };
}
