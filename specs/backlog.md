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

- [ ] **Desacoplamento da captura de contato (Prompt vs. Componente de UI):**
  - **Problema observado:** No encerramento da entrevista, o agente às vezes pede o WhatsApp/e-mail no próprio texto da mensagem, se confundindo e competindo com o card de encerramento (`InterviewCompletedCard`) que já aparece na tela.
  - **Hipótese de solução:** Remover a instrução de pedir contato direto de dentro do prompt conversacional do agente, deixando a captura 100% a cargo do componente de interface de encerramento. Realizar testes de estresse na transição de encerramento.
  - **Arquivos impactados:** `config/templates/system-prompt.md`, `config/researches/*.json`, `src/services/prompt-compiler.ts`.

- [ ] **Refinamento de layout e auditoria de consentimento no card de captura de contato:**
  - **Problema observado:** Suspeita de que o checkbox de consentimento foi marcado no teste, mas não registrou corretamente como `true` no banco de dados Supabase (`leads.consent`).
  - **Itens de ação / análise:**
    1. Auditar o binding de estado do checkbox em `InterviewCompletedCard.tsx` e o envio/gravação em `/api/leads`.
    2. Refinar o layout visual e espaçamentos do componente de encerramento.
    3. Avaliar regra de dois checkboxes de consentimento (ex: 1 para autorizar o armazenamento dos dados de pesquisa e outro para receber novidades/alertas sobre o Experiê).
  - **Arquivos impactados:** `src/app/c/[hash]/components/InterviewCompletedCard.tsx`, `src/app/api/leads/route.ts`, schema de `leads`.

## Ideias para explorar
- Comparar qualidade da conversa e profundidade das respostas entre modelos (`gemini-3.1-flash-lite` vs `gemini-3.8-flash`).
- Regras granulares de consentimento (pesquisa vs. marketing/novidades) no funil de captação de leads.
