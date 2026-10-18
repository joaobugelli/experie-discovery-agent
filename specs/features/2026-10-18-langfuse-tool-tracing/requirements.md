# Requirements — Rastreamento de Disparo de Tools e Padronização de Traces no Langfuse

## Objetivo e escopo
Garantir visibilidade completa no Langfuse sobre quando e como o agente conversacional invoca as tools de discovery (`record_goal_progress` e `conclude_interview`), além de padronizar a nomenclatura dos traces de turno para `interview-turn` de modo a permitir agregação analítica de latência, tokens e custos.

## Comportamento esperado
- **Padronização do nome do trace:** Todo turno de entrevista registrado por `TelemetryService.startTurnTrace()` utiliza o nome fixo `interview-turn` (em vez de `interview-turn-{turnNumber}`), mantendo o número do turno nos metadados (`turn_number` e `current_turn`).
- **Observations filhas do tipo `tool`:**
  - Sempre que `record_goal_progress` ou `conclude_interview` for executada durante um turno, o `TelemetryService.recordToolCall()` cria uma observation filha (`asType: 'tool'`) vinculada ao span ativo do turno (`traceId`).
  - A observation registra `input` (argumentos recebidos pela tool), `output` (resultado retornado ou erro), `level` (`DEFAULT` ou `ERROR`) e `metadata` (incluindo a origem `source: 'native_tool_call'` ou `'text_fallback'`).
- **Interceptação de fallback de texto (`extractAndRecordMissedGoals`):**
  - Quando o modelo emite `record_goal_progress(...)` acidentalmente no corpo de texto e o sanitizador de backend intercepta e persiste a meta no Supabase, essa execução também é registrada no Langfuse como observation filha do tipo `tool` com `metadata: { source: 'text_fallback' }`.
- **Lista consolidada em `metadata.tools_called`:**
  - Ao encerrar o turno via `endTurnTrace()`, o campo `metadata.tools_called` do trace principal consolida automaticamente os nomes de todas as tools acionadas durante aquele turno (mesclando as registradas via `recordToolCall` e eventuais passadas explicitamente em `EndTurnTraceInput.toolsCalled`).
- **Resiliência:** Caso a telemetria esteja desabilitada ou falhe, o fluxo da conversa e a persistência no Supabase seguem funcionando normalmente sem interrupção.

## Restrições e decisões
- Utilizar a API oficial `@langfuse/tracing` (`span.startObservation(name, attributes, { asType: 'tool' })`) para manter a hierarquia OpenTelemetry nativa dentro do mesmo `traceId` do turno.
- Manter compatibilidade retroativa com a interface `EndTurnTraceInput` (`toolsCalled?: string[]`) e com os scripts de diagnóstico (`scripts/test-langfuse-connection.ts`).

## Fora do escopo
- Alterações na lógica de prompt ou nos schemas do banco de dados Supabase.
- Criação de traces independentes separados do turno para chamadas de tools.
- Alterações visuais na interface web do chat.
