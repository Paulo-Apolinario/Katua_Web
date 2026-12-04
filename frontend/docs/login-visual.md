# Login — tema de vidro claro

## Alterações

Tela de entrada alinhada ao tema visual Katuá: fundo verde e azul suave, cartão translúcido, marca, formulário destacado e prévia ilustrativa da operação. No celular, a prévia é ocultada para priorizar o formulário. Valores da ilustração são estáticos e identificados como exemplos, sem consulta a dados privados antes de autenticar.

CSS restrito a `.login-glass` e classes próprias; sem alterações nos estilos de recuperação e redefinição de senha. Formulário preserva os serviços e o fluxo de autenticação existentes: senha por e-mail/celular, solicitação de link, confirmação explícita do link, estado de sessão expirada e redirecionamento. Botões de modo informam seleção via `aria-pressed`; erros de campos têm identificação e associação com os inputs. Campos mantêm autocomplete adequado e senha mascarada com alternância de visibilidade.

## Verificação

`KATUA_VALIDATION_TOOLS=<ferramentas locais> node tests/login-glass.browser.mjs`

API simulada, sem credenciais ou envio de e-mail reais. Testadas larguras 1440, 1024, 768, 390 e 320px: ausência de transbordamento, prioridade do formulário no celular, senha visível/oculta, alternância de modo, validação vazia/e-mail inválido, mensagens de erro, bloqueio durante envio, sucesso/falha do link, rota de recuperação, normalização de e-mail, login por celular, confirmação do token recebido e aviso de sessão expirada. Sem erros JavaScript. ESLint e build concluídos, com o aviso de pacotes grandes já existente.

Esta etapa não revalida a infraestrutura SMTP, entrega de e-mail ou autenticação de contas de produção. Somente frontend; sem migração, mudanças em credenciais, API ou aplicativo.

## Refinamento do logotipo

O logotipo padrão passa a usar composição `multiply` no menu lateral e no login, integrando sua área branca à superfície clara. O arquivo original permanece intacto. A regra identifica somente o caminho da imagem padrão, preservando a renderização das marcas personalizadas.
