# Backlog

Ideias e melhorias ainda não priorizadas para implementação.

## Funcionalidades
- Adicionar Google Analytics ao site

## Melhorias
- [x] **Rastreamento de disparo de tools no Langfuse:** Implementado em [`specs/features/2026-10-18-langfuse-tool-tracing/`](./features/2026-10-18-langfuse-tool-tracing/requirements.md).
- [x] **Padronização da nomenclatura de traces no Langfuse para agregação e analytics:** Implementado em [`specs/features/2026-10-18-langfuse-tool-tracing/`](./features/2026-10-18-langfuse-tool-tracing/requirements.md).

## Bugs e Correções
- **Sincronização da tool `conclude_interview` com a despedida:** O agente às vezes gera a fala textual de agradecimento no turno final sem invocar a tool `conclude_interview` no mesmo turno, exigindo que o usuário envie mais uma mensagem (ex: "obrigado, até mais") para que a tool seja disparada e o `InterviewCompletedCard` de coleta de lead apareça. Investigar calibração de prompt ou detecção de intent/encerramento no backend para acionar a tool simultaneamente.


## Ideias para explorar
- [ ] Regras granulares de consentimento (pesquisa vs. marketing/novidades) no funil de captação de leads.
