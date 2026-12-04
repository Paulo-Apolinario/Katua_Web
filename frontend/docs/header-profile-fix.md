# Menu do perfil — correção de sobreposição

O cabeçalho não possuía uma camada explícita em todas as larguras. As superfícies de vidro e os elementos posicionados do conteúdo podiam cobrir o menu aberto ao clicar na imagem da cooperativa.

O cabeçalho passa a ter contexto de sobreposição acima do conteúdo, abaixo dos modais Bootstrap e da navegação lateral móvel. O menu alinha à direita, tem largura limitada à tela e itens com área de toque mínima de 44px. O acionador é um botão com nome acessível e estado de expansão gerenciado pelo Bootstrap. Destinos e logout permanecem os mesmos.

Verificação local: `KATUA_VALIDATION_TOOLS=<ferramentas> node tests/header-profile.browser.mjs`.

Com API simulada, foram testados painel geral, Analytics e geradores em 1440, 1024 e 390 pixels. Cada opção foi verificada por hit-test para confirmar que aparece sobre o conteúdo e dentro da tela. Testados teclado, Esc com retorno de foco, clique externo, navegação para perfil/configuração e logout. Build e ESLint concluídos; permanece o aviso de pacotes grandes do Vite. Sem alteração de API, dados ou credenciais reais.
