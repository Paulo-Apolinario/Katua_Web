# Gestão de geradores — padrão de vidro claro

Escopo: lista, cadastro completo, edição, documentos, histórico de coletas e cadastro rápido de geradores. Fundo, cabeçalho, navegação com ícones, indicadores, campos e tabelas seguem o padrão visual do Painel Geral. O celular mantém navegação e indicadores em duas colunas e tabelas com rolagem interna.

O cadastro rápido passa a usar o mesmo módulo de navegação dos geradores. O ajuste é específico de /quick-registration/generator; cadastros rápidos de outros perfis mantêm seu comportamento. Regras, dados, endpoints, permissões, liberação de acesso, recuperação de senha e localização não foram alterados.

Validação local em 04/12/2026:
- ESLint nos componentes alterados e build de produção aprovados.
- `KATUA_VALIDATION_TOOLS=/caminho/das/ferramentas node tests/generator-glass.browser.mjs`: seis telas em 1440px e 390px, navegação com seleção atual, filtros e limpeza, opção de cadastros a completar, campos dos formulários, e-mails pessoal/recuperação independentes na interface, seleção de proprietário em documentos, falha de API, isolamento de tema e ausência de transbordamento/erros JavaScript.

O navegador usa API simulada e dados fictícios, sem gravação operacional nem envio de e-mail. A validação cobre a interface; não representa teste de integração da VPS ou do envio de recuperação. Requer Playwright e @sparticuz/chromium no diretório de ferramentas.

Publicação apenas do frontend do Katua_Web. Sem migração, alteração do app ou reinício da API.
