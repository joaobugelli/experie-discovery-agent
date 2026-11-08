import { NodeSDK } from '@opentelemetry/sdk-node';
import { LangfuseSpanProcessor } from '@langfuse/otel';
import { startObservation, propagateAttributes } from '@langfuse/tracing';
import { GoalStateItem, GoalsStateSnapshot } from '../utils/goal-criteria-parser';

export interface ToolSchemaDescriptor {
  name: string;
  description: string;
  input_schema: {
    type: 'object';
    properties: Record<string, { type: string; enum?: string[]; description: string }>;
    required: string[];
  };
  output_schema: {
    type: 'object';
    properties: Record<string, { type: string; description: string }>;
    required: string[];
  };
}

export const DISCOVERY_TOOL_SCHEMAS: Record<string, ToolSchemaDescriptor> = {
  record_goal_progress: {
    name: 'record_goal_progress',
    description:
      'Registra evidências concretas de comportamentos passados obtidas para uma meta de discovery.',
    input_schema: {
      type: 'object',
      properties: {
        goal_id: {
          type: 'string',
          description: 'Identificador ou tópico da meta investigada.',
        },
        evidence_summary: {
          type: 'string',
          description: 'Resumo conciso do fato concreto relatado.',
        },
      },
      required: ['goal_id', 'evidence_summary'],
    },
    output_schema: {
      type: 'object',
      properties: {
        status: {
          type: 'string',
          description: 'Resultado da operação ("recorded" ou "error").',
        },
        goal_id: {
          type: 'string',
          description: 'Identificador da meta processada.',
        },
        error: {
          type: 'string',
          description: 'Mensagem de erro caso a gravação tenha falhado.',
        },
      },
      required: ['status', 'goal_id'],
    },
  },
  conclude_interview: {
    name: 'conclude_interview',
    description:
      'Conclui a entrevista de Customer Discovery no mesmo turno em que enviar o agradecimento final: após a pergunta final e o tratamento da resposta, por pedido explícito da pessoa para parar ou ao atingir o limite de turnos.',
    input_schema: {
      type: 'object',
      properties: {
        status: {
          type: 'string',
          enum: ['completed', 'timed_out'],
          description:
            'Use "timed_out" quando o limite de turnos determinar o encerramento e "completed" nos demais casos (representa o fim da sessão, sem afirmar que todas as hipóteses foram validadas ou todos os objetivos foram cobertos).',
        },
        summary: {
          type: 'string',
          description:
            'Síntese fiel e concisa contendo o motivo do encerramento, as evidências relevantes dos episódios, as incertezas preservadas como incertezas e os pontos pouco explorados/lacunas (evitando conclusões gerais excessivas como "ausência de dificuldades gerais relatada").',
        },
        contact_prompt_shown: {
          type: 'boolean',
          description: 'Flag opcional (a interface web exibe o card de contato automaticamente).',
        },
      },
      required: ['status', 'summary'],
    },
    output_schema: {
      type: 'object',
      properties: {
        status: {
          type: 'string',
          description: 'Confirmação do encerramento ("interview_concluded").',
        },
        finishStatus: {
          type: 'string',
          description: 'Status final solicitado pelo modelo ("completed" ou "timed_out").',
        },
        summary: {
          type: 'string',
          description: 'Síntese final registrada na sessão.',
        },
      },
      required: ['status', 'finishStatus', 'summary'],
    },
  },
};

export interface GoalProgressTelemetryDetails {
  target_goal_id: string;
  submitted_evidence: string;
  goal_criteria: {
    title: string | null;
    priority: string | null;
    what_to_investigate: string | null;
    completion_criteria: string | null;
    do_not_accept: string | null;
  } | null;
  goal_state_before: GoalStateItem;
  goal_state_after: GoalStateItem;
  all_goals_state_before: GoalsStateSnapshot;
  all_goals_state_after: GoalsStateSnapshot;
}

export interface ConclusionTelemetryDetails {
  requested_status: 'completed' | 'timed_out';
  requested_reason: string | null;
  requested_reason_available: boolean;
  requested_reason_note: string;
  summary: string;
  contact_prompt_shown: boolean | null;
  application_decision: 'accepted' | 'rejected';
  decision_reason: string;
  goals_state_at_conclusion: GoalsStateSnapshot | null;
}

export interface ToolExecutionRecord {
  call_id: string;
  observation_id: string | null;
  session_id: string;
  trace_id: string;
  turn_number: number;
  sequence_order: number;
  tool_name: string;
  tool_schema: ToolSchemaDescriptor | null;
  source: 'native_tool_call' | 'text_fallback';
  started_at: string;
  ended_at: string;
  duration_ms: number;
  execution_status: 'success' | 'error' | 'rejected';
  error_message: string | null;
  rejection_reason: string | null;
  input_arguments: unknown;
  output_result: unknown;
  goal_progress_details?: GoalProgressTelemetryDetails;
  conclusion_details?: ConclusionTelemetryDetails;
  metadata?: Record<string, unknown>;
}

export interface TelemetryConfig {
  publicKey?: string;
  secretKey?: string;
  baseUrl?: string;
  enabled?: boolean;
}

export interface StartTurnTraceInput {
  sessionId: string;
  turnNumber: number;
  researchId: string;
  campaignId?: string | null;
  userMessage: string;
  metadata?: Record<string, unknown>;
}

export interface EndTurnTraceInput {
  traceId: string;
  model: string;
  systemPrompt: string;
  agentResponse: string;
  usage?: {
    inputTokens?: number;
    outputTokens?: number;
    totalTokens?: number;
  };
  toolsCalled?: string[];
  isCompleted?: boolean;
  goalsStateInitial?: GoalsStateSnapshot | null;
  goalsStateFinal?: GoalsStateSnapshot | null;
}

export interface RecordToolCallInput {
  traceId: string;
  sessionId?: string;
  turnNumber?: number;
  callId?: string;
  toolName: string;
  source?: 'native_tool_call' | 'text_fallback';
  startedAt?: string | Date;
  endedAt?: string | Date;
  executionStatus?: 'success' | 'error' | 'rejected';
  errorMessage?: string | null;
  rejectionReason?: string | null;
  input: unknown;
  output?: unknown;
  level?: 'DEBUG' | 'DEFAULT' | 'WARNING' | 'ERROR';
  statusMessage?: string;
  goalProgressDetails?: GoalProgressTelemetryDetails;
  conclusionDetails?: ConclusionTelemetryDetails;
  metadata?: Record<string, unknown>;
}

export class TelemetryService {
  private processor: LangfuseSpanProcessor | null = null;
  private sdk: NodeSDK | null = null;
  private isEnabled: boolean;
  private activeSpans: Map<string, ReturnType<typeof startObservation>> = new Map();
  private turnContextByTrace: Map<string, { sessionId: string; turnNumber: number; researchId: string }> =
    new Map();
  private recordedToolsByTrace: Map<string, string[]> = new Map();
  private recordedToolExecutionsByTrace: Map<string, ToolExecutionRecord[]> = new Map();

  constructor(config?: TelemetryConfig) {
    const publicKey = config?.publicKey ?? process.env.LANGFUSE_PUBLIC_KEY;
    const secretKey = config?.secretKey ?? process.env.LANGFUSE_SECRET_KEY;
    const baseUrl = config?.baseUrl ?? process.env.LANGFUSE_BASE_URL ?? 'https://us.cloud.langfuse.com';
    const enabled = config?.enabled ?? Boolean(publicKey && secretKey);

    this.isEnabled = enabled;

    if (enabled && publicKey && secretKey) {
      this.processor = new LangfuseSpanProcessor({
        publicKey,
        secretKey,
        baseUrl,
        exportMode: 'immediate',
      });

      this.sdk = new NodeSDK({
        spanProcessors: [this.processor],
      });
      this.sdk.start();
    }
  }

  isTelemetryEnabled(): boolean {
    return this.isEnabled && this.processor !== null;
  }

  startTurnTrace(input: StartTurnTraceInput): { traceId: string } {
    if (!this.processor) {
      const mockTraceId = `mock-trace-${input.sessionId}-${input.turnNumber}`;
      this.turnContextByTrace.set(mockTraceId, {
        sessionId: input.sessionId,
        turnNumber: input.turnNumber,
        researchId: input.researchId,
      });
      this.recordedToolsByTrace.set(mockTraceId, []);
      this.recordedToolExecutionsByTrace.set(mockTraceId, []);
      return { traceId: mockTraceId };
    }

    let traceId = `trace-${Date.now()}`;

    // Cria o span da observação utilizando propagateAttributes para injetar sessionId e metadata no contexto
    propagateAttributes(
      {
        sessionId: input.sessionId,
        metadata: {
          research_id: input.researchId,
          campaign_id: input.campaignId || '',
          turn_number: String(input.turnNumber),
          ...(input.metadata
            ? Object.fromEntries(
                Object.entries(input.metadata).map(([k, v]) => [k, typeof v === 'string' ? v : JSON.stringify(v)])
              )
            : {}),
        },
      },
      () => {
        const span = startObservation('interview-turn', {
          input: { message: input.userMessage },
        });

        traceId = span.traceId || traceId;
        this.activeSpans.set(traceId, span);
        this.turnContextByTrace.set(traceId, {
          sessionId: input.sessionId,
          turnNumber: input.turnNumber,
          researchId: input.researchId,
        });
        this.recordedToolsByTrace.set(traceId, []);
        this.recordedToolExecutionsByTrace.set(traceId, []);
      }
    );

    return { traceId };
  }

  recordToolCall(input: RecordToolCallInput): ToolExecutionRecord {
    const tools = this.recordedToolsByTrace.get(input.traceId) ?? [];
    tools.push(input.toolName);
    this.recordedToolsByTrace.set(input.traceId, tools);

    const executions = this.recordedToolExecutionsByTrace.get(input.traceId) ?? [];
    const sequenceOrder = executions.length + 1;

    const turnContext = this.turnContextByTrace.get(input.traceId);
    const sessionId =
      input.sessionId ??
      (input.metadata?.session_id as string | undefined) ??
      turnContext?.sessionId ??
      'unknown-session';
    const turnNumber =
      input.turnNumber ??
      (typeof input.metadata?.turn_number === 'number' ? input.metadata.turn_number : undefined) ??
      turnContext?.turnNumber ??
      0;

    const startedAtDate = input.startedAt ? new Date(input.startedAt) : new Date();
    const endedAtDate = input.endedAt ? new Date(input.endedAt) : new Date();
    const startedAtIso = startedAtDate.toISOString();
    const endedAtIso = endedAtDate.toISOString();
    const durationMs = Math.max(0, endedAtDate.getTime() - startedAtDate.getTime());

    const executionStatus: 'success' | 'error' | 'rejected' =
      input.executionStatus ?? (input.level === 'ERROR' ? 'error' : 'success');

    const source: 'native_tool_call' | 'text_fallback' =
      input.source ??
      (input.metadata?.source === 'text_fallback' ? 'text_fallback' : 'native_tool_call');

    const callId = input.callId ?? `${input.traceId}:turn-${turnNumber}:tool-${sequenceOrder}`;
    const toolSchema = DISCOVERY_TOOL_SCHEMAS[input.toolName] ?? null;

    let observationId: string | null = null;

    const record: ToolExecutionRecord = {
      call_id: callId,
      observation_id: null,
      session_id: sessionId,
      trace_id: input.traceId,
      turn_number: turnNumber,
      sequence_order: sequenceOrder,
      tool_name: input.toolName,
      tool_schema: toolSchema,
      source,
      started_at: startedAtIso,
      ended_at: endedAtIso,
      duration_ms: durationMs,
      execution_status: executionStatus,
      error_message: input.errorMessage ?? null,
      rejection_reason: input.rejectionReason ?? null,
      input_arguments: input.input,
      output_result: input.output ?? null,
      ...(input.goalProgressDetails ? { goal_progress_details: input.goalProgressDetails } : {}),
      ...(input.conclusionDetails ? { conclusion_details: input.conclusionDetails } : {}),
      ...(input.metadata ? { metadata: input.metadata } : {}),
    };

    if (this.processor) {
      const parentSpan = this.activeSpans.get(input.traceId);
      if (parentSpan) {
        const resolvedLevel =
          input.level ??
          (executionStatus === 'error'
            ? 'ERROR'
            : executionStatus === 'rejected'
              ? 'WARNING'
              : 'DEFAULT');

        propagateAttributes(
          {
            sessionId,
            metadata: {
              turn_number: String(turnNumber),
              call_id: callId,
              sequence_order: String(sequenceOrder),
              execution_status: executionStatus,
            },
          },
          () => {
            const toolObservation = parentSpan.startObservation(
              input.toolName,
              {
                input: input.input,
                output: input.output,
                level: resolvedLevel,
                statusMessage:
                  input.statusMessage ?? input.errorMessage ?? input.rejectionReason ?? undefined,
                metadata: {
                  call_id: callId,
                  session_id: sessionId,
                  trace_id: input.traceId,
                  turn_number: turnNumber,
                  sequence_order: sequenceOrder,
                  source,
                  started_at: startedAtIso,
                  ended_at: endedAtIso,
                  duration_ms: durationMs,
                  execution_status: executionStatus,
                  error_message: input.errorMessage ?? null,
                  rejection_reason: input.rejectionReason ?? null,
                  tool_schema: toolSchema,
                  ...(input.goalProgressDetails
                    ? { goal_progress_details: input.goalProgressDetails }
                    : {}),
                  ...(input.conclusionDetails
                    ? { conclusion_details: input.conclusionDetails }
                    : {}),
                  ...(input.metadata ?? {}),
                },
              },
              {
                asType: 'tool',
              }
            );

            observationId = toolObservation.id || null;
            record.observation_id = observationId;
            toolObservation.end(endedAtDate);
          }
        );
      }
    }

    executions.push(record);
    this.recordedToolExecutionsByTrace.set(input.traceId, executions);

    return record;
  }

  getRecordedTools(traceId: string): string[] {
    return [...(this.recordedToolsByTrace.get(traceId) ?? [])];
  }

  getRecordedToolExecutions(traceId: string): ToolExecutionRecord[] {
    return [...(this.recordedToolExecutionsByTrace.get(traceId) ?? [])];
  }

  async endTurnTrace(input: EndTurnTraceInput): Promise<void> {
    const recordedTools = this.recordedToolsByTrace.get(input.traceId) ?? [];
    const mergedTools = Array.from(new Set([...recordedTools, ...(input.toolsCalled ?? [])]));
    const toolExecutions = this.recordedToolExecutionsByTrace.get(input.traceId) ?? [];

    this.recordedToolsByTrace.delete(input.traceId);
    this.recordedToolExecutionsByTrace.delete(input.traceId);
    this.turnContextByTrace.delete(input.traceId);

    if (!this.processor) {
      return;
    }

    const span = this.activeSpans.get(input.traceId);
    if (span) {
      span.update({
        output: {
          response: input.agentResponse,
          is_completed: input.isCompleted ?? false,
          tool_executions: toolExecutions,
        },
        metadata: {
          model: input.model,
          tokens: input.usage,
          tools_called: mergedTools,
          tool_calls_count: toolExecutions.length,
          tool_executions: toolExecutions,
          tool_schemas: DISCOVERY_TOOL_SCHEMAS,
          ...(input.goalsStateInitial !== undefined
            ? { goals_state_initial: input.goalsStateInitial }
            : {}),
          ...(input.goalsStateFinal !== undefined
            ? { goals_state_final: input.goalsStateFinal }
            : {}),
        },
      });
      span.end();
      this.activeSpans.delete(input.traceId);
    }

    await this.processor.forceFlush();
  }

  async shutdown(): Promise<void> {
    if (this.processor) {
      await this.processor.forceFlush();
    }
    if (this.sdk) {
      await this.sdk.shutdown();
    }
  }
}
