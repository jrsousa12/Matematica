// Aba Documentos: termo LGPD e avaliação diagnóstica em PDF, prontos para abrir e imprimir (funcionam sem internet).
// Os PDFs ficam em documentos/ e são gerados por ferramentas/gerar-documentos.mjs.

import { esc } from './comum.js';

const DOCUMENTOS = [
  {
    titulo: 'Termo de ciência e autorização (LGPD)',
    quando: 'Semana -1',
    descricao: 'Uma folha por aluno, assinada pelo responsável antes de liberar o app. Fala do código gerado pelo aplicativo, sem RA.',
    arquivos: [['Termo (1 folha)', 'termo-lgpd.pdf']]
  },
  {
    titulo: 'Avaliação diagnóstica',
    quando: 'Pré na Semana -1 e Pós na Semana 11',
    descricao: '20 questões de estilo SAEB, 2 por bloco, em 4 folhas. Anote o nome do aluno na prova para cruzar com o código do painel.',
    arquivos: [
      ['Versão A (Pré)', 'avaliacao-diagnostica-versao-a-pre.pdf'],
      ['Versão B (Pós)', 'avaliacao-diagnostica-versao-b-pos.pdf'],
      ['Gabarito (só professor)', 'avaliacao-diagnostica-gabarito.pdf']
    ]
  }
];

function cartao(d) {
  const botoes = d.arquivos.map(([rotulo, arq]) => `<li><span>${esc(rotulo)}</span>
    <a class="botao" href="documentos/${esc(arq)}" target="_blank" rel="noopener">Abrir para imprimir</a>
    <a class="botao" href="documentos/${esc(arq)}" download>Baixar PDF</a></li>`).join('');
  return `<section class="cartao"><h2>${esc(d.titulo)}</h2>
    <p class="suave">Quando usar: ${esc(d.quando)}</p><p>${esc(d.descricao)}</p>
    <ul class="lista-documentos">${botoes}</ul></section>`;
}

export async function renderizar(el) {
  el.innerHTML = `<h1>Documentos</h1>
    <p class="suave">Abra o PDF e use Imprimir (Ctrl+P). Imprima em A4, sem redimensionar. O gabarito é só para você.</p>
    ${DOCUMENTOS.map(cartao).join('')}`;
}
