// Modo leve (repaginação P1d): em celular lento, marca <html data-leve="on"> e o css/configuracoes.css corta
// as animações pesadas (confete, brilhos, estrelas que pulsam, balanços); as transições curtas ficam.
// Pistas: o que o aparelho diz de si e a fluidez medida depois que a primeira tela abre (js/motor/modo-leve.js).
// A medição fica guardada, para o modo leve valer logo na próxima abertura. Também o cartão de Configurações.
import { decidirLeve, fluidezRuim } from '../motor/modo-leve.js';
import { lerModoLeve, gravarModoLeve, lerLentoMedido, gravarLentoMedido } from '../db/preferencias.js';

export const modoLeveLigado = () => document.documentElement.dataset.leve === 'on';

export function sinaisDoAparelho(nav = navigator) {
  return { nucleos: nav.hardwareConcurrency, memoria: nav.deviceMemory, economia: nav.connection?.saveData };
}

export function aplicarModoLeve() {
  const leve = decidirLeve({ escolha: lerModoLeve(), sinais: sinaisDoAparelho(), medidoLento: lerLentoMedido() });
  if (leve) document.documentElement.dataset.leve = 'on';
  else delete document.documentElement.dataset.leve;
  return leve;
}

// Mede os quadros por `duracao` ms, depois de `espera` ms (o fim da carga da tela não conta).
// Se o app for para o fundo no meio, não guarda nada (o navegador para os quadros e a medida seria falsa).
export function medirFluidez({ espera = 500, duracao = 3000 } = {}) {
  return new Promise((resolve) => {
    if (lerModoLeve() === 'completo') { resolve(null); return; }
    setTimeout(() => {
      const intervalos = [];
      let inicio = null, anterior = null, escondeu = document.hidden;
      const quadro = (t) => {
        if (document.hidden) escondeu = true;
        if (anterior === null) inicio = t;
        else intervalos.push(t - anterior);
        anterior = t;
        if (t - inicio < duracao && !escondeu) { requestAnimationFrame(quadro); return; }
        if (escondeu) { resolve(null); return; }
        const lento = fluidezRuim(intervalos);
        gravarLentoMedido(lento);
        aplicarModoLeve();
        resolve(lento);
      };
      requestAnimationFrame(quadro);
    }, espera);
  });
}

// Cartão de Configurações: só aparece com o modo leve ligado sozinho ou com as animações completas escolhidas.
export function cartaoModoLeve() {
  const completo = lerModoLeve() === 'completo';
  if (!completo && !modoLeveLigado()) return '';
  return `<section class="card pilha-sm" id="cartao-modo-leve">
    <h2>Modo leve</h2>
    <p class="pequeno suave" id="modo-leve-texto">${completo
    ? 'Você escolheu as animações completas, mesmo que o celular fique lento.'
    : 'Modo leve ligado: seu celular parece lento, então cortamos as animações mais pesadas.'}</p>
    <button type="button" class="botao botao--secundario botao--compacto" id="modo-leve-trocar"
      data-modo="${completo ? 'auto' : 'completo'}">${completo ? 'Voltar ao automático' : 'Usar animações completas'}</button>
  </section>`;
}

export function ligarModoLeve(container) {
  const botao = container.querySelector('#modo-leve-trocar');
  botao?.addEventListener('click', () => {
    gravarModoLeve(botao.dataset.modo);
    aplicarModoLeve();
    container.querySelector('#cartao-modo-leve').outerHTML = cartaoModoLeve() || '<span hidden id="cartao-modo-leve"></span>';
    ligarModoLeve(container);
  });
}
