# Validation — Detalhamento de Atributos, Estado de Metas e Exportação JSON das Tools no Langfuse

## Verificações técnicas
- [x] Checagem de tipos sem erros (`npm run typecheck` — 0 erros).
- [x] Testes automatizados passando (`npm run test` — 14/14 arquivos, 56/56 testes passando).
- [x] Build de produção gerado com sucesso (`npm run build` — Next.js 16.4.0 Turbopack OK).

## Critérios funcionais
- [x] **Registro individual completo por tool call:** Cada chamada de `record_goal_progress` e `conclude_interview` possui `call_id`, `observation_id`, `session_id`, `trace_id`, `turn_number`, `sequence_order`, `started_at`, `ended_at`, `duration_ms`, `execution_status`, `input_arguments` e `output_result`.
- [x] **Estado antes/depois e critérios em `record_goal_progress`:** Registra o estado da meta específica e de todas as metas antes e depois da gravação, incluindo evidências acumuladas e critérios de conclusão extraídos do markdown da pesquisa (`goal-criteria-parser.ts`).
- [x] **Motivo, estado das metas e decisão em `conclude_interview`:** Registra o status e resumo solicitados, sinaliza explicitamente a ausência de campo isolado de motivo quando não existente no schema (`requested_reason_available: false`), inclui o snapshot das metas no momento do encerramento e se a conclusão foi aceita ou rejeitada pela aplicação (`application_decision`).
- [x] **Schemas das ferramentas disponíveis:** `tool_schemas` (`DISCOVERY_TOOL_SCHEMAS`) presente nos metadados do trace e no export JSON.
- [x] **Exportação JSON completa:** Tanto o trace exportado pela UI quanto o script `npm run telemetry:export` incluem os registros detalhados das tools e suas relações com os turnos e observations filhas.

## Revisão humana
- [x] Validar o formato do JSON exportado no Langfuse com os novos atributos detalhados das tools (validado na sessão `6e72b3bf-d233-4c9d-970c-8884df3a8b42`).

## Evidências
- `npm run typecheck`: Compilação TypeScript strict concluída sem erros.
- `npm run test`: 14 suítes e 56 testes unitários aprovados em ~1.89s, incluindo `tests/goal-criteria-parser.test.ts` e `tests/telemetry-service.test.ts`.
- `npm run build`: Build de produção Next.js concluído em ~2.1s sem avisos ou erros.
