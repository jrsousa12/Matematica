// Texto único sobre os dados do aluno (aprovado pelo professor em 27/12/2026): cadastro e Perfil > Privacidade.
// A frase "Por enquanto" some sozinha quando o banco na nuvem existir (nuvem/config.js).

import { nuvemExiste } from '../nuvem/config.js';

export const htmlAvisoDados = () => `
  <p class="pequeno">Este app foi feito pelo seu professor para a prática de exercícios.
    Ele <strong>não coleta e-mail, telefone, fotos ou localização</strong>.</p>
  <p class="pequeno"><strong>No seu celular:</strong> ficam o seu nome, as respostas, os pontos e as medalhas.</p>
  <p class="pequeno"><strong>No banco de dados do professor:</strong> se ele der um código e você ligar o celular, vão pela
    internet a turma, o número da chamada, as respostas e os pontos. <strong>O seu nome não vai.</strong> O que você escreve nas atividades abertas
    também vai para o professor. O banco é um serviço
    do Google (Firebase), guardado em São Paulo. O controle de acesso funciona nos Estados Unidos e guarda um número
    aleatório e dados técnicos da conexão.</p>
  ${nuvemExiste() ? '' : '<p class="pequeno">Por enquanto o banco está desligado: você exporta um arquivo e entrega ao professor.</p>'}
  <p class="pequeno">Só o professor vê os seus dados. Não há ranking nem exposição pública. O responsável pode pedir para apagar tudo.</p>`;
