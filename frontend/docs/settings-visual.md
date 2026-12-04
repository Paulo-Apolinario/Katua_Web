# Configurações do sistema — padrão de vidro claro

Escopo: Dados da cooperativa, Minha conta e segurança, E-mails e SMTP, Central de Pendências, Preferências operacionais e Histórico de alterações. O tema é ativado exclusivamente no módulo settings. A edição legada do perfil pessoal em profile-setup não faz parte desta etapa.

O tema comum passa a abranger essas seis abas, com navegação de ícones, cabeçalho, cartões e campos padronizados, contexto da cooperativa com destaque, mapa e preferências adaptados ao celular. A apresentação preserva os marcadores de prioridade das pendências, os campos desabilitados e o mascaramento de credenciais.

Não foram alterados endpoints, permissões, políticas de senha, confirmação por e-mail, configuração SMTP, preferências, valores persistidos ou fluxo de salvamento.

Validação local em 04/12/2026:
- ESLint dos componentes alterados e build de produção aprovados.
- `tests/settings-glass.browser.mjs`: seis abas em 1440px e 390px, navegação/seleção, identificação da cooperativa, bloqueio de solicitação de senha sem serviço central disponível, seleção da porta SMTP e campo de credencial mascarado, busca de pendências/link da origem, preferências, paginação do histórico, falha de API/recuperação explícita, isolamento do tema e ausência de erros JavaScript ou transbordamento.
- Regressão das seis telas de geradores em computador e celular após ampliação do tema compartilhado.

O navegador usa API simulada, registros fictícios e KATUA_VALIDATION_TOOLS com Playwright/@sparticuz/chromium. Nenhuma configuração ou senha real é alterada e nenhum e-mail é enviado. A validação cobre a interface; não testa SMTP real, entrega de mensagens ou a integração da VPS.

Entrega apenas do frontend Katua_Web. Sem migração, alteração do app ou reinício da API.
