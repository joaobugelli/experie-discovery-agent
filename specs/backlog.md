# Backlog

Ideias e melhorias ainda não priorizadas para implementação.

## Funcionalidades
- *Nenhuma funcionalidade pendente de priorização no momento.*

## Melhorias
- [x] **Calibração de concisão do agente e tratamento de edge cases:** Concluído na Fase 5 com a suíte de prompts V2 (`config/roles/`, `config/dynamics/`, `config/personas/`).
- [x] **Desacoplamento da captura de contato (Prompt vs. Componente de UI):** Concluído na Fase 4.
- [x] **Refinamento de layout e auditoria de consentimento no card de captura de contato:** Concluído na Fase 4.
- [ ] **Padronização do título da aba da página (Title Tag):** Alterar o título nos metadados em `src/app/layout.tsx` de *"Experie — Descubra São Paulo"* para apenas *"Experie Guide"*, garantindo consistência com a identidade da marca na aba do navegador.
- [ ] **Rastreamento de disparo de tools no Langfuse:** Registrar explicitamente as chamadas e execuções de ferramentas (`record_goal_progress` e `conclude_interview`) como tool spans/events dentro do trace no Langfuse para permitir auditoria visual de quais metas foram registradas e quando o encerramento foi disparado.
- [ ] **Padronização da nomenclatura de traces no Langfuse para agregação e analytics:** Substituir o padrão dinâmico atual (`interview-turn-{turnNumber}`) por um nome fixo e agrupável (`interview-turn`), mantendo o número do turno exclusivamente nos metadados ou tags. Isso permite que o Langfuse consolide métricas de latência média, custo e percentis entre todos os turnos de forma agregada no painel.

## Bugs e Correções
- [ ] **Sincronização da tool `conclude_interview` com a despedida:** O agente às vezes gera a fala textual de agradecimento no turno final sem invocar a tool `conclude_interview` no mesmo turno, exigindo que o usuário envie mais uma mensagem (ex: "obrigado, até mais") para que a tool seja disparada e o `InterviewCompletedCard` de coleta de lead apareça. Investigar calibração de prompt ou detecção de intent/encerramento no backend para acionar a tool simultaneamente.
- [ ] **Desativar auto-focus do input após envio no mobile:** A retenção automática do foco (`textarea.focus()`) após o envio de mensagem causa comportamento indesejado em smartphones (o teclado virtual fecha e reabre bruscamente, gerando flickering e pulos de tela). Condicionar o foco para apenas dispositivos não-touch/desktop ou permitir que o teclado feche naturalmente.
- [ ] **Ajuste de scroll e visibilidade do indicador de loading/digitando:** Ao enviar uma mensagem, o indicador de "digitando..." (typing indicator / spinner) está ficando parcialmente encoberto atrás da barra fixa inferior de input. Ajustar o padding inferior da área de mensagens ou o scroll automático para garantir que o indicador apareça com folga acima da barra de texto.

## Ideias para explorar
- [x] Comparar qualidade da conversa e profundidade das respostas entre modelos (`gemini-3.1-flash-lite` mantido como padrão na Fase 5).
- [ ] Regras granulares de consentimento (pesquisa vs. marketing/novidades) no funil de captação de leads.
