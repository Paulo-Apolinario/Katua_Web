# Painel geral — atualização visual

Tema claro com verde Katuá, transparência discreta, atalhos de operação, cartões por situação, central de atenção, períodos rápidos e gráfico de evolução por unidade. O tema do menu e cabeçalho fica limitado à rota inicial. Demais telas mantêm seu estilo.

Os indicadores usam os endpoints existentes. Não há migração, alteração de estoque, nova autenticação ou atualização do app nesta entrega. A atualização manual preserva os filtros do mapa; falhas de leitura são apresentadas explicitamente e dados anteriores são identificados como desatualizados.

Validação local em 04/12/2026: ESLint dos quatro componentes/layouts, build de produção e dez cenários com API local, banco descartável e Chromium: contagens/unidades, isolamento por cooperativa, filtros e gráfico, geolocalização e permissão negada, celular sem transbordamento, falha de API, recuperação de filtros inválidos, atualização e mapa, falha inicial e troca de cooperativa. As capturas usam dados fictícios de QA. Os testes não representam validação da VPS.

Publicação: frontend do Katua_Web. Não requer atualização da API.

## Menu lateral — vidro claro

Menu cooperativo flutuante com fundo translúcido verde, borda e sombra suaves, destaque de página atual e guia vertical para submenus. Aplicado à navegação compartilhada da cooperativa. Perfis com navegação municipal própria não recebem essa classe. A busca agora é um botão acessível por teclado. A transparência tem alternativa opaca quando não suportada pelo navegador e a preferência de redução de movimento é respeitada.

Teste específico: `KATUA_VALIDATION_TOOLS=/caminho/das/ferramentas node tests/sidebar-glass.browser.mjs`, com Playwright e @sparticuz/chromium instalados nesse diretório. API inteiramente simulada: verifica navegação e aparência, não regras de estoque. Aprovados: desktop 1440px, telas de 390/768/1280px, submenus, página atual, busca, recolhimento, Escape, fechamento ao navegar e ausência de transbordamento ou erros JavaScript.
