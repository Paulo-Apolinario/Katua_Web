# Gestão de veículos e rotas — padrão de vidro claro

Escopo de veículos: lista, criação, edição, documentos/anexos, registros documentais anteriores, criação/edição de documento, histórico de coletas, lista de manutenções e criação/edição de manutenção.

Escopo de rotas: programação, criação, planejamento/edição, rotas fixas, calendário operacional e apresentação da central ambiental e SINIR. Os endpoints e fluxos de integração permanecem os existentes.

O tema comum dos geradores foi compartilhado com os módulos vehicles e routes, mantendo ativação explícita por rota. A navegação desses módulos ganha ícones e cinco abas. Rotas fixas passa a integrar a navegação do módulo de rotas. Os registros documentais anteriores mantêm Documentos selecionado. Os módulos restantes preservam seus estilos.

Cabeçalhos, formulários, tabelas, manutenções e planejamento seguem o padrão visual. No celular, o planejador usa uma coluna e o mapa deixa de ficar em um painel lateral fixo. Tabelas têm rolagem interna. Avisos de operação têm contraste apropriado sobre cartões claros. Não há desfoque no contêiner principal, preservando o posicionamento dos diálogos.

Validação local em 04/12/2026:
- ESLint dos componentes alterados e build de produção aprovados.
- Quatro testes em `node --test tests/edit-contracts.test.mjs tests/route-assignment-summary.test.mjs` aprovados.
- `tests/logistics-glass.browser.mjs`: 17 telas em 1440px e 390px, navegação/seleção, campos de veículo, abertura do cadastro de rota fixa, avanço/retorno de mês no calendário, erro de API, isolamento de tema e ausência de transbordamento/erros JavaScript. API simulada com registros fictícios e sem gravação operacional.
- Regressão `tests/generator-glass.browser.mjs`: seis telas de geradores em computador e celular aprovadas após compartilhamento dos estilos.

Os testes de navegador usam KATUA_VALIDATION_TOOLS com Playwright e @sparticuz/chromium. Recursos externos de mapa não são consultados por esses testes; a apresentação de indisponibilidade permanece funcional. A validação da interface não equivale a testar a integração da VPS ou a emissão oficial de documentos.

Entrega apenas do frontend Katua_Web. Sem migração, alteração do app, reinício da API ou mudança nas regras de atribuição, documentos, manutenção, coleta e estoque.
