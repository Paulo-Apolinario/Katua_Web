# Gestão de PEVs — padrão de vidro claro

Escopo: lista, mapa dos pontos, ficha individual, cadastro, edição e seção de pedidos pelo App. O tema depende explicitamente das rotas bin-list, create-bin e edit-bin. Mantidos os endpoints, permissões, validações e operações existentes.

Cabeçalho flutuante, navegação com ícones, cartões de indicadores, filtros, tabelas e campos seguem o padrão do Painel Geral. Em celular, os indicadores usam duas colunas e as tabelas preservam rolagem interna. Não há desfoque ou transformação no contêiner principal que altere o posicionamento dos diálogos.

Correção de navegação: no cadastro/edição, Pedidos pelo App aponta para /bin-list#pev-app-requests, pois o formulário não contém essa seção. Na lista e ficha, mantém a âncora local.

Validação local em 04/12/2026:
- ESLint dos componentes alterados e build de produção.
- Dez testes de utilitários e geocodificação: `node --test tests/pevs.test.mjs tests/pev-geocoding.test.mjs`.
- Fluxos de CEP, confirmação, coordenadas numéricas/nulas, respostas atrasadas, edição e tela móvel em `tests/pev-location-browser.mjs` com API/serviços simulados. O seletor da captura do mapa foi restringido ao cartão, para distinguir a seção principal do cartão de localização.
- `tests/pev-glass.browser.mjs`: lista, cadastro, ficha e edição em 1440px e 390px; filtros/limpeza, alternância lista/mapa, navegação dos pedidos, materiais, erro de API, isolamento de tema, contraste da seleção e ausência de transbordamento ou erros JavaScript. Sem gravação operacional.

Execução dos testes de navegador requer KATUA_VALIDATION_TOOLS apontando para diretório com Playwright e @sparticuz/chromium; o teste de localização também aceita KATUA_CHROMIUM_PATH.

O teste legado pevs-browser.mjs depende de um commit de schema indisponível neste checkout e não foi usado como evidência de integração. Esta entrega modifica a apresentação e um atalho; os testes de navegador desta rodada usam API simulada e não validam a VPS.

Publicação apenas do frontend. Não requer migração, atualização de APK/app ou reinício da API.
