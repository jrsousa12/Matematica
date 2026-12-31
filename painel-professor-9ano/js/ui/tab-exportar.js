// Aba Exportar: relatório dos alunos (período e situação) e relatório por habilidade, em CSV ou PDF.
// Só desenha; os dados vêm de js/reports/ e js/analytics/.

import { lerBase } from '../db/teacher-repo.js';
import { lerConfig } from '../db/schema.js';
import { calcularTurma } from '../analytics/metrics.js';
import {
  filtrarPorSituacao, montarLinhas, tituloRelatorio, nomeArquivo, COLUNAS_HABILIDADES, linhasHabilidades, nomeArquivoHabilidades
} from '../reports/dados-relatorio.js';
import { resumoPorHabilidade } from '../analytics/habilidades.js';
import { carregarConteudo } from '../conteudo/carregar.js';
import { gerarCsv, baixarCsv } from '../reports/csv-exporter.js';
import { gerarPdf } from '../reports/pdf-exporter.js';
import { formatarDataHoraBr, formatarDiaBr, hoje, isoLocal } from '../util/datas.js';

export async function renderizar(el) {
  const [base, config, conteudo] = await Promise.all([lerBase(), lerConfig(), carregarConteudo()]);
  if (!base.length) {
    el.innerHTML = '<h1>Exportar</h1><section class="cartao"><p>Ainda não há alunos. Importe os arquivos na aba <a href="#/importar">Importar</a>.</p></section>';
    return;
  }
  el.innerHTML = `<h1>Exportar</h1><section class="cartao"><h2>Relatório da turma</h2>
    <form class="filtros" id="filtros">
      <label>Período<select name="tipo"><option value="inicio">Desde o início</option><option value="30d">Últimos 30 dias</option><option value="personalizado">Personalizado</option></select></label>
      <label class="so-personalizado">De<input type="date" name="de"></label>
      <label class="so-personalizado">Até<input type="date" name="ate"></label>
      <label>Situação<select name="situacao"><option value="todos">Todos os alunos</option><option value="risco">Todos que não estão em dia</option><option value="atencao">Só acompanhar</option><option value="ok">Só em dia</option></select></label>
    </form>
    <p class="suave" id="previa" aria-live="polite"></p>
    <p><button type="button" class="botao" id="csv">Baixar CSV</button> <button type="button" class="botao" id="pdf">Baixar PDF</button></p>
    <p class="suave" id="aviso" role="status"></p></section>
    <section class="cartao"><h2>Relatório por habilidade</h2>
    <p class="suave">Uma linha por habilidade praticada: quantos alunos em reforço, prática e dominada, e o acerto da turma.</p>
    <p><button type="button" class="botao" id="csv-hab">Baixar CSV</button> <button type="button" class="botao" id="pdf-hab">Baixar PDF</button></p>
    <p class="suave" id="aviso-hab" role="status"></p></section>`;
  const form = el.querySelector('#filtros');
  const aviso = el.querySelector('#aviso');

  function dados() {
    const filtro = { tipo: form.tipo.value, de: form.de.value, ate: form.ate.value };
    const turma = calcularTurma(base, filtro, hoje(), config);
    const alunos = filtrarPorSituacao(turma.alunos, form.situacao.value);
    return { turma, linhas: montarLinhas(alunos, base) };
  }
  function atualizar() {
    const { turma, linhas } = dados();
    el.classList.toggle('periodo-personalizado', form.tipo.value === 'personalizado');
    el.querySelector('#previa').textContent =
      `Período: ${formatarDiaBr(turma.periodo.inicio)} a ${formatarDiaBr(turma.periodo.fim)}. O relatório terá ${linhas.length} aluno(s).`;
    aviso.textContent = '';
  }
  el.querySelector('#csv').addEventListener('click', () => {
    const { linhas } = dados();
    baixarCsv(gerarCsv(linhas), nomeArquivo(config, hoje(), 'csv'));
    aviso.textContent = 'CSV gerado.';
  });
  el.querySelector('#pdf').addEventListener('click', async () => {
    const { turma, linhas } = dados();
    aviso.textContent = 'Gerando o PDF...';
    try {
      await gerarPdf({ titulo: tituloRelatorio(config, turma.periodo), geradoEm: formatarDataHoraBr(isoLocal()), linhas, nome: nomeArquivo(config, hoje(), 'pdf') });
      aviso.textContent = 'PDF gerado.';
    } catch (erro) {
      console.error(erro);
      aviso.textContent = 'Não foi possível gerar o PDF. Use o CSV ou veja o console do navegador.';
    }
  });
  const avisoHab = el.querySelector('#aviso-hab');
  const linhasHab = () => linhasHabilidades(resumoPorHabilidade(base, conteudo.habilidades));
  el.querySelector('#csv-hab').addEventListener('click', () => {
    baixarCsv(gerarCsv(linhasHab(), COLUNAS_HABILIDADES), nomeArquivoHabilidades(config, hoje(), 'csv'));
    avisoHab.textContent = 'CSV gerado.';
  });
  el.querySelector('#pdf-hab').addEventListener('click', async () => {
    avisoHab.textContent = 'Gerando o PDF...';
    try {
      await gerarPdf({
        titulo: `Turma ${config.turma_codigo} (${config.turma_nome})`, geradoEm: formatarDataHoraBr(isoLocal()), linhas: linhasHab(),
        nome: nomeArquivoHabilidades(config, hoje(), 'pdf'), colunas: COLUNAS_HABILIDADES,
        cabecalho: 'Relatório por habilidade - Matemática 9º ano', contagem: 'habilidade(s)', colunaSituacao: -1
      });
      avisoHab.textContent = 'PDF gerado.';
    } catch (erro) {
      console.error(erro);
      avisoHab.textContent = 'Não foi possível gerar o PDF. Use o CSV ou veja o console do navegador.';
    }
  });
  form.addEventListener('input', atualizar);
  form.addEventListener('submit', (e) => e.preventDefault());
  atualizar();
}
