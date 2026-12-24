// Astronauta com fala curta na Correção e no Resultado (P4d). A escolha da pose e da frase é do motor (js/motor/falas.js);
// aqui só se monta o HTML. Se o arquivo de falas ou o desenho falhar, devolve '' e a tela fica como era, sem travar.

import { falaDaCorrecao, falaDasMissoes, falaDoResultado } from '../motor/falas.js';
import { carregarFalas } from '../util/extras.js';
import { carregarPose, htmlMascote } from './mascote.js';
import { hoje } from '../util/datas.js';
import { situacaoPar } from '../db/desafio-repo.js';
import { esc } from './comum.js';

async function montar(fala) {
  const svg = fala && htmlMascote(await carregarPose(fala.pose), 'mascote--respira');
  return svg ? { svg, texto: esc(fala.texto) } : null;
}

const htmlPequena = (m) => `<div class="fala-card"><span class="fala-card__astro fala-card__astro--pequeno">${m.svg}</span><p class="fala-card__balao" role="status">${m.texto}</p></div>`;

// Folha das missões de hoje: astronauta apontando para o balão. '' quando todas estão feitas.
export async function htmlFalaMissoes(p) {
  try {
    const textos = await carregarFalas();
    const m = textos && await montar(falaDasMissoes(textos, p, { dia: hoje() }));
    return m ? htmlPequena(m) : '';
  } catch { return ''; }
}

// Correção: astronauta pequeno e balão ao lado. `vez` = número da questão na sessão (a frase muda a cada questão).
export async function htmlFalaCorrecao(acertou, vez) {
  try {
    const textos = await carregarFalas();
    const m = textos && await montar(falaDaCorrecao(textos, acertou, { dia: hoje(), vez }));
    return m ? htmlPequena(m) : '';
  } catch { return ''; }
}

// Resultado: astronauta grande, balão embaixo. Devolve '' sem as falas (a frase antiga volta no lugar).
export async function htmlFalaResultado(acertos, total) {
  try {
    const textos = await carregarFalas();
    const par = Boolean((await situacaoPar().catch(() => ({ ativo: null }))).ativo);
    const fala = textos && falaDoResultado(textos, acertos, total, { dia: hoje(), par });
    const m = fala && await montar(fala);
    return m ? `<div class="fala-card fala-card--resultado"><span class="fala-card__astro fala-card__astro--grande${fala.pose === 'par' ? ' fala-card__astro--par' : ''}">${m.svg}</span><p class="fala-card__balao" role="status">${m.texto}</p></div>` : '';
  } catch { return ''; }
}
