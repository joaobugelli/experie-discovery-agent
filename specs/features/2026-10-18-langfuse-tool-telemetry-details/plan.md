# Plan — Detalhamento de Atributos, Estado de Metas e Exportação JSON das Tools no Langfuse

## Grupo 1 — Parser de Critérios de Metas e Snapshots (`src/utils/goal-criteria-parser.ts`)
1. Criar `src/utils/goal-criteria-parser.ts` para extrair de qualquer arquivo markdown de metas (`goals-mvp-v1.md`, `goals-mvp-v2.md`, `goals-mvp-v3.md`):
   - `goal_id`, `title`, `priority`, `what_to_investigate`, `completion_criteria`, `do_not_accept`.
2. Implementar `buildGoalsStateSnapshot(goalDefinitions, recordedSessionGoals)` retornando o estado consolidado de todas as metas da pesquisa (quais estão `satisfied` ou `pending`, quantidade e lista de evidências registradas, e critérios de cobertura de cada meta).

## Grupo 2 — Evolução do `TelemetryService` e Schemas das Tools (`src/services/telemetry-service.ts`)
1. Definir e exportar `DISCOVERY_TOOL_SCHEMAS` contendo a documentação e o JSON Schema de `input` e `output` para `record_goal_progress` e `conclude_interview`.
2. Definir `ToolExecutionRecord` com:
   - `call_id`, `observation_id`, `session_id`, `trace_id`, `turn_number`, `sequence_order`
   - `tool_name`, `source`, `started_at`, `ended_at`, `duration_ms`
   - `execution_status` (`'success' | 'error' | 'rejected'`), `error_message`, `rejection_reason`
   - `input_arguments`, `output_result`
   - `goal_progress_details` (para `record_goal_progress`) e `conclusion_details` (para `conclude_interview`).
3. Atualizar `recordToolCall` para:
   - Gerar `call_id` e `sequence_order` sequencial por turno/trace.
   - Passar `startTime` e `endTime` reais para a observation filha `asType: 'tool'` no Langfuse e capturar o `observation_id` gerado.
   - Gravar o registro enriquecido tanto na observation filha quanto na lista de execuções do turno (`recordedToolExecutionsByTrace`).
4. Atualizar `endTurnTrace` para incluir `tool_executions`, `tool_schemas`, `goals_state_initial` e `goals_state_final` nos metadados e output do trace principal.

## Grupo 3 — Instrumentação Completa em `/api/chat` (`src/app/api/chat/route.ts`)
1. Carregar as definições de metas da pesquisa ativa (`configRepo.getMarkdown('goals', research.goals)`) e as metas já registradas na sessão (`sessionRepo.getGoals(session.session_id)`).
2. Capturar `goalsStateInitial` no início do turno.
3. Em `record_goal_progress` (chamada nativa e fallback `extractAndRecordMissedGoals`):
   - Medir `started_at` e `ended_at`.
   - Capturar `all_goals_state_before` e `goal_state_before`.
   - Verificar explicitamente `error` no insert do Supabase (`session_goals`), atualizando a lista em memória de metas da sessão em caso de sucesso.
   - Capturar `all_goals_state_after` e `goal_state_after`, além de `goal_criteria` da meta acionada, registrando tudo via `telemetry.recordToolCall`.
4. Em `conclude_interview`:
   - Medir `started_at` e `ended_at`.
   - Registrar `requested_status`, `summary`, sinalização explícita de ausência de campo dedicado para motivo isolado (`requested_reason: null`, `requested_reason_available: false`, `requested_reason_signal`), `goals_state_at_conclusion` e `application_decision: 'accepted'`.
5. No `endTurnTrace`, enviar também `goalsStateInitial` e `goalsStateFinal`.

## Grupo 4 — Script de Exportação JSON do Langfuse e Testes
1. Criar `scripts/export-langfuse-traces.ts` e adicionar o script `"telemetry:export"` no `package.json` para buscar traces e observations filhas via API REST do Langfuse (filtrando por `--session`, `--trace` ou `--limit`), consolidando turnos, chamadas de tools ordenadas, estado das metas e schemas em JSON.
2. Criar testes unitários para o parser de metas (`tests/goal-criteria-parser.test.ts`) e expandir `tests/telemetry-service.test.ts`.
3. Validar com `npm run typecheck`, `npm run test` e `npm run build` e registrar evidências em `validation.md`.
