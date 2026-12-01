# Como o app e o painel são publicados (GitHub Pages)

A publicação é **automática**: toda vez que a branch principal (`main`) é atualizada, o GitHub Pages publica o repositório como está.

- **Página inicial:** https://jrsousa12.github.io/Matematica/
- **App do aluno:** https://jrsousa12.github.io/Matematica/app-matematica-9ano/
- **Painel do professor:** https://jrsousa12.github.io/Matematica/painel-professor-9ano/

Os três usam HTTPS, que o app precisa para ser instalado no celular e funcionar offline.

## Configuração (já feita)
No GitHub: **Settings** > **Pages** > "Build and deployment" > **Source: Deploy from a branch** > branch `main`, pasta `/ (root)`.
Não use também "GitHub Actions": duas publicações ao mesmo tempo disputam o mesmo endereço.

## Quando mudar o conteúdo
Suba `content_version` em `blocos.json` e `VERSAO` em `sw.js`, leve para a `main` e espere cerca de 1 minuto (aba **Actions**, "pages build and deployment" verde). Os alunos recebem o conteúdo novo na próxima vez que abrirem o app com internet.

## Instalar o painel no computador ou tablet
Abra o endereço do painel no **Chrome ou Edge**. Na barra de endereço aparece um ícone de instalar (um monitor com seta) ou, no menu do navegador, "Instalar Painel do Professor". Depois de instalado, ele abre em janela própria, com ícone, e funciona sem internet (importar, ver o painel e gerar CSV e PDF). Os dados continuam salvos só no navegador desse computador: use o backup em Configurações antes de trocar de máquina. No tablet Android, use "Adicionar à tela inicial".

## Cuidados
- **Repositório público:** no plano gratuito, o GitHub Pages exige repositório público. Isso deixa visíveis as questões e o código. Nenhum dado de aluno fica no GitHub: nome e acertos ficam só no celular de cada aluno e no seu navegador (painel).
- **Painel público:** o endereço do painel é aberto, mas ele só mostra os arquivos que você importar no seu navegador. Não há senha, e não há dado de aluno no servidor.
- **Troca de endereço:** se um aluno instalar o app e depois o endereço mudar, ele precisa instalar de novo. Combine o endereço antes da Semana -1.
