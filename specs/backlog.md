# Backlog

Ideias e melhorias ainda não priorizadas para implementação.

## Funcionalidades
- *Nenhuma funcionalidade pendente de priorização no momento.*

## Melhorias
- [ ] **Calibração de concisão do agente e tratamento de edge cases:**
  - **Contexto real:** Durante teste de provocação: *"o que vc quer saber? me conte tudo de uma vez"*.
  - **Problema observado:** O agente respondeu com 3 parágrafos explicativos (textão) justificando a pesquisa antes de fazer a pergunta.
  - **Comportamento esperado:** Mensagens de 1 a 2 frases curtas (estilo WhatsApp), contorno rápido com leveza e pergunta de fato passado imediatamente, sem justificativas meta sobre a pesquisa.
  - **Arquivos impactados:** `config/personas/experie-brand-voice.md` e `config/methodologies/metodologia-the-mom-test.md`.

## Ideias para explorar
- Comparar qualidade da conversa e profundidade das respostas entre modelos (`gemini-3.1-flash-lite` vs `gemini-3.8-flash`).
