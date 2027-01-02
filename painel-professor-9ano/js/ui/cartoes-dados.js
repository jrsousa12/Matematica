// Cartões de dados da aba Configurações: cópia de segurança, limpar este computador e apagar a turma (Firebase N5).
import { apagadosDepois, resetarDados, restaurarBackup, situacaoDaCopia, validarBackup } from '../db/backup.js';
import { nuvemExiste } from '../nuvem/config.js';
import { semReceber } from '../nuvem/receber.js';
import { formatarDiaBr, isoLocal } from '../util/datas.js';
import { juntarNomes } from '../planejar/chamada.js';
import { pedirParaApagarTurma, tomarRetomada } from './janela-apagar.js';
import { copiarAgora, haDias } from './lembrete-copia.js';
import { abrir, ligar } from './janela.js';
import { htmlDobra } from './dobra.js';

const ultimaCopia = async () => {
  const { dias } = await situacaoDaCopia();
  return dias === null ? 'Nenhuma cópia baixada neste computador.' : `Última cópia: ${haDias(dias)}.`;
};

export const htmlCopia = async () => htmlDobra('cartao-copia', 'Cópia de segurança', `<span id="ultima-copia">${await ultimaCopia()}</span>`, `
    <p>A cópia guarda alunos, nomes, respostas e configurações em um arquivo. Quem abrir o arquivo vê os nomes: guarde em um lugar só seu.</p>
    <p><button type="button" class="botao botao--principal" id="baixar-backup">Baixar cópia</button>
    <label class="botao">Restaurar uma cópia<input type="file" id="arquivo-backup" accept=".json,application/json" hidden></label></p>
    <p class="suave" id="aviso-backup" role="status"></p>`);

export const htmlApagar = () => `${htmlDobra('cartao-limpar', 'Limpar este computador', 'Tira os alunos só daqui', `
    <p>Tira os alunos, a lista da turma e o histórico só daqui. O que está na nuvem continua lá e volta quando você receber de novo. As configurações ficam. Baixe uma cópia antes.</p>
    <p><button type="button" class="botao botao--perigo" id="resetar">Limpar este computador</button></p>
    <p class="suave" id="aviso-reset" role="status"></p>`)}
  ${nuvemExiste() ? htmlDobra('cartao-apagar-turma', 'Apagar a turma', 'Fim do ano: apaga aqui e na nuvem', `
    <p>Para o fim do ano (janeiro de 2028) ou se a escola pedir. Apaga da nuvem e deste computador o progresso de todos, e desliga todos os celulares.</p>
    <p><button type="button" class="botao botao--perigo" id="apagar-turma">Apagar a turma</button></p>`) : ''}`;

function perguntarRestauracao(copia, saem) {
  const quando = new Date(copia.gerado_em);
  const dia = Number.isNaN(quando.getTime()) ? '' : ` de ${formatarDiaBr(isoLocal(quando)).slice(0, 5)}`;
  const n = saem.length;
  const j = abrir(dia ? `Restaurar a cópia${dia}?` : 'Restaurar esta cópia?', `<p>Tudo o que está no painel agora é trocado pelo que está na cópia.</p>
    ${n ? `<p class="mensagem"><strong>${n === 1 ? '1 aluno desta turma foi apagado' : `${n} alunos desta turma foram apagados`} depois desta cópia</strong> (${n === 1 ? 'número' : 'números'} ${juntarNomes(saem.map(String))}). ${n === 1 ? 'Ele não volta.' : 'Eles não voltam.'}</p>` : ''}
    <div class="botoes"><button class="botao botao--principal" type="button" data-faz="restaurar">Restaurar</button><button class="botao" type="button" data-fechar>Desistir</button></div>`);
  ligar(j, {
    restaurar: async () => {
      try { await semReceber(() => restaurarBackup(copia)); } catch (erro) { console.error(erro); return 'Não foi possível restaurar esta cópia. O painel ficou como estava.'; }
      location.reload();
      return undefined;
    }
  });
}

// terminou(frase): a aba se redesenha com o aviso.
export function ligarDados(el, terminou) {
  const aviso = el.querySelector('#aviso-backup');

  el.querySelector('#baixar-backup').addEventListener('click', async () => {
    aviso.textContent = await copiarAgora();
    el.querySelector('#ultima-copia').textContent = await ultimaCopia();
  });

  el.querySelector('#arquivo-backup').addEventListener('change', async (e) => {
    const arquivo = e.target.files[0];
    e.target.value = '';
    if (!arquivo) return;
    try {
      const copia = JSON.parse(await arquivo.text());
      const erros = validarBackup(copia);
      if (erros.length) { aviso.textContent = erros[0]; return; }
      aviso.textContent = '';
      const saem = (await apagadosDepois(copia)).filter((a) => a.onde === 'tudo').map((a) => a.numero);
      perguntarRestauracao(copia, [...new Set(saem)].sort((a, b) => a - b));
    } catch (erro) {
      console.error(erro);
      aviso.textContent = 'Não foi possível ler este arquivo como backup.';
    }
  });

  el.querySelector('#resetar').addEventListener('click', async () => {
    if (!confirm('Tirar deste computador TODOS os alunos, a lista da turma e o histórico de importação? Isso não pode ser desfeito.')) return;
    await semReceber(resetarDados);
    el.querySelector('#aviso-reset').textContent = 'Dados dos alunos apagados deste computador.';
  });

  el.querySelector('#apagar-turma')?.addEventListener('click', () => pedirParaApagarTurma(terminou));
  const volta = tomarRetomada('config');
  if (volta && nuvemExiste()) pedirParaApagarTurma(terminou, volta.volta);
}
