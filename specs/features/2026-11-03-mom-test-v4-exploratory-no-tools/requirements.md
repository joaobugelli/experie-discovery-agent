# Requirements — Alinhamento da Aplicação à Condução Exploratória V4

## Objetivo e escopo
Ajustar a aplicação e a montagem do System Prompt para ficarem integralmente coerentes com os 5 arquivos de prompt da **V4** revisados manualmente pelo fundador (`goals-mvp-v4.md`, `hypotheses-mvp-v4.md`, `metodologia-the-mom-test-v4.md`, `experie-brand-voice-v4.md` e `conversation-dynamics-v4.md`), removendo `record_goal_progress` das ferramentas expostas ao agente, alinhando `conclude_interview` aos novos critérios de encerramento e preservando a compatibilidade para leitura de entrevistas anteriores.

## Comportamento esperado
- **1. Remoção de `record_goal_progress` das ferramentas expostas ao agente:**
  - O agente conversacional (em `src/app/api/chat/route.ts` e `src/agent.ts`) passa a receber exclusivamente a ferramenta `conclude_interview`.
  - O acompanhamento da cobertura dos objetivos ocorre pela leitura do histórico da conversa conforme os critérios do prompt, sem chamadas de tool de progresso por meta e sem interceptação de texto `extractAndRecordMissedGoals`.
  - Uma lista de metas vazia (`goalDefinitions.length === 0` e `sessionGoals.length === 0`, como ocorre com `goals-mvp-v4.md`) **nunca** faz a aplicação considerar automaticamente que os objetivos foram atendidos nem dispara encerramento automático.
  - A compatibilidade para consultar registros de entrevistas anteriores (`session_goals`, `parseGoalsMarkdown`, `buildGoalsStateSnapshot`, `DISCOVERY_TOOL_SCHEMAS` e exportação de traces do Langfuse) permanece preservada.
- **2. Alinhamento de `conclude_interview` à dinâmica revisada:**
  - Descrição da ferramenta e de seus parâmetros (`status`, `summary`, `contact_prompt_shown`) atualizada em `src/app/api/chat/route.ts`, `src/tools/discovery-tools.ts` e `src/services/telemetry-service.ts` para refletir os critérios de `conversation-dynamics-v4.md`:
    - Encerramento normal após a pergunta final e o tratamento da resposta (inclusive quando não houver episódio aplicável ou a pessoa não conseguir acrescentar detalhes);
    - Pedido explícito da pessoa para parar (encerramento imediato, sem exigir a pergunta final);
    - Limite de turnos atingido (`current_turn >= max_turns`).
  - Manutenção estrita do contrato de campos existentes:
    - `status`: `"timed_out"` quando o limite de turnos determinar o encerramento e `"completed"` nos demais casos (`"completed"` representa o fim da sessão, sem afirmar que todas as hipóteses foram validadas ou todos os objetivos foram cobertos).
    - `summary`: aceita e preserva o motivo do encerramento (suficiência do episódio, ausência de episódio aplicável, dificuldade de recordar, pedido da pessoa ou limite de turnos), os fatos/evidências relevantes dos episódios, as interpretações qualificadas e as lacunas.
    - `contact_prompt_shown`: flag opcional preservada.
  - O card de contato (`InterviewCompletedCard`) continua sendo exibido após a conclusão (`is_completed: true`).
- **3. Montagem limpa e consistente do System Prompt:**
  - `PromptCompiler` carrega os 5 arquivos substituídos (`goals-mvp-v4.md`, `hypotheses-mvp-v4.md`, `metodologia-the-mom-test-v4.md`, `experie-brand-voice-v4.md`, `conversation-dynamics-v4.md`) junto a `context-mvp-v2.md` e `role-discovery-v4.md`.
  - `config/roles/role-discovery-v4.md` é alinhado aos 5 arquivos revisados, sem regras antigas conflitantes sobre abertura, exemplos de perguntas ou checklists de metas.
  - Placeholders `{{current_turn}}` e `{{max_turns}}` são interpolados corretamente em todos os turnos.
- **4. Validação técnica e funcional:**
  - Testes automatizados verificam que `record_goal_progress` não é exposta ao agente, que metas vazias não provocam encerramento automático e que os 3 fluxos de conclusão (normal após pergunta final, pedido para parar e limite de turnos `timed_out`) funcionam e preservam o `summary`.

## Restrições e decisões
- **Preservação de contrato de dados e histórico:** Nenhuma coluna ou tabela do Supabase (`session_goals`, `sessions`, `messages`, `leads`) é removida, garantindo leitura íntegra de sessões históricas das versões V1, V2 e V3.
- **Sem novos campos no schema de `conclude_interview`:** Mantidos exatamente `status`, `summary` e `contact_prompt_shown`.

## Fora do escopo
- Alterações de layout nos componentes visuais do frontend.
- Novos campos no banco de dados.
