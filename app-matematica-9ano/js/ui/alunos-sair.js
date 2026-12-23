// Celular compartilhado: "Sair deste celular" (rota sair-do-celular, aberta pelo Perfil com 2 ou mais alunos).
// Avisa para exportar, pede a senha e apaga só o aluno que está usando o app.
import { esc } from './comum.js';
import { pedirSenha } from './teclado-senha.js';
import { abrirExportacao } from './exportar.js';
import { conferirSenha, lerAlunos } from '../db/alunos-aparelho.js';
import { sairDesteCelular } from '../db/alunos-remover.js';
import { obterPerfil } from '../db/progress-repo.js';
import { resumoPerfil } from '../motor/resumos.js';
import { precisaEscolher, primeiroNome } from '../motor/alunos-aparelho.js';
import { NUMERO_ATIVO } from '../util/aluno-ativo.js';
import { formatarDiaBr } from '../util/datas.js';

export async function render(container, params, { navegar }) {
  if (!precisaEscolher(lerAlunos())) { navegar('perfil'); return; }
  const { nome } = await obterPerfil();
  const aviso = async () => {
    const ultima = (await resumoPerfil()).exportacao.ultima_exportacao;
    container.innerHTML = `
      <div class="pilha tela-ceu">
        <h1 class="centro" tabindex="-1">Sair deste celular?</h1>
        <section class="card pilha-sm">
          <p><strong>${esc(nome)}, tudo o que você fez aqui será apagado:</strong> pontos, moedas, cartas e habilidades. Não dá para desfazer.</p>
          <p>Exporte antes. Com o arquivo, você recupera o progresso em outro celular.</p>
          ${ultima ? '' : '<p class="sair__alerta" id="nunca-exportou"><strong>Você nunca exportou.</strong> Se sair agora, perde tudo.</p>'}
          <button type="button" class="botao" data-acao="exportar">Exportar agora</button>
          ${ultima ? `<p class="pequeno suave centro" id="ultima-exportacao">Última exportação: ${formatarDiaBr(ultima)}</p>` : ''}
          <button type="button" class="botao botao--secundario sair__apagar" data-acao="apagar">Apagar e sair</button>
        </section>
        <button type="button" class="botao botao--fantasma" data-acao="cancelar">Cancelar</button>
        <p class="pequeno suave centro">Os outros alunos não perdem nada.</p>
      </div>`;
    const ligar = (acao, fn) => container.querySelector(`[data-acao="${acao}"]`).addEventListener('click', fn);
    ligar('exportar', () => abrirExportacao(aviso));
    ligar('apagar', confirmar);
    ligar('cancelar', () => navegar('perfil'));
    container.querySelector('h1').focus({ preventScroll: true });
  };
  const confirmar = () => {
    let falhou = false; // depois de uma falha o banco pode estar fechado: "Cancelar" recarrega o app
    pedirSenha(container, {
      titulo: `Senha de ${primeiroNome(nome)}`, texto: 'Digite a senha para apagar e sair', voltar: 'Cancelar',
      aoVoltar: () => (falhou ? location.reload() : aviso()),
      aoCompletar: async (senha) => {
        if (!(await conferirSenha(NUMERO_ATIVO, senha))) return 'Senha errada. Tente de novo.';
        return sairDesteCelular().catch(() => { falhou = true; return 'Não foi possível apagar agora. Tente de novo.'; });
      }
    });
  };
  await aviso();
}
