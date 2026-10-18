import { describe, expect, it, vi } from 'vitest';
import { TelemetryService } from '../src/services/telemetry-service.js';

describe('TelemetryService (Langfuse Integration)', () => {
  it('deve gerar identificador sintético e rastrear tools em memória quando não configurado com chaves', async () => {
    const telemetry = new TelemetryService({ enabled: false });
    expect(telemetry.isTelemetryEnabled()).toBe(false);

    const result = telemetry.startTurnTrace({
      sessionId: 'sess-123',
      turnNumber: 1,
      researchId: 'research-problem-validation-v1',
      userMessage: 'Oi, tudo bem?',
    });

    expect(result.traceId).toBe('mock-trace-sess-123-1');

    telemetry.recordToolCall({
      traceId: result.traceId,
      toolName: 'record_goal_progress',
      input: { goal_id: 'frequencia', evidence_summary: 'Vai toda semana' },
      output: { status: 'recorded', goal_id: 'frequencia' },
      metadata: { source: 'native_tool_call', turn_number: 1 },
    });

    expect(telemetry.getRecordedTools(result.traceId)).toEqual(['record_goal_progress']);

    await telemetry.endTurnTrace({
      traceId: result.traceId,
      model: 'gemini-3.1-flash-lite',
      systemPrompt: 'Prompt',
      agentResponse: 'Resposta',
    });

    expect(telemetry.getRecordedTools(result.traceId)).toEqual([]);
  });

  it('deve inicializar cliente quando configurado explicitamente e criar observation interview-turn', async () => {
    const telemetry = new TelemetryService({
      publicKey: 'pk-lf-test',
      secretKey: 'sk-lf-test',
      baseUrl: 'https://cloud.langfuse.com',
      enabled: true,
    });

    expect(telemetry.isTelemetryEnabled()).toBe(true);

    const traceResult = telemetry.startTurnTrace({
      sessionId: 'sess-abc',
      turnNumber: 2,
      researchId: 'research-problem-validation-v1',
      campaignId: 'camp-xyz',
      userMessage: 'Fui no restaurante semana passada',
    });

    expect(traceResult.traceId).toBeDefined();
    expect(typeof traceResult.traceId).toBe('string');

    // Inspeciona o span criado internamente
    const activeSpans = (telemetry as unknown as { activeSpans: Map<string, any> }).activeSpans;
    const parentSpan = activeSpans.get(traceResult.traceId);
    expect(parentSpan).toBeDefined();
    expect(parentSpan.otelSpan?.name).toBe('interview-turn');

    await telemetry.shutdown();
  });

  it('deve criar observations filhas do tipo tool e consolidar tools_called ao encerrar o trace', async () => {
    const telemetry = new TelemetryService({
      publicKey: 'pk-lf-test',
      secretKey: 'sk-lf-test',
      baseUrl: 'https://cloud.langfuse.com',
      enabled: true,
    });

    const { traceId } = telemetry.startTurnTrace({
      sessionId: 'sess-tools',
      turnNumber: 3,
      researchId: 'research-problem-validation-v1',
      userMessage: 'Costumo ir toda sexta e já contei tudo!',
    });

    const activeSpans = (telemetry as unknown as { activeSpans: Map<string, any> }).activeSpans;
    const parentSpan = activeSpans.get(traceId);
    const startChildSpy = vi.spyOn(parentSpan, 'startObservation');
    const updateSpanSpy = vi.spyOn(parentSpan, 'update');
    const endSpanSpy = vi.spyOn(parentSpan, 'end');

    // Evita chamada HTTP real no forceFlush durante o teste unitário
    const processor = (telemetry as unknown as { processor: { forceFlush: () => Promise<void> } }).processor;
    vi.spyOn(processor, 'forceFlush').mockResolvedValue(undefined);

    telemetry.recordToolCall({
      traceId,
      toolName: 'record_goal_progress',
      input: { goal_id: 'habito-saida', evidence_summary: 'Sai toda sexta-feira' },
      output: { status: 'recorded', goal_id: 'habito-saida' },
      metadata: { source: 'native_tool_call', turn_number: 3 },
    });

    telemetry.recordToolCall({
      traceId,
      toolName: 'conclude_interview',
      input: { status: 'completed', summary: 'Entrevista concluída com sucesso' },
      output: { status: 'interview_concluded', finishStatus: 'completed', summary: 'Entrevista concluída com sucesso' },
      metadata: { source: 'native_tool_call', turn_number: 3 },
    });

    expect(startChildSpy).toHaveBeenCalledTimes(2);
    expect(startChildSpy).toHaveBeenNthCalledWith(
      1,
      'record_goal_progress',
      {
        input: { goal_id: 'habito-saida', evidence_summary: 'Sai toda sexta-feira' },
        output: { status: 'recorded', goal_id: 'habito-saida' },
        level: 'DEFAULT',
        statusMessage: undefined,
        metadata: { source: 'native_tool_call', turn_number: 3 },
      },
      { asType: 'tool' }
    );
    expect(startChildSpy).toHaveBeenNthCalledWith(
      2,
      'conclude_interview',
      {
        input: { status: 'completed', summary: 'Entrevista concluída com sucesso' },
        output: {
          status: 'interview_concluded',
          finishStatus: 'completed',
          summary: 'Entrevista concluída com sucesso',
        },
        level: 'DEFAULT',
        statusMessage: undefined,
        metadata: { source: 'native_tool_call', turn_number: 3 },
      },
      { asType: 'tool' }
    );

    expect(telemetry.getRecordedTools(traceId)).toEqual(['record_goal_progress', 'conclude_interview']);

    await telemetry.endTurnTrace({
      traceId,
      model: 'gemini-3.1-flash-lite',
      systemPrompt: 'System prompt',
      agentResponse: 'Muito obrigado por compartilhar!',
      usage: { inputTokens: 100, outputTokens: 30, totalTokens: 130 },
    });

    expect(updateSpanSpy).toHaveBeenCalledWith({
      output: { response: 'Muito obrigado por compartilhar!' },
      metadata: {
        model: 'gemini-3.1-flash-lite',
        tokens: { inputTokens: 100, outputTokens: 30, totalTokens: 130 },
        tools_called: ['record_goal_progress', 'conclude_interview'],
      },
    });
    expect(endSpanSpy).toHaveBeenCalledOnce();
    expect(telemetry.getRecordedTools(traceId)).toEqual([]);
  });
});