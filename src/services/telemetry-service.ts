import { Langfuse } from 'langfuse';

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

export class TelemetryService {
  private client: Langfuse | null = null;
  private isEnabled: boolean;

  constructor(config?: TelemetryConfig) {
    const publicKey = config?.publicKey ?? process.env.LANGFUSE_PUBLIC_KEY;
    const secretKey = config?.secretKey ?? process.env.LANGFUSE_SECRET_KEY;
    const baseUrl = config?.baseUrl ?? process.env.LANGFUSE_BASE_URL ?? 'https://cloud.langfuse.com';
    const enabled = config?.enabled ?? Boolean(publicKey && secretKey);

    this.isEnabled = enabled;

    if (enabled && publicKey && secretKey) {
      this.client = new Langfuse({
        publicKey,
        secretKey,
        baseUrl,
      });
    }
  }

  isTelemetryEnabled(): boolean {
    return this.isEnabled && this.client !== null;
  }

  startTurnTrace(input: StartTurnTraceInput): { traceId: string } {
    if (!this.client) {
      // Se telemetria estiver desligada em testes locais, gera um identificador sintético
      return { traceId: `mock-trace-${input.sessionId}-${input.turnNumber}` };
    }

    const trace = this.client.trace({
      name: `interview-turn-${input.turnNumber}`,
      sessionId: input.sessionId,
      metadata: {
        research_id: input.researchId,
        campaign_id: input.campaignId ?? null,
        turn_number: input.turnNumber,
        ...(input.metadata ?? {}),
      },
      input: {
        message: input.userMessage,
      },
    });

    return { traceId: trace.id };
  }

  async endTurnTrace(input: EndTurnTraceInput): Promise<void> {
    if (!this.client) {
      return;
    }

    const trace = this.client.trace({ id: input.traceId });

    trace.generation({
      name: 'gemini-generation',
      model: input.model,
      input: input.systemPrompt,
      output: input.agentResponse,
      usage: {
        input: input.usage?.inputTokens,
        output: input.usage?.outputTokens,
        total: input.usage?.totalTokens,
      },
      metadata: {
        tools_called: input.toolsCalled ?? [],
      },
    });

    await this.client.flushAsync();
  }

  async shutdown(): Promise<void> {
    if (this.client) {
      await this.client.shutdownAsync();
    }
  }
}