# Plan — Alinhamento da Aplicação à Condução Exploratória V4

## Grupo 1 — Revisão e Alinhamento da Montagem do System Prompt (`config/` e `src/services/prompt-compiler.ts`)
1. Revisar `config/roles/role-discovery-v4.md` para remover instruções antigas conflitantes e alinhá-lo aos 5 arquivos revisados (`goals-mvp-v4.md`, `hypotheses-mvp-v4.md`, `metodologia-the-mom-test-v4.md`, `experie-brand-voice-v4.md`, `conversation-dynamics-v4.md`).
2. Verificar em `src/services/prompt-compiler.ts`, `src/app/api/sessions/route.ts` e `src/app/api/chat/route.ts` a resolução de `{{current_turn}}` e `{{max_turns}}` e a ausência de prompts ou fallbacks conflitantes com a nova dinâmica.

## Grupo 2 — Remoção de `record_goal_progress` das Tools Expostas e Proteção de Metas Vazias (`src/agent.ts`, `src/app/api/chat/route.ts`, `src/utils/goal-criteria-parser.ts`)
1. Atualizar `src/agent.ts` (`createDiscoveryAgent` e `rootAgent`) para expor exclusivamente `[concludeInterviewTool]`.
2. Atualizar `src/app/api/chat/route.ts` para expor apenas `conclude_interview` ao `generateText`, removendo o disparo de `record_goal_progress` e `extractAndRecordMissedGoals` no turno ativo.
3. Garantir em `src/utils/goal-criteria-parser.ts` e `src/app/api/chat/route.ts` que uma lista de metas vazia (`total_defined_goals === 0` e `pending_count === 0`) nunca indique cobertura concluída nem acione encerramento automático, preservando `parseGoalsMarkdown` e `buildGoalsStateSnapshot` para leitura de entrevistas anteriores.

## Grupo 3 — Alinhamento de `conclude_interview` à Dinâmica Revisada (`src/app/api/chat/route.ts`, `src/tools/discovery-tools.ts`, `src/services/telemetry-service.ts`)
1. Atualizar a descrição de `conclude_interview` e dos campos `status` (`"completed"` vs `"timed_out"`) e `summary` (motivo do encerramento, evidências relevantes, interpretações qualificadas e lacunas) em `src/app/api/chat/route.ts`, `src/tools/discovery-tools.ts` e `src/services/telemetry-service.ts` (`DISCOVERY_TOOL_SCHEMAS`).
2. Ajustar os metadados de telemetria (`conclusionDetails`) e o fallback de `summary` no encerramento por limite de turnos (`currentTurn >= research.max_turns`) em `src/app/api/chat/route.ts` para não dependerem de "metas satisfeitas" e preservarem integralmente o `summary` e a exibição do card de contato (`is_completed: true`).

## Grupo 4 — Validação e Testes Automatizados (`tests/`)
1. Atualizar `tests/prompt-compiler.test.ts` para validar o carregamento dos 5 arquivos revisados da V4, a interpolação de `current_turn` e `max_turns` e a ausência de instruções conflitantes.
2. Adicionar testes unitários em `tests/goal-criteria-parser.test.ts` e `tests/discovery-tools.test.ts` cobrindo:
   - Ausência de `record_goal_progress` nas tools expostas ao agente (`createDiscoveryAgent`);
   - Lista de metas vazia (`goals-mvp-v4.md`) sem encerramento automático;
   - Fluxos de `conclude_interview`: encerramento normal (`completed`), pedido explícito para parar (`completed`) e limite de turnos (`timed_out`), preservando o `summary` detalhado.
3. Executar `npm run typecheck` e `npm test` e registrar as evidências em `validation.md` e `specs/roadmap.md`.
