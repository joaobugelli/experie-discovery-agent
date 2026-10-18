import { NodeSDK } from '@opentelemetry/sdk-node';
import { LangfuseSpanProcessor } from '@langfuse/otel';
import { startObservation, propagateAttributes } from '@langfuse/tracing';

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
}

export interface RecordToolCallInput {
  traceId: string;
  toolName: string;
  input: unknown;
  output?: unknown;
  level?: 'DEBUG' | 'DEFAULT' | 'WARNING' | 'ERROR';
  statusMessage?: string;
  metadata?: Record<string, unknown>;
}

export class TelemetryService {
  private processor: LangfuseSpanProcessor | null = null;
  private sdk: NodeSDK | null = null;
  private isEnabled: boolean;
  private activeSpans: Map<string, ReturnType<typeof startObservation>> = new Map();
  private recordedToolsByTrace: Map<string, string[]> = new Map();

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
      this.recordedToolsByTrace.set(mockTraceId, []);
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
        this.recordedToolsByTrace.set(traceId, []);
      }
    );

    return { traceId };
  }

  recordToolCall(input: RecordToolCallInput): void {
    const tools = this.recordedToolsByTrace.get(input.traceId) ?? [];
    tools.push(input.toolName);
    this.recordedToolsByTrace.set(input.traceId, tools);

    if (!this.processor) {
      return;
    }

    const parentSpan = this.activeSpans.get(input.traceId);
    if (!parentSpan) {
      return;
    }

    const toolObservation = parentSpan.startObservation(
      input.toolName,
      {
        input: input.input,
        output: input.output,
        level: input.level ?? 'DEFAULT',
        statusMessage: input.statusMessage,
        metadata: input.metadata,
      },
      { asType: 'tool' }
    );
    toolObservation.end();
  }

  getRecordedTools(traceId: string): string[] {
    return [...(this.recordedToolsByTrace.get(traceId) ?? [])];
  }

  async endTurnTrace(input: EndTurnTraceInput): Promise<void> {
    const recordedTools = this.recordedToolsByTrace.get(input.traceId) ?? [];
    const mergedTools = Array.from(new Set([...recordedTools, ...(input.toolsCalled ?? [])]));
    this.recordedToolsByTrace.delete(input.traceId);

    if (!this.processor) {
      return;
    }

    const span = this.activeSpans.get(input.traceId);
    if (span) {
      span.update({
        output: { response: input.agentResponse },
        metadata: {
          model: input.model,
          tokens: input.usage,
          tools_called: mergedTools,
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