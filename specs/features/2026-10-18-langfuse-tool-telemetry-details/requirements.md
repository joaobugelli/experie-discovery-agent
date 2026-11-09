# Requirements — Detalhamento de Atributos, Estado de Metas e Exportação JSON das Tools no Langfuse

## Objetivo e escopo
Enriquecer a instrumentação de telemetria e a exportação JSON do Langfuse para que cada invocação das tools `record_goal_progress` e `conclude_interview` contenha um registro completo e auditável (argumentos, resultado, status de execução, horários de início/fim, identificadores de correlação e ordem de execução, estado das metas antes e depois com critérios de cobertura, motivo/decisão de encerramento e schemas das ferramentas), tanto nas observations filhas (`asType: 'tool'`) quanto embutido no trace do turno e em um script dedicado de exportação JSON.

## Comportamento esperado
- **Registro individual detalhado por chamada de tool (`ToolExecutionRecord`):**
  - `call_id` (identificador único da chamada), `observation_id` (ID da observation filha no Langfuse), `session_id`, `trace_id`, `turn_number` e `sequence_order` (ordem sequencial 1-based dentro do turno).
  - `tool_name`, `source` (`'native_tool_call'` ou `'text_fallback'`), `started_at`, `ended_at` e `duration_ms`.
  - `execution_status` (`'success' | 'error' | 'rejected'`), `error_message` / `rejection_reason`, `input_arguments` (argumentos completos enviados pelo modelo) e `output_result` (resultado completo retornado pela execução).
- **Detalhes específicos para `record_goal_progress` (`goal_progress_details`):**
  - Estado da meta alvo antes (`goal_state_before`) e depois (`goal_state_after`) da atualização, além do snapshot consolidado de todas as metas da pesquisa antes (`all_goals_state_before`) e depois (`all_goals_state_after`).
  - Critérios usados para considerar a meta concluída (`goal_criteria`: título, o que investigar, critério de cobertura suficiente/evidência válida e restrições extraídos do markdown de metas da pesquisa ativa).
  - Verificação explícita de erro na persistência no Supabase (`session_goals`) para capturar eventuais falhas de integração.
- **Detalhes específicos para `conclude_interview` (`conclusion_details`):**
  - Status solicitado (`completed` ou `timed_out`) e `summary`.
  - Sinalização explícita sobre o motivo isolado de encerramento (`requested_reason: null`, `requested_reason_available: false`, `requested_reason_signal` informando que o contrato atual da ferramenta utiliza apenas `status` e `summary`).
  - Estado consolidado das metas no momento exato do encerramento (`goals_state_at_conclusion`).
  - Decisão da aplicação (`application_decision: 'accepted' | 'rejected'` e `decision_reason`).
- **Disponibilização dos Schemas das Tools (`tool_schemas`):**
  - Definição estruturada (JSON Schema de parâmetros de entrada, formato de saída e descrição) de `record_goal_progress` e `conclude_interview` anexada ao trace e ao export JSON.
- **Exportação JSON completa (UI do Langfuse + CLI):**
  - O span principal `interview-turn` armazena `tool_executions`, `tool_schemas`, `goals_state_initial` e `goals_state_final` em seus metadados/output, garantindo que o export JSON direto da tabela do Langfuse contenha todos os registros e relações com o turno.
  - Um script CLI (`npm run telemetry:export`) consulta a API do Langfuse para exportar traces e suas observations filhas estruturadas em JSON por `sessionId`, `traceId` ou últimas execuções.

## Restrições e decisões
- Manter inalterado o comportamento conversacional e funcional do agente em produção (alteração estritamente de observabilidade e auditoria).
- Não modificar `scripts/interactive-chat.ts` nem os arquivos da suíte `v3` de prompts que estão sendo editados em paralelo pelo usuário.

## Fora do escopo
- Alterações no contrato das tools exposto ao modelo LLM (ex.: adicionar novos parâmetros obrigatórios no prompt/tool que alterem o comportamento do agente).
- Alterações de UI no frontend do chat.
