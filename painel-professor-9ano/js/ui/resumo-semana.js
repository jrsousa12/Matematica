// "Resumo da semana": o texto para copiar, compartilhar ou imprimir. Os nomes só entram se o professor marcar.
import { resumoDaSemana } from '../analytics/hoje.js';
import { abrir, ligar } from './janela.js';

export function abrirResumo(dados) {
  const d = abrir('Resumo da semana', `<label class="linha-marcar"><input type="checkbox" id="com-nomes"> Incluir os nomes dos alunos</label>
    <pre class="resumo-texto" id="resumo-texto"></pre>
    <div class="barra-acao nao-imprimir"><button type="button" class="botao botao--primario" id="resumo-copiar">Copiar</button>
      ${navigator.share ? '<button type="button" class="botao" id="resumo-enviar">Compartilhar</button>' : ''}
      <button type="button" class="botao" data-imprimir>Imprimir</button></div>`);
  ligar(d);
  const texto = d.querySelector('#resumo-texto'), aviso = d.querySelector('#janela-aviso');
  const montar = () => { texto.textContent = resumoDaSemana({ ...dados, comNomes: d.querySelector('#com-nomes').checked }); };
  d.querySelector('#com-nomes').addEventListener('change', montar);
  d.querySelector('#resumo-copiar').addEventListener('click', async () => {
    try { await navigator.clipboard.writeText(texto.textContent); aviso.textContent = 'Copiado. Cole onde quiser.'; }
    catch { aviso.textContent = 'Este navegador não deixou copiar. Selecione o texto e copie à mão.'; }
  });
  d.querySelector('#resumo-enviar')?.addEventListener('click', () => { navigator.share({ text: texto.textContent }).catch(() => {}); });
  montar();
}
