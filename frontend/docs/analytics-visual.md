# Analytics — atualização visual

## Entrega

- Tema claro de vidro e verde Katuá nas rotas `/analytics/participation`, incluindo acompanhamento e consultas detalhadas.
- Tela de liberação com contexto dos indicadores, formulário destacado e regras de sessão visíveis.
- Navegação com ícones, cartões, filtros e tabelas com superfícies consistentes com os módulos anteriores.
- Evolução com alternância entre linhas e mapa de calor. São os mesmos dados `series` da consulta existente: recebimentos e participantes em gráficos separados, com escalas iniciadas em zero, sem suavização ou animação. A lista de valores permanece disponível.
- Nenhuma alteração em credenciais, autorização, prazo da sessão, contratos da API, contagens, estoque ou cadastros.

## Referências visuais

Campaign Management orienta a visão geral e a evolução; Fleet Management orienta os mapas e os indicadores; Vendor Management orienta tabelas e filtros; Risk Management orienta a opção de mapa de calor (sem introduzir classificação de risco). Os dados de território e distribuição já existentes foram preservados. Não foram adicionadas métricas sem uma fonte disponível.

## Verificação

`KATUA_VALIDATION_TOOLS=<diretório das ferramentas> node tests/analytics-glass.browser.mjs`

API totalmente simulada. Verificados em 1440 e 390 pixels: campo mascarado, botão vazio desabilitado, senha incorreta, nenhuma consulta protegida antes da liberação, gráficos e valores, troca de visualização, ausência de transbordamento horizontal, bloqueio explícito, bloqueio após recarregar, falha e nova tentativa, série vazia, navegação, acompanhamento vazio e isolamento do tema. Subconsultas de comparação, atendimento e dimensões usam falhas simuladas para verificar seus estados existentes; os cálculos dessas consultas, exportações, mapas reais, expiração por tempo e dados de produção não foram revalidados nesta etapa.

ESLint dos arquivos JSX alterados e compilação Vite concluídos. Permanece o aviso de pacotes maiores que 500 kB.

## Implantação

Somente painel web. Sem migração ou atualização da API/aplicativo. Publicação em main; implantação na VPS pelo procedimento habitual.

## Continuidade

Avaliar redução do tamanho dos pacotes por carregamento sob demanda; validar a composição com dados reais após implantação e acompanhar a legibilidade dos mapas e tabelas de cooperativas com maior volume.
