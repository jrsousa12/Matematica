// Etapa 10 (itens restantes): Atividades em casa (F10.3), Diário (F10.5), Comparar lado a lado (F10.6) e Passo a passo de contas (F10.8).

import * as repo from '../db/progress-repo.js';
import { hoje, isoLocal } from '../util/datas.js';
import { esc } from './comum.js';
import { ICONES } from './icones.js';
import { desenhoEstudo, desenhoComparar, azulejo } from './desenhos-estudo.js';
import { simboloHabilidade } from './simbolos-habilidade.js';

const ATIVIDADES = [
  { id: 'a1', desenho: 'barbante', titulo: 'Triângulo 3-4-5 com barbante', desc: 'Meça 30 cm, 40 cm e 50 cm num barbante e forme um ângulo reto no canto de uma mesa.' },
  { id: 'a2', desenho: 'etiqueta', titulo: 'Desconto real no mercado', desc: 'Anote o preço de 2 produtos com desconto e calcule quantos % realmente baixou.' },
  { id: 'a3', desenho: 'caixote', titulo: 'Volume de uma caixa', desc: 'Meça largura, altura e profundidade de uma caixa em casa e calcule o volume em cm³.' },
  { id: 'a4', desenho: 'familia', titulo: 'Pesquisa rápida na família', desc: 'Pergunte um dado numérico a 5 pessoas e calcule a média e a mediana.' }
];

// Cada lado: [desenho, nome, texto]; o texto pode ter <br>.
const COMPARAR = [
  { titulo: 'Função Afim × Quadrática', lados: [['afim', 'Afim', 'f(x) =<br>ax + b<br>reta, grau 1'], ['quadratica', 'Quadrática', 'f(x) =<br>ax²&nbsp;+&nbsp;bx&nbsp;+&nbsp;c<br>parábola, grau 2']] },
  { titulo: 'Juros Simples × Compostos', lados: [['simples', 'Simples', 'Sempre sobre o capital inicial (M = C + C·i·t)'], ['compostos', 'Compostos', 'Juros sobre juros a cada período (M = C·(1+i)^t)']] },
  { titulo: 'Média × Mediana × Moda', lados: [['media', 'Média', 'soma dividida pelo total'], ['mediana', 'Mediana', 'valor central'], ['moda', 'Moda', 'o mais frequente']] },
  { titulo: 'Perímetro × Área × Volume', lados: [['perimetro', 'Perímetro', 'contorno (cm)'], ['area', 'Área', 'superfície (cm²)'], ['volume', 'Volume', 'espaço interno (cm³)']] }
];

const CONTAS = [
  { hab: '9N1.7', titulo: 'Soma de frações com denominadores diferentes', passos: ['1/3 + 1/4', 'MMC(3, 4) = 12', '4/12 + 3/12 = 7/12'] },
  { hab: '9N2.3', titulo: 'Porcentagem de um valor (15% de 240)', passos: ['10% de 240 = 24', '5% de 240 = 12 (metade de 10%)', '15% = 24 + 12 = 36'] },
  { hab: '9A2.1', titulo: 'Regra de três simples (4 cadernos = R$ 36; 7 cadernos = ?)', passos: ['4 / 7 = 36 / x', '4x = 7 × 36 = 252', 'x = 252 / 4 = R$ 63'] }
];

const SECOES = [['casa', 'Em casa'], ['comparar', 'Comparar'], ['contas', 'Passo a passo'], ['diario', 'Diário']];

// Itens para a busca da aba Estudar (P2c): { titulo, secao, aba }.
export const itensExtras = () => [[ATIVIDADES, 'casa'], [COMPARAR, 'comparar'], [CONTAS, 'contas']]
  .flatMap(([lista, aba]) => lista.map((x) => ({ titulo: x.titulo, aba, secao: `Materiais extras · ${SECOES.find((s) => s[0] === aba)[1]}` })));

export async function render(container, params = []) {
  let aba = SECOES.some((s) => s[0] === params[0]) ? params[0] : 'casa';
  const desenhar = async () => {
    const feitas = (await repo.obterConfig('atividades_casa')) || {};
    const diario = (await repo.obterConfig('diario_aluno')) || [];
    let corpo = '';
    if (aba === 'casa') {
      corpo = ATIVIDADES.map((a) => `<section class="card pilha-sm"><div class="cartao-topo">${azulejo(desenhoEstudo(a.desenho))}<strong>${esc(a.titulo)}</strong></div>
        <p class="pequeno">${esc(a.desc)}</p>
        ${feitas[a.id] ? `<p class="pequeno feita">${ICONES.certo || ''}<span>Feita em ${feitas[a.id]}</span></p>` : `<div><button type="button" class="botao botao--compacto" data-fiz="${a.id}">Fiz!</button></div>`}</section>`).join('');
    } else if (aba === 'diario') {
      corpo = `<section class="card pilha-sm"><div class="cartao-topo">${azulejo(desenhoEstudo('diario'))}<label for="d-txt"><strong>O que aprendi hoje</strong></label></div>
        <textarea id="d-txt" class="campo-busca" rows="3" placeholder="Escreva uma anotação curta..."></textarea>
        <button type="button" class="botao" id="d-salvar">Salvar anotação</button></section>
        ${diario.slice().reverse().map((d) => `<section class="card pilha-sm"><span class="etiqueta">${esc(d.data)}</span><p class="pequeno">${esc(d.texto)}</p></section>`).join('')}`;
    } else if (aba === 'comparar') {
      corpo = COMPARAR.map((c) => `<section class="card pilha-sm"><strong>${esc(c.titulo)}</strong>
        <div class="comparar comparar--${c.lados.length}">${c.lados.map(([d, nome, texto]) => `<div class="comparar__lado">${desenhoComparar(d)}<strong>${nome}</strong><span class="pequeno">${texto}</span></div>`).join('')}</div></section>`).join('');
    } else {
      corpo = CONTAS.map((c) => `<section class="card pilha-sm"><div class="cartao-topo">${simboloHabilidade(c.hab)}<strong>${esc(c.titulo)}</strong></div>
        <ol class="etapas pequeno">${c.passos.map((p) => `<li>${esc(p)}</li>`).join('')}</ol></section>`).join('');
    }
    container.innerHTML = `<div class="pilha">
      <h1 class="sr">Materiais extras</h1>
      <div class="jogos-abas abas-extras" role="tablist">${SECOES.map(([k, rot]) =>
        `<button type="button" role="tab" data-aba="${k}" aria-selected="${aba === k}">${rot}</button>`).join('')}</div>${corpo}</div>`;
    container.querySelectorAll('[data-aba]').forEach((b) => { b.onclick = () => { aba = b.dataset.aba; desenhar(); }; });
    container.querySelectorAll('[data-fiz]').forEach((b) => {
      b.onclick = async () => { feitas[b.dataset.fiz] = hoje(); await repo.definirConfig('atividades_casa', feitas); desenhar(); };
    });
    container.querySelector('#d-salvar')?.addEventListener('click', async () => {
      const txt = container.querySelector('#d-txt').value.trim();
      if (!txt) return;
      diario.push({ data: isoLocal().slice(0, 10), texto: txt });
      await repo.definirConfig('diario_aluno', diario.slice(-30));
      desenhar();
    });
  };
  await desenhar();
}
