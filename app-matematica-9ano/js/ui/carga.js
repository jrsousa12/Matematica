// Tela de abertura (opção C, "sinais em órbita"): cobre o app enquanto ele carrega ou se atualiza. O desenho já está
// no index.html, para aparecer antes do JavaScript; aqui entram a frase, o anel do avanço e a saída. Não atrasa nada.
import { FRASES, avancoDaCarga, situacaoDaCarga } from '../motor/carga.js';
import { perguntarVersao } from './aviso-versao.js';
import { chave } from '../util/ambiente.js';

const VISTA = chave('mat9_versao_vista'); // gravada por aviso-versao.js
const ABRIU = chave('mat9_abriu');
const SAIDA_MS = 400;

const ler = (nome) => { try { return localStorage.getItem(nome); } catch (e) { return null; } };

export function iniciarCarga(doc = document) {
  const tela = doc.getElementById('carga');
  let avanco = 0;
  let acabou = false;

  const frase = (situacao) => {
    const [titulo, resto] = FRASES[situacao];
    tela.dataset.situacao = situacao;
    tela.querySelector('.carga__titulo').textContent = titulo;
    tela.querySelector('.carga__resto').textContent = resto;
  };
  const andar = (etapa, parte) => {
    avanco = Math.max(avanco, avancoDaCarga(etapa, parte));
    // 1.05 - 1.05*avanço: o mesmo traço do anel, escondido por inteiro no 0 e completo no 1.
    if (tela) tela.querySelector('.carga__anel').style.strokeDashoffset = String(1.05 - 1.05 * avanco);
  };

  if (!tela) return { andar, esconder() {}, mostrar() {}, terminar() {} };

  // Lida já, antes de o aviso de versão gravar a nova.
  const versaoVista = ler(VISTA);
  const abriu = ler(ABRIU) === '1';
  frase(situacaoDaCarga({ versaoVista, abriu }));
  perguntarVersao().then((versaoAtual) => {
    if (!acabou) frase(situacaoDaCarga({ versaoVista, versaoAtual, abriu }));
  });
  andar('inicio');

  return {
    andar,
    esconder() { tela.hidden = true; }, // "Quem vai estudar?" precisa da tela livre
    mostrar() { tela.hidden = false; },
    terminar() {
      if (acabou) return;
      acabou = true;
      try { localStorage.setItem(ABRIU, '1'); } catch (e) { /* sem armazenamento */ }
      andar('pronto');
      tela.classList.add('carga--sai'); // some em 0,35 s e já não pega o toque
      setTimeout(() => tela.remove(), SAIDA_MS);
    }
  };
}
