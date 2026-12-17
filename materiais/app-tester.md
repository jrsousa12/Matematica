# App principal e app tester

Desde 17/12/2026 o projeto tem **dois endereços**, com o mesmo código em dois ramos:

| | App principal | App tester |
| :--- | :--- | :--- |
| Ramo | `main` | `teste` |
| Endereço do app | `https://jrsousa12.github.io/Matematica/app-matematica-9ano/` | `https://jrsousa12.github.io/Matematica/teste/app-matematica-9ano/` |
| Endereço do painel | `.../Matematica/painel-professor-9ano/` | `.../Matematica/teste/painel-professor-9ano/` |
| Quem usa | alunos e qualquer pessoa | só o professor, para conferir |
| Recebe | só o que o professor aprovou | toda tarefa nova, correção e ajuste |

(Os endereços acima seguem o padrão do GitHub Pages; confira o endereço real em Settings > Pages.)

## Como fica o trabalho

1. O Claude faz a tarefa e publica no **tester** (ramo `teste`).
2. O professor abre o tester no celular e confere. A faixa vermelha "Versão de TESTE" no topo lembra onde está.
3. O professor diz **"aprovado"** e o Claude passa a mudança para o **principal** (ramo `main`).

## Dados separados

O tester tem banco, preferências (tema, visual, letra, som…) e arquivos offline com nomes próprios. Usar o tester no mesmo celular **não mexe** no progresso do app principal, e vice-versa. O aluno de teste cadastrado no tester só existe lá. Instalado na tela inicial, o ícone do tester se chama "TESTE Matemática 9º".

## Passo único no GitHub (só o professor pode fazer)

A publicação passa a ser feita por um processo automático (`.github/workflows/publicar.yml`), que monta os dois endereços a cada envio para `main` ou `teste`. Para ligar:

1. No GitHub, abra o repositório **Matematica** > **Settings** > **Pages** (menu da esquerda).
2. Em **Build and deployment** > **Source**, troque "Deploy from a branch" por **"GitHub Actions"**.
3. Pronto. A partir do próximo envio, os dois endereços são publicados. Para publicar na hora, abra a aba **Actions** > "Publicar (principal e tester)" > **Run workflow**.

Faça esse passo **depois** que o `main` tiver recebido o arquivo `.github/workflows/publicar.yml`; antes disso não há o que rodar.
