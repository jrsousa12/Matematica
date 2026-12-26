// Boot do painel: abre o banco, grava a configuração padrão e inicia a navegação.

import { garantirConfigPadrao, lerConfig } from './db/schema.js';
import { iniciarRouter } from './router.js';
import { registrarComAvisoDeVersao } from './ui/aviso-versao.js';
import { pedirPinSeNecessario } from './util/pin.js';
import { nuvemExiste } from './nuvem/config.js';
import { lerVolta, concluirEntrada } from './nuvem/entrada.js';
import { receber } from './nuvem/receber.js';
import { definirVolta } from './ui/tab-turma.js';
import { marcarAmbiente } from './util/ambiente.js';

marcarAmbiente(); // painel tester (/teste/): faixa no topo e dados separados

async function iniciar() {
  const volta = nuvemExiste() ? lerVolta() : null; // antes de tudo: tira o comprovante do Google do endereço
  try {
    await pedirPinSeNecessario();
    await garantirConfigPadrao();
    const config = await lerConfig();
    document.getElementById('topo-turma').textContent = `${config.turma_nome} · ${config.turma_codigo}`;
    if (volta) definirVolta(await concluirEntrada(volta));
    iniciarRouter();
    receber(); // nuvem: só se o professor entrou
  } catch (erro) {
    console.error(erro);
    document.getElementById('conteudo').innerHTML =
      '<p role="alert">Não foi possível abrir o banco de dados local. Verifique se o navegador permite armazenamento.</p>';
  }
}

registrarComAvisoDeVersao();
iniciar();
