# Backlog

Ideias e melhorias ainda não priorizadas para implementação.

## Funcionalidades
- *Nenhuma funcionalidade pendente de priorização no momento.*

## Melhorias
- [ ] **Padronização do título da aba da página (Title Tag):** Alterar o título nos metadados em `src/app/layout.tsx` de *"Experie — Descubra São Paulo"* para apenas *"Experie Guide"*, garantindo consistência com a identidade da marca na aba do navegador.
- [ ] **Rastreamento de disparo de tools no Langfuse:** Registrar explicitamente as chamadas e execuções de ferramentas (`record_goal_progress` e `conclude_interview`) como tool spans/events dentro do trace no Langfuse para permitir auditoria visual de quais metas foram registradas e quando o encerramento foi disparado.
- [ ] **Padronização da nomenclatura de traces no Langfuse para agregação e analytics:** Substituir o padrão dinâmico atual (`interview-turn-{turnNumber}`) por um nome fixo e agrupável (`interview-turn`), mantendo o número do turno exclusivamente nos metadados ou tags. Isso permite que o Langfuse consolide métricas de latência média, custo e percentis entre todos os turnos de forma agregada no painel.
- [ ] **Fonte Family: Inter:** Priorizado na [Fase 9 do Roadmap](./roadmap.md#fase-9--tipografia-global-inter--refinamento-de-pesos-visuais) (Spec: [`specs/features/2026-10-11-font-family-inter/`](./features/2026-10-11-font-family-inter/requirements.md)).


## Bugs e Correções
- [ ] **Sincronização da tool `conclude_interview` com a despedida:** O agente às vezes gera a fala textual de agradecimento no turno final sem invocar a tool `conclude_interview` no mesmo turno, exigindo que o usuário envie mais uma mensagem (ex: "obrigado, até mais") para que a tool seja disparada e o `InterviewCompletedCard` de coleta de lead apareça. Investigar calibração de prompt ou detecção de intent/encerramento no backend para acionar a tool simultaneamente.
- [ ] **Desativar auto-focus do input após envio no mobile:** A retenção automática do foco (`textarea.focus()`) após o envio de mensagem causa comportamento indesejado em smartphones (o teclado virtual fecha e reabre bruscamente, gerando flickering e pulos de tela). Condicionar o foco para apenas dispositivos não-touch/desktop ou permitir que o teclado feche naturalmente.
- [ ] **Ajuste de scroll e visibilidade do indicador de loading/digitando:** Ao enviar uma mensagem, o indicador de "digitando..." (typing indicator / spinner) está ficando parcialmente encoberto atrás da barra fixa inferior de input. Ajustar o padding inferior da área de mensagens ou o scroll automático para garantir que o indicador apareça com folga acima da barra de texto.

## Ideias para explorar
- [ ] Regras granulares de consentimento (pesquisa vs. marketing/novidades) no funil de captação de leads.
