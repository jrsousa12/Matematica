// O cartão "Publicar para os alunos" da tela Liberar: um toque e os celulares ligados recebem, sem passar pelo GitHub.
import { nuvemExiste } from '../nuvem/config.js';
import { entrou, sair } from '../nuvem/entrada.js';
import { publicarCalendario } from '../nuvem/calendario.js';
import { db } from '../db/schema.js';
import { formatarDataHoraBr } from '../util/datas.js';

const ERROS = {
  rede: 'Sem internet agora. Tente de novo quando ela voltar.',
  negado: 'A nuvem recusou. Confira se as regras novas do banco já foram publicadas.',
  login: 'Seu acesso venceu. Entre de novo na tela Chamada.'
};

const ultima = (quando) => (quando ? `Última publicação: ${formatarDataHoraBr(quando)}.` : 'Ainda não publicada por aqui.');

export function htmlPublicar(quando) {
  const pode = nuvemExiste() && entrou();
  const comoEntrar = nuvemExiste() ? '<p>Para publicar, <a href="#/turma">entre com sua conta na tela Chamada</a>.</p>'
    : '<p class="suave">A nuvem ainda não está ligada neste painel. Por enquanto, use o arquivo calendario.json: está em "Sem a nuvem", no fim desta tela.</p>';
  return `<h2>Publicar para os alunos</h2>
    <p class="suave">Os celulares ligados a você recebem na próxima vez que abrirem o app com internet.</p>
    ${pode ? '<button type="button" class="botao botao--primario" id="publicar-liberacao">Publicar agora</button>' : comoEntrar}
    <p class="suave" id="publicado" role="status">${ultima(quando)}</p>`;
}

export function ligarPublicar(el, calendario, config) {
  const botao = el.querySelector('#publicar-liberacao');
  botao?.addEventListener('click', async () => {
    const aviso = el.querySelector('#publicado');
    botao.disabled = true;
    aviso.textContent = 'Publicando...';
    try {
      await publicarCalendario(config.turma_codigo, calendario());
      const agora = new Date().toISOString();
      await db.config.put({ key: 'liberacao_publicada', value: agora });
      aviso.textContent = ultima(agora);
    } catch (erro) {
      if (erro.tipo === 'login') sair();
      if (!erro.tipo) console.error(erro);
      aviso.textContent = ERROS[erro.tipo] ?? 'Não deu para publicar. Tente de novo.';
    }
    botao.disabled = false;
  });
}
