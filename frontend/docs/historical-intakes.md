# Registro de coletas anteriores

Local: Coleta de Resíduo → Entradas e coletas avulsas → Registrar coleta anterior.

Para materiais já coletados, separados e pesados que ainda não constam no sistema e estão fisicamente na cooperativa. Informar datas de coleta e de entrada, origem/gerador, materiais/pesos/unidades, justificativa e local. Horário e referência da anotação são opcionais. Confirmar expressamente que não houve lançamento anterior.

A revisão antecede o POST /material-intakes/historical; a conclusão cria estoque e um lote por material. Resultado, lista, filtro “Somente lançamentos retroativos”, atendimento, movimentações, lotes e PDF identificam o lançamento retroativo e distinguem datas originais da data da digitação. Horário desconhecido é exibido como “sem horário informado”.

Payload e rascunho são preservados em sessionStorage por usuário antes do envio. Resposta perdida permite recarga/reenvio pelo mesmo protocolo. Coleta semelhante retorna alerta com links; conferir as existentes e justificar uma retirada realmente distinta. Não usar nova coleta para contornar falha de confirmação.

Testes de navegador: tests/historical-intake.browser.mjs, acionado pelo runner descartável de KatuApp com KATUA_HISTORICAL_BROWSER. Testes de datas e etapas: tests/collection-workspace.test.mjs. Regras e cobertura da API: KatuApp/server/docs/historical-intakes.md.

Requer API com a migração 20261204150000_historical_stock_entries aplicada. Depois executar o build normal do painel. Não há alteração de APK ou tela do app nesta entrega.
