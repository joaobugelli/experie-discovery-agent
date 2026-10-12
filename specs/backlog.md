# Backlog

Ideias e melhorias ainda não priorizadas para implementação.

## Funcionalidades
- *Nenhuma funcionalidade pendente de priorização no momento.*

## Melhorias
- [x] **Padronização do título da aba da página (Title Tag):** Concluído na [Fase 9 do Roadmap](./roadmap.md#fase-9--melhorias-e-ajustes-finos-de-iuux-e-coleta-dos-dados) (Spec: [`specs/features/2026-10-11-page-title-standardization/`](./features/2026-10-11-page-title-standardization/requirements.md)).
- [ ] **Rastreamento de disparo de tools no Langfuse:** Registrar explicitamente as chamadas e execuções de tools (`record_goal_progress` e `conclude_interview`) como tool spans/events dentro do trace no Langfuse para permitir auditoria visual de quais metas foram registradas e quando o encerramento foi disparado. Dúvida: não sei qual a melhor forma de registrar, se é dentro do trace do turn ou como um trace separado.
- [ ] **Padronização da nomenclatura de traces no Langfuse para agregação e analytics:** Substituir o padrão dinâmico atual (`interview-turn-{turnNumber}`) por um nome fixo e agrupável (`interview-turn`), mantendo o número do turno exclusivamente nos metadados já existentes atualmente (`current_turn`). Isso permite que o Langfuse consolide métricas de latência média, custo e percentis entre todos os turnos de forma agregada no painel.



## Bugs e Correções
- [ ] **Sincronização da tool `conclude_interview` com a despedida:** O agente às vezes gera a fala textual de agradecimento no turno final sem invocar a tool `conclude_interview` no mesmo turno, exigindo que o usuário envie mais uma mensagem (ex: "obrigado, até mais") para que a tool seja disparada e o `InterviewCompletedCard` de coleta de lead apareça. Investigar calibração de prompt ou detecção de intent/encerramento no backend para acionar a tool simultaneamente.
- [x] **Desativar auto-focus do input após envio no mobile:** Concluído na [Fase 9 do Roadmap](./roadmap.md#fase-9--melhorias-e-ajustes-finos-de-iuux-e-coleta-dos-dados) (Spec: [`specs/features/2026-10-11-disable-mobile-autofocus/`](./features/2026-10-11-disable-mobile-autofocus/requirements.md)).
- [x] **Ajuste de scroll e visibilidade do indicador de loading/digitando:** Concluído na [Fase 9 do Roadmap](./roadmap.md#fase-9--melhorias-e-ajustes-finos-de-iuux-e-coleta-dos-dados) (Spec: [`specs/features/2026-10-11-scroll-and-typing-indicator-visibility/`](./features/2026-10-11-scroll-and-typing-indicator-visibility/requirements.md)).

## Ideias para explorar
- [ ] Regras granulares de consentimento (pesquisa vs. marketing/novidades) no funil de captação de leads.
