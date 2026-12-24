// Ações da Início: o que cada botão de "Começar" (balão da trilha) e de story faz.

import { iniciarMissao, iniciarDesafio, iniciarDiagnostica, iniciarChefao } from '../motor/sessao.js';
import { iniciarMiniSimulado } from '../motor/sessao-simulado.js';
import { iniciarFerias } from '../motor/sessao-ferias.js';
import { instalarApp } from './aparelho.js';
import { toast } from './comum.js';

// acao: missao | desafio | chefao | diagnostica | continuar | mini | ferias | instalar. Devolve false se não deu para começar.
export async function executarAcao(acao, bimestre, navegar) {
  if (acao === 'instalar') {
    if (await instalarApp() === null) toast('Use o menu do navegador e escolha Instalar app ou Adicionar à tela inicial.', 7000);
    return true;
  }
  let sessao;
  if (acao === 'continuar') sessao = true;
  else if (acao === 'missao') sessao = await iniciarMissao();
  else if (acao === 'desafio') sessao = await iniciarDesafio();
  else if (acao === 'ferias') sessao = await iniciarFerias();
  else if (acao === 'mini') sessao = await iniciarMiniSimulado();
  else if (acao === 'chefao') sessao = await iniciarChefao(Number(bimestre));
  else sessao = await iniciarDiagnostica(Number(bimestre));
  if (!sessao) {
    toast('Não há questões disponíveis agora.');
    return false;
  }
  navegar('pratica');
  return true;
}
