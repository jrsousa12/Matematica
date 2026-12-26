// Telas "Privacidade e responsáveis" (F1.5) e "Fontes de referência" (F1.6), abertas pelo Perfil: #/sobre/privacidade e #/sobre/fontes.
// Os textos são propostas e seguem o termo de autorização (materiais/termo-lgpd.md); o professor revisa antes da turma.
import { nuvemExiste } from '../nuvem/config.js';

const NUVEM = `<p class="pequeno">Quem recebeu um código do professor envia o progresso pela internet, sozinho, para um serviço do Google
      (Firebase), guardado em São Paulo. Vão a turma, o número da chamada, as respostas e os pontos. <strong>O nome não vai.</strong>
      O controle de acesso funciona nos Estados Unidos e guarda um número aleatório e dados técnicos da conexão.</p>`;

const PRIVACIDADE = () => `
  <section class="card pilha-sm">
    <h2>O que fica guardado</h2>
    <p class="pequeno">O nome do estudante, um código de identificação criado pelo próprio app, as respostas, os pontos,
      as moedas e as medalhas ficam salvos <strong>no celular</strong> do estudante e só saem de lá quando ele exporta o arquivo${nuvemExiste() ? ' ou liga o celular ao professor com um código' : ''}.</p>
  </section>
  <section class="card pilha-sm">
    <h2>O que o app não coleta</h2>
    <p class="pequeno">O app <strong>não coleta e-mail, telefone, fotos ou localização</strong>, não usa cadastro em site
      e não tem anúncios. Depois do primeiro acesso, funciona sem internet.</p>
  </section>
  <section class="card pilha-sm">
    <h2>O que vai ao professor</h2>
    <p class="pequeno">Uma vez por semana, o estudante exporta um arquivo e entrega ao professor. O arquivo serve só para
      o acompanhamento pedagógico da turma. Não há ranking nem exposição pública.</p>
    ${nuvemExiste() ? NUVEM : ''}
  </section>
  <section class="card pilha-sm">
    <h2>Autorização e controle</h2>
    <p class="pequeno">A participação depende do termo de ciência e autorização assinado pelo responsável. O estudante pode
      apagar tudo do celular quando quiser, em Configurações, "Zerar progresso", ou desinstalar o app.
      Dúvidas: fale com o professor da turma.</p>
  </section>`;

const FONTES = [
  ['Matriz de Referência do SAEB, 9º ano do Ensino Fundamental (Inep)', 'As habilidades e a ordem do ano letivo seguem esta matriz.'],
  ['Base Nacional Comum Curricular (BNCC), Matemática, 9º ano (MEC)', 'Os códigos das habilidades são os da matriz alinhada à BNCC.'],
  ['Itens liberados do SAEB e da Prova Brasil (Inep)', 'Inspiram o formato e o nível das questões.'],
  ['Questões autorais do professor', 'As questões e as lições foram escritas, adaptadas ou revisadas pelo professor da turma.'],
  ['Letras Lexend, Baloo 2 e Lilita One', 'Licença SIL Open Font License, guardadas dentro do app.']
];

const cartoesFontes = () => `<section class="card pilha-sm"><ul class="pilha-sm">${FONTES.map(([nome, nota]) =>
  `<li><strong>${nome}</strong><br><span class="pequeno suave">${nota}</span></li>`).join('')}</ul></section>`;

export async function render(container, params = []) {
  const fontes = params[0] === 'fontes';
  container.innerHTML = `
    <div class="pilha">
      <h1>${fontes ? 'Fontes de referência' : 'Privacidade e responsáveis'}</h1>
      ${fontes ? cartoesFontes() : PRIVACIDADE()}
    </div>`;
}

export const cartaoSobre = () => `<section class="card pilha-sm">
    <h2>Sobre o app</h2>
    <a class="botao botao--secundario botao--compacto" href="#/sobre/privacidade">Privacidade e responsáveis</a>
    <a class="botao botao--secundario botao--compacto" href="#/sobre/fontes">Fontes de referência</a>
  </section>`;
