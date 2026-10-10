# Backlog

Ideias e melhorias ainda não priorizadas para implementação.

## Funcionalidades
- *Nenhuma funcionalidade pendente de priorização no momento.*

## Melhorias
- [x] **Calibração de concisão do agente e tratamento de edge cases:** Concluído na Fase 5 com a suíte de prompts V2 (`config/roles/`, `config/dynamics/`, `config/personas/`).
- [x] **Desacoplamento da captura de contato (Prompt vs. Componente de UI):** Concluído na Fase 4.
- [x] **Refinamento de layout e auditoria de consentimento no card de captura de contato:** Concluído na Fase 4.

## Bugs e Correções
- [ ] **Sincronização da tool `conclude_interview` com a despedida:** O agente às vezes gera a fala textual de agradecimento no turno final sem invocar a tool `conclude_interview` no mesmo turno, exigindo que o usuário envie mais uma mensagem (ex: "obrigado, até mais") para que a tool seja disparada e o `InterviewCompletedCard` de coleta de lead apareça. Investigar calibração de prompt ou detecção de intent/encerramento no backend para acionar a tool simultaneamente.

## Ideias para explorar
- [x] Comparar qualidade da conversa e profundidade das respostas entre modelos (`gemini-3.1-flash-lite` mantido como padrão na Fase 5).
- [ ] Regras granulares de consentimento (pesquisa vs. marketing/novidades) no funil de captação de leads.
