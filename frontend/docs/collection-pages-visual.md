# Coleta de resíduos — padrão visual

Escopo: Entregadores avulsos, Entradas e coletas avulsas, Ordens de Serviço, Lista de Coletas, Coletas Solicitadas e Ordens de coleta extras. Rotas antigas de criação/edição continuam redirecionando para o fluxo existente.

Navegação entre as seis telas com ícones e indicação da página atual; cabeçalho e fundo coerentes com o Painel Geral; cartões, filtros, formulários e tabelas com o tema de vidro claro. No celular a navegação usa duas colunas e as tabelas mantêm rolagem horizontal dentro do próprio quadro. Nenhum desfoque ou transformação é aplicado ao contêiner principal, preservando o posicionamento de diálogos.

Endpoints, permissões, valores, aprovações, recebimentos e movimentações de estoque não foram modificados. O indicador de resumo recebe apenas uma classe de apresentação. O tema depende de uma lista explícita de rotas e não se aplica às outras gestões.

Validação em 04/12/2026:
- ESLint nos componentes alterados e build de produção aprovados.
- Sete testes de lógica em `node --test tests/collection-workspace.test.mjs` aprovados.
- `KATUA_VALIDATION_TOOLS=/caminho/das/ferramentas node tests/collection-pages.browser.mjs`: seis telas em 1440px e 390px, navegação e seleção atual, abertura do recebimento direto, origem da entrega, cadastro/cancelamento de entregador, filtros avançados e limpeza, erro de API, ausência de transbordamento, tema restrito às rotas e ausência de erros JavaScript. API simulada e dados fictícios; nenhuma gravação operacional. Ferramentas: Playwright e @sparticuz/chromium.

Entrega apenas no frontend. Não requer migração, publicação do app ou reinício da API. Os testes locais não substituem a conferência na VPS após atualizar.
