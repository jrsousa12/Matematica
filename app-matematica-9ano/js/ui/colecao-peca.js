// Peças da "Minha coleção": os números de cada coleção, o desenho que a representa (em silhueta enquanto o aluno não tem
// nenhum item) e o cartão do Perfil que leva até ela.
import { resumoColecao } from '../motor/colecao.js';
import { resumoConquistas } from '../motor/conquistas.js';
import { resumoSelos } from '../motor/selos.js';
import { ACESSORIOS, arquivoAcessorio } from '../motor/acessorios.js';
import { contagensDasConquistas } from '../db/conquistas-repo.js';
import { acessoriosGanhos } from '../db/bau-repo.js';
import { listarHabilidades, listarDominioHab } from '../db/hab-repo.js';
import { figurinhasDoAlbum } from '../motor/album.js';
import { carregarCartas } from '../util/extras.js';
import { desenhoConquista } from './conquistas-desenho.js';
import { desenhoSelo } from './selos.js';
import { desenhoCarta } from './cartas-svg.js';
import { svgFigurinha } from './album-svg.js';
import { htmlTrofeu } from './chefao-svg.js';
import { formatarNumero } from './comum.js';

// r: resumoPerfil(). Devolve { r, resumo, contagens, conquistas, ganhos, artes }.
export async function dadosDaColecao(r) {
  const [contagens, ganhos, cartas, habilidades, dominio] = await Promise.all([
    contagensDasConquistas(), acessoriosGanhos(), carregarCartas(), listarHabilidades(), listarDominioHab()]);
  const conquistas = resumoConquistas(r.badges, contagens);
  const selos = resumoSelos(r.selos);
  const trofeus = r.trofeus.filter((t) => t.conquistado);
  const resumo = resumoColecao({
    figurinhas: [r.album.coladas, r.album.total], cartas: [contagens.cartas, cartas.length],
    trofeus: [trofeus.length, r.trofeus.length], selos: [selos.ganhos, selos.total],
    conquistas: [conquistas.ganhas, conquistas.total], acessorios: [ganhos.length, ACESSORIOS.length]
  });
  const colada = figurinhasDoAlbum(habilidades, dominio).find((f) => f.colada);
  const areaComSelo = selos.areas.find((a) => a.ganhos) ?? selos.areas[0];
  const ganha = conquistas.grupos.flatMap((g) => g.itens).find((c) => c.ganha);
  // Sem o conteúdo ou as cartas (primeira abertura com internet ruim), a peça fica sem desenho e o Perfil abre assim mesmo.
  const figurinha = colada?.codigo ?? habilidades[0]?.codigo;
  const artes = {
    figurinhas: figurinha ? svgFigurinha(figurinha, colada ? 'vibrante' : null) : '',
    cartas: cartas.length ? desenhoCarta(cartas[0], contagens.cartas ? 'vibrante' : null) : '',
    trofeus: htmlTrofeu(trofeus[0]?.bimestre ?? 1, trofeus.length > 0),
    selos: desenhoSelo(areaComSelo.id, areaComSelo.ganhos || 1, { ganho: areaComSelo.ganhos > 0 }),
    conquistas: desenhoConquista(ganha?.id ?? 'primeiro_passo', Boolean(ganha)),
    acessorios: `<span class="${ganhos.length ? '' : 'acessorio--falta'}"><img src="${arquivoAcessorio(ganhos[0] ?? ACESSORIOS[0].id)}" alt=""></span>`
  };
  return { r, resumo, contagens, conquistas, ganhos, artes };
}

export const arte = (desenho) => `<span class="colecao-arte" aria-hidden="true">${desenho}</span>`;
export const barra = (percentual) => `<span class="barra-progresso" aria-hidden="true"><span style="width:${percentual}%"></span></span>`;

export function cartaoColecao({ resumo, artes }) {
  const fila = ['figurinhas', 'cartas', 'trofeus', 'selos', 'conquistas'].map((id) => arte(artes[id])).join('');
  return `<section class="card pilha-sm" id="cartao-colecao">
    <div class="linha linha--entre"><h2>Minha coleção</h2><span class="pequeno suave">${formatarNumero(resumo.tem)} de ${formatarNumero(resumo.total)}</span></div>
    <div class="colecao-fila">${fila}</div>${barra(resumo.percentual)}
    <a class="botao botao--secundario botao--compacto" href="#/colecao">Ver a coleção</a>
  </section>`;
}
