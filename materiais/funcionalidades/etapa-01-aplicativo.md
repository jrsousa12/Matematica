# Etapa 1 — Aplicativo essencial

Coisas pequenas do aparelho que o aluno sente logo no primeiro uso. Modelo geral: **Sonnet**.

### F1.1 Botão "Instalar o app" ✅ 12/12/2026
- **O que é:** faixa ao abrir o link e botão no Perfil/Configurações. No Android usa o pedido de instalação do navegador; no iPhone mostra o passo a passo (Compartilhar → Adicionar à Tela de Início). Some quando o app já está instalado.
- **Onde ver:** 5A `app-aluna/js/faixa-instalar.js` e `app-aluna/js/pwa.js`; 8A `instalar.js`; OND `js/pwa.js`; LB `js/telas/aparelho.js`.
- **No 9º ano:** cartão na tela inicial até instalar + item nas Configurações.
- **Mexe em:** `js/ui/` (novo `instalar.js`), `home.js`, `configuracoes.js`, `sw.js`.
- **Tamanho:** pequeno.

### F1.2 Escolher tema claro, escuro ou automático ✅ 12/12/2026 (vale para os 3 visuais)
- **O que é:** hoje o app só segue o celular. Três opções: Automático (padrão), Claro e Escuro.
- **Onde ver:** 5A `app-aluna/js/tema.js`; LB `js/telas/ajustes.js` (`modoCor`); BIO `js/modo.js`.
- **No 9º ano:** item nas Configurações; marca no `<html>` que os `tokens*.css` leem além do `prefers-color-scheme`.
- **Mexe em:** `configuracoes.js`, `js/db/preferencias.js`, `css/tokens.css`, `css/tokens-ceu.css` (e dos outros visuais na Etapa 2 do visual).
- **Decidir:** se a escolha vale para os 3 visuais.
- **Tamanho:** pequeno a médio (testar contraste nos dois modos).

### F1.3 Tela cheia ✅ 12/12/2026
- **O que é:** botão que esconde a barra do navegador (útil quando o app não está instalado).
- **Onde ver:** 8A `app.js` (Opções → tela cheia); OND `js/pwa.js`; LB `js/telas/aparelho.js`.
- **No 9º ano:** item nas Configurações (só aparece se o navegador permitir).
- **Tamanho:** pequeno.

### F1.4 Zerar progresso ✅ 12/12/2026 (o aluno pode, com aviso "exporte antes" e digitando ZERAR)
- **O que é:** apagar o progresso do aparelho, com dupla confirmação.
- **Onde ver:** LB `js/telas/ajustes.js` ("Zerar progresso"); FIS (botão "Apagar histórico").
- **No 9º ano:** nas Configurações, com aviso "exporte antes" e confirmação digitando uma palavra.
- **Decidir:** se o aluno pode zerar sozinho ou só com o professor (afeta o painel: RA some).
- **Tamanho:** pequeno.

### F1.5 Bloco "Para pais e responsáveis" e Privacidade ✅ 12/12/2026 (texto proposto, revisar)
- **O que é:** tela curta dentro do app: o que fica guardado, o que vai ao professor, LGPD.
- **Onde ver:** 8A (bloco na tela inicial); 5A `app-aluna/js/telas/perfil.js` ("Privacidade").
- **No 9º ano:** item no Perfil, usando o texto do termo LGPD do painel (`painel-professor-9ano/documentos/`).
- **Decidir:** texto final (conteúdo do professor).
- **Tamanho:** pequeno.

### F1.6 Tela "Fontes de referência" ✅ 12/12/2026 (lista proposta, revisar)
- **O que é:** lista das fontes do conteúdo (matriz SAEB, BNCC, livros usados).
- **Onde ver:** FIS `fontes.js` e `app-sessao.js`; OND `js/fontes.js`; 8A `extras.js`.
- **No 9º ano:** item no Perfil; lista em JSON gerada de `materiais/`.
- **Decidir:** quais fontes citar.
- **Tamanho:** pequeno.

### F1.7 Caminho no topo ❌ recusado em 12/12/2026 (polui o topo no celular)
- **O que é:** "Mapa › 2º bimestre › 9N2.1" no alto das telas internas, cada parte clicável.
- **Onde ver:** 8A `app.js` (caminho e Voltar).
- **No 9º ano:** só nas telas de habilidade e lição, se couber no visual V6.
- **Decidir:** se combina com o visual (pode poluir no celular).
- **Tamanho:** pequeno.
