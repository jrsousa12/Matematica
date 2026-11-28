# Como publicar o app e o painel (GitHub Pages)

O arquivo `.github/workflows/publicar.yml` publica sozinho dois endereços, toda vez que a branch principal (`main`) é atualizada:

- **App do aluno:** https://jrsousa12.github.io/Matematica/
- **Painel do professor:** https://jrsousa12.github.io/Matematica/painel/

Os dois usam HTTPS, que o app precisa para ser instalado no celular e funcionar offline.

## O que fazer (uma única vez)
1. No GitHub, abra o repositório > **Settings** > **Pages** > em "Build and deployment", escolha **Source: GitHub Actions**.
2. Leve o conteúdo desta branch para a `main` (abrir e aceitar um pull request). Só a `main` dispara a publicação.
3. Abra a aba **Actions** e espere o "Publicar no GitHub Pages" ficar verde (cerca de 1 minuto). O endereço aparece no resultado.
4. No celular, abra o endereço do app e use "Adicionar à tela inicial". Esse é o teste final do QA (`roteiro-qa.md`, seção A).

## Quando mudar o conteúdo
Suba `content_version` em `blocos.json` e `VERSAO` em `sw.js`, leve para a `main` e a publicação refaz sozinha. Os alunos recebem o conteúdo novo na próxima vez que abrirem o app com internet.

## Cuidados
- **Repositório público:** no plano gratuito, o GitHub Pages exige repositório público. Isso deixa visíveis as questões e o código. Nenhum dado de aluno fica no GitHub: nome e acertos ficam só no celular de cada aluno e no seu navegador (painel).
- **Painel público:** o endereço do painel é aberto, mas ele só mostra os arquivos que você importar no seu navegador. Não há senha, e não há dado de aluno no servidor.
- **Código antigo no celular:** se um aluno instalar e depois você trocar o endereço, ele precisa instalar de novo. Combine o endereço antes da Semana -1.
