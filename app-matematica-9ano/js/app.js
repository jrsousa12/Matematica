// Boot: armazenamento persistente, service worker, carga de conteudo,
// rotina diaria (freeze, virada semanal, avanco de bloco) e roteador.

import { carregarConteudo } from './db/seed.js';
import { carregarConteudo2027 } from './db/seed-2027.js';
import { obterPerfil } from './db/progress-repo.js';
import { rotinaDiaria } from './motor/sessao-fim.js';
import { iniciarRouter, renderizar } from './router.js';
import { aplicarLetra, aplicarPreferencias, aplicarTema } from './ui/ajustes.js';
import { captarPedidoDeInstalacao } from './ui/aparelho.js';
import { aplicarVisual } from './ui/visual.js';
import { aplicarModoLeve, medirFluidez } from './ui/modo-leve.js';
import { aplicarCeu, ligarRelogioCeu } from './ui/ceu-dia.js';
import { aplicarTemaGuardado } from './db/loja-repo.js';
import { observarRedeEAtualizacao } from './ui/estados.js';
import { registrarComAvisoDeVersao } from './ui/aviso-versao.js';
import { escolherAluno } from './ui/alunos-escolher.js';
import { sincronizarNome } from './db/alunos-aparelho.js';
import { hoje } from './util/datas.js';
import { marcarAmbiente } from './util/ambiente.js';
import { ligarImagens } from './ui/imagem-ampliar.js';
import { sincronizarImagens } from './util/imagens-offline.js';

marcarAmbiente(); // app tester (/teste/): faixa no topo e dados separados

export const APP_VERSION = '1.5.0';

let diaDaRotina = null;

async function pedirPersistencia() {
  try {
    if (navigator.storage && navigator.storage.persist) {
      const ja = await navigator.storage.persisted();
      if (!ja) await navigator.storage.persist();
    }
  } catch (e) { /* navegador sem suporte */ }
}

async function executarRotina() {
  const perfil = await obterPerfil();
  if (!perfil) return;
  sincronizarNome(perfil.nome);
  diaDaRotina = hoje();
  await rotinaDiaria();
  aplicarTemaGuardado();
}

// Se o app ficar aberto de um dia para o outro, refaz a rotina ao voltar.
function observarViradaDeDia() {
  document.addEventListener('visibilitychange', async () => {
    if (document.visibilityState !== 'visible') return;
    if (diaDaRotina && diaDaRotina !== hoje()) {
      await executarRotina();
      renderizar();
    }
  });
}

async function boot() {
  aplicarCeu();
  aplicarVisual();
  ligarRelogioCeu();
  aplicarLetra();
  aplicarTema();
  captarPedidoDeInstalacao();
  aplicarPreferencias();
  aplicarModoLeve();
  registrarComAvisoDeVersao();
  observarRedeEAtualizacao();
  await pedirPersistencia();
  await escolherAluno(document.getElementById('conteudo')); // celular compartilhado: antes de abrir o banco
  try {
    await carregarConteudo(APP_VERSION);
  } catch (erro) {
    document.getElementById('conteudo').innerHTML =
      '<div class="card card--alerta"><h2>Sem conexão</h2>' +
      '<p>Abra o aplicativo uma vez com internet para baixar o conteúdo.</p></div>';
    return;
  }
  try {
    await carregarConteudo2027();
  } catch (erro) { /* as telas de hoje seguem com os blocos */ }
  await executarRotina();
  observarViradaDeDia();
  ligarImagens();
  iniciarRouter();
  medirFluidez(); // P1d: celular lento liga o modo leve (vale já e nas próximas aberturas)
  sincronizarImagens().catch(() => { /* sem internet ou sem imagens: segue sem avisar */ });
}

boot();
