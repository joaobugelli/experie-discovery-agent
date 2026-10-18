# Plan — Rastreamento de Disparo de Tools e Padronização de Traces no Langfuse

## Grupo 1 — Evolução do `TelemetryService`
1. Padronizar o nome da observation raiz em `startTurnTrace` de `interview-turn-${input.turnNumber}` para `interview-turn`.
2. Criar a interface `RecordToolCallInput` e o método `recordToolCall(input: RecordToolCallInput)` em `src/services/telemetry-service.ts`:
   - Localizar o span ativo pelo `traceId`.
   - Criar uma observation filha com `span.startObservation(input.toolName, { input, output, metadata, level, statusMessage }, { asType: 'tool' })` e finalizá-la (`.end()`).
   - Acumular o nome da tool em um mapa interno por `traceId` (`recordedToolsByTrace`) para que `endTurnTrace` preencha `metadata.tools_called` automaticamente mesmo se o chamador não repassar a lista manualmente.
3. Em `endTurnTrace`, consolidar os nomes das tools registradas via `recordToolCall` com `input.toolsCalled` (sem duplicatas, ou mantendo a ordem de chamadas) e limpar o estado em memória do `traceId`.

## Grupo 2 — Instrumentação na Rota `/api/chat` e Scripts
1. Em `src/app/api/chat/route.ts`:
   - Instrumentar `tools.record_goal_progress.execute` para chamar `telemetry.recordToolCall` com `input: { goal_id, evidence_summary }`, `output` do registro (ou erro caso a inserção no Supabase falhe) e `metadata: { source: 'native_tool_call', turn_number: currentTurn }`.
   - Instrumentar `tools.conclude_interview.execute` para chamar `telemetry.recordToolCall` com `input: { status, summary, contact_prompt_shown }`, `output` e `metadata: { source: 'native_tool_call', turn_number: currentTurn }`.
   - Atualizar `extractAndRecordMissedGoals` para receber `telemetry` e `traceId` (e `currentTurn`), registrando cada meta interceptada via `telemetry.recordToolCall` com `metadata: { source: 'text_fallback', turn_number: currentTurn }`.
2. Atualizar `scripts/test-langfuse-connection.ts` para demonstrar e testar também o envio de `recordToolCall` durante o trace de verificação.

## Grupo 3 — Testes Automatizados e Documentação
1. Expandir `tests/telemetry-service.test.ts` para validar:
   - Nome padronizado `interview-turn` e metadados do turno.
   - Registro de chamadas de tools (`recordToolCall`) como observations filhas do tipo `tool` e consolidação automática em `metadata.tools_called` no `endTurnTrace`.
   - Funcionamento seguro (no-op) quando a telemetria está desabilitada.
2. Atualizar `specs/roadmap.md` e `specs/backlog.md` refletindo a entrega.

## Grupo 4 — Verificação e Evidências
1. Executar `npm run typecheck`, `npm run test` e `npm run build`.
2. Registrar os resultados em `validation.md`.
