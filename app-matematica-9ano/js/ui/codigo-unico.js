// Janela "Tenho um código" (aba Praticar, aprovada em 02/01/2027): um campo só para os códigos S, D, R e T do professor.
// O da trilha (T) só diz "Código aplicado": nenhum rótulo sobre o aluno.
import { lerCodigo } from '../motor/codigo-unico.js';
import { abrirSimuladoCodigo } from '../motor/sessao-simulado.js';
import { abrirRevisao } from '../motor/sessao-revisao.js';
import { definirTrilhaAdaptada } from '../db/hab-repo.js';
import { abrirModal, toast } from './comum.js';

const NAO_CONFERE = 'Código não reconhecido. Confira as letras e os números com o professor.';

// Faz o que o código pede. Devolve { erro } ou { ir, aviso }: a tela a abrir (se houver) e o recado.
async function usar(texto) {
  const lido = lerCodigo(texto);
  if (!lido) return { erro: NAO_CONFERE };
  if (lido.tipo === 'trilha') { await definirTrilhaAdaptada(lido.ligar); return { aviso: 'Código aplicado.' }; }
  if (lido.tipo === 'desafio') return { ir: `desafio/${lido.codigo}` };
  const r = await (lido.tipo === 'revisao' ? abrirRevisao : abrirSimuladoCodigo)(lido.codigo);
  if (r.erro) return { erro: r.erro };
  if (r.feito) return { ir: 'resultado', aviso: 'Você já fez este simulado. Veja o seu resultado.' };
  return { ir: 'pratica', aviso: r.aviso };
}

export function abrirCodigo(navegar) {
  const sair = () => fechar();
  const { el, fechar } = abrirModal(`<h2 id="titulo-codigo">Tenho um código</h2>
    <form class="pilha-sm" id="form-codigo" novalidate>
      <p class="pequeno suave">Digite o código que o professor passou. O app descobre sozinho o que abrir.</p>
      <div class="campo campo-codigo">
        <label for="campo-codigo">Código</label>
        <input id="campo-codigo" name="codigo" autocomplete="off" autocapitalize="characters" spellcheck="false" placeholder="S-7QK2-M9PA" aria-describedby="erro-codigo">
        <span class="erro-campo" id="erro-codigo" role="alert"></span>
      </div>
      <button class="botao" type="submit">Usar código</button>
      <button class="botao botao--fantasma" type="button" data-f>Fechar</button>
    </form>`, { aoFechar: () => removeEventListener('hashchange', sair) });
  el.setAttribute('aria-labelledby', 'titulo-codigo');
  addEventListener('hashchange', sair); // o voltar do celular também fecha
  el.querySelector('[data-f]').addEventListener('click', fechar);
  el.querySelector('form').addEventListener('submit', async (e) => {
    e.preventDefault();
    const botao = e.target.querySelector('[type=submit]');
    botao.disabled = true;
    const r = await usar(e.target.codigo.value);
    botao.disabled = false;
    el.querySelector('#erro-codigo').textContent = r.erro ?? '';
    if (r.erro) return;
    fechar();
    if (r.aviso) toast(r.aviso, 7000);
    if (r.ir) navegar(r.ir);
  });
}
