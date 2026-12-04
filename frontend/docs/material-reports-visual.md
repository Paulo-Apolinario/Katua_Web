# Gestão de resíduos e relatórios da operação — vidro claro

Escopo de resíduos: resíduos coletados, movimentações, triagem/bags, estoque/lotes, vendas e catálogo, incluindo formulários de material e lote. Escopo de relatórios: indicadores, coletas, resíduos, equipe, veículos e apresentação do impacto ambiental.

Os módulos materials e reports têm ativação explícita por rota. O tema compartilhado ganha essas áreas, com cabeçalhos, cartões, filtros, tabelas, modais e indicadores padronizados. As seis etapas de resíduos usam ícones e seleção coerente também nos formulários de material e lote. Os relatórios mantêm os gráficos de pizza/calor, os filtros, a metodologia e as exportações existentes.

Não foram alteradas regras ou endpoints de pesagem, triagem, estoque, lotes, vendas, emissão fiscal, permissões, fatores ambientais ou cálculos dos relatórios. A nova vinculação de módulos acrescenta navegação aos formulários e ao impacto ambiental. O cabeçalho compartilhado deixa de renderizar navegações vazias.

Validação local em 04/12/2026:
- ESLint dos componentes alterados e build de produção.
- Dezesseis testes existentes em `tests/waste-workspace.test.mjs`, `tests/waste-reports.test.mjs` e `tests/impact-analysis.test.mjs` aprovados.
- `tests/material-reports-glass.browser.mjs`: 16 telas em 1440px e 390px; navegação/seleção, formulários, aplicação de filtros, mapas de calor/pizza nos relatórios com dados fictícios, erro de API, isolamento de tema e ausência de transbordamento/erros JavaScript.
- Downloads reais de PDF e XLSX gerados pelo código existente com dados fictícios: extensão, tamanho e assinatura do formato verificados.
- Impacto ambiental: verificados navegação e filtros em estado sem dados; estimativas não foram recalculadas no teste visual. A lógica ambiental existente foi coberta pelos testes unitários citados.
- Regressão de 14 telas de motoristas/catadores em computador e celular aprovada após compartilhamento do tema.

O navegador usa API simulada, registros fictícios e KATUA_VALIDATION_TOOLS com Playwright/@sparticuz/chromium. Nenhuma gravação operacional é realizada. Os testes não substituem a conferência da VPS com dados reais nem uma auditoria completa da operação.

Publicação apenas do frontend Katua_Web. Sem migração, atualização do app ou reinício da API.
