# Plano: celular compartilhado (23/12/2026)

Prévia aprovada pelo professor ("tudo A", senha de 4 números): https://claude.ai/artifact/Xo3SaG8dVnu11WTp3cGddh
Situação: **aprovado em 23/12/2026, com tudo A.** C1 (app 2.20.0) e C2 (app 2.21.0) feitas no `teste`. C3 (app 2.22.0, painel 1.18.0) feita no `teste`: plano concluído, falta o professor testar no celular.
Prévia da C3 (23/12/2026, aprovada, tudo A: código vale uma vez por celular; quem nunca exportou pode sair, com aviso em destaque): https://claude.ai/artifact/8ZWmzYdQeByMPj9fKo2DPG

## Ideia

Cada aluno tem o seu próprio banco de dados no aparelho. O primeiro continua no banco que já existe: ninguém perde nada
e não há migração. Trocar de aluno é marcar quem está usando e recarregar o app. Com um aluno só, nada muda na tela.

- **Banco:** hoje o nome é `app_matematica_9ano`. O 2º aluno usa `app_matematica_9ano_a2`, o 3º `_a3`, e assim por diante.
  As telas, o motor e a exportação continuam iguais, porque só veem o banco do aluno ativo.
- **Lista de alunos:** nome, número do banco e senha embaralhada (nunca a senha escrita), guardados no aparelho.
- **Ajustes:** letra, contraste, espaçamento, tema, céu, som, vibração, animações, "ler sozinho", aparência do astronauta e
  stories vistos são de cada aluno. Instalação, versão, voz, modo leve e notificação continuam do aparelho.
- **Espaço:** o conteúdo ocupa cerca de 3 MB por aluno. As imagens são divididas entre todos.
- **Exportação e painel:** não mudam. Cada aluno exporta o próprio arquivo, com o próprio código.

A senha evita confusão entre colegas. Ela não protege contra quem entende de computador e tem o celular na mão.

## Partes

| Parte | O que faz | Testes |
|---|---|---|
| C1 (feita) | Lista de alunos, senha e escolha do banco (sem tela) | Unitários; `e2e-banco-antigo` prova que o aluno de hoje continua igual |
| C2 (feita) | "Quem vai estudar?", senha, "Adicionar outro aluno" e "Trocar de aluno" no Perfil | Ponta a ponta com 2 alunos: progressos separados, exportações separadas, modo avião |
| C3 (feita) | Esqueceu a senha e tirar um aluno do aparelho | Ponta a ponta e unitários |

## Decisões do professor (23/12/2026: A nas três)

1. **Esqueceu a senha:** **A (sugerida).** O painel gera um código que apaga a senha daquele aluno. B. O aluno digita o próprio código de aluno (RA).
2. **Tirar um aluno do aparelho:** **A (sugerida).** Pode, com a senha dele e o aviso para exportar antes. B. Não pode.
3. **Máximo de alunos por aparelho:** **A (sugerida).** 4. B. 2.
