# Motoristas e catadores — padrão de vidro claro

Escopo: lista, cadastro, edição, documentos e histórico de motoristas; acompanhamento da localização compartilhada; lista, cadastro, edição, equipes, documentos, ficha cadastral/documental, histórico e cadastro rápido de catadores.

O tema compartilhado dos módulos anteriores passa a abranger drivers e collectors, com ativação explícita por rota. O cadastro rápido de catador usa a mesma navegação da gestão. Os módulos não abrangidos mantêm seus estilos. Não foram alterados endpoints, permissões, divisão de produção, recuperação de senha, consentimento/localização, registros de equipe ou regras de recebimento.

Incluídos: navegação com ícones, superfícies claras com vidro, campos e tabelas padronizados, apresentação do modal de equipes e mapa reduzido no celular. Na lista de catadores, as colunas favorecem nome/contato e os botões de ação passam a quebrar em linhas dentro da célula, sem empurrar todo o conteúdo para fora da tabela. A tabela preserva rolagem interna em telas menores.

Validação local em 04/12/2026:
- ESLint nos componentes alterados e build de produção.
- Dois testes existentes de apresentação de equipe/vínculos em `tests/route-assignment-summary.test.mjs` aprovados.
- `tests/staff-glass.browser.mjs`: 14 telas em 1440px e 390px, seleção da navegação, campos dos cadastros, e-mails pessoal/recuperação distintos na interface, cadastro rápido, abertura/fechamento da equipe e seleção mínima de dois participantes, acompanhamento nos estados LIVE/STALE/WAITING, falha de API, isolamento de tema e ausência de erros JavaScript ou transbordamento.
- Regressão de seis telas de geradores em computador e celular após compartilhamento do tema.

Os testes de navegador usam API simulada, registros fictícios e KATUA_VALIDATION_TOOLS com Playwright/@sparticuz/chromium. Não há gravação operacional, envio de e-mail ou rastreamento de pessoas reais. A rodada verifica interface e estados recebidos; não substitui teste da VPS, do GPS real ou das integrações.

Entrega apenas do frontend Katua_Web. Sem migração, atualização do app ou reinício da API.
