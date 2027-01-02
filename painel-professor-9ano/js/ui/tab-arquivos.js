// Tela Arquivos (Ajustes): receber os arquivos dos alunos, tirar relatórios e imprimir documentos, uma parte por vez.
import * as receber from './tab-importar.js';
import * as relatorios from './tab-exportar.js';
import * as imprimir from './tab-documentos.js';
import { lerRota } from '../util/rotas.js';
import { htmlPartes, ligarPartes } from './partes.js';

const MODULOS = { receber, relatorios, imprimir };
const PARTES = { receber: 'Receber', relatorios: 'Relatórios', imprimir: 'Imprimir' };

export async function renderizar(el) {
  const pedida = lerRota(location.hash).parte;
  const inicial = Object.hasOwn(PARTES, pedida ?? '') ? pedida : 'receber';
  el.innerHTML = `<h1>Arquivos</h1>${htmlPartes('O que fazer', PARTES, inicial)}<div id="parte"></div>`;
  let vez = 0;
  async function mostrar(parte) {
    const minha = ++vez;
    const corpo = document.createElement('div');
    try {
      await MODULOS[parte].renderizar(corpo);
    } catch (erro) {
      console.error(erro);
      corpo.innerHTML = '<p role="alert">Não foi possível montar esta tela. Veja o console do navegador.</p>';
    }
    if (minha === vez) el.querySelector('#parte').replaceChildren(corpo); // tocou em outra no meio: vale a última
  }
  ligarPartes(el, mostrar, 'arquivos');
  await mostrar(inicial);
}
