import { describe, expect, it, vi } from 'vitest';
import { DISCOVERY_TOOL_SCHEMAS, TelemetryService } from '../src/services/telemetry-service.js';
import {
  buildGoalsStateSnapshot,
  getGoalStateFromSnapshot,
  parseGoalsMarkdown,
} from '../src/utils/goal-criteria-parser.js';
import { buildExportTurnEntry } from '../scripts/export-langfuse-traces.js';

describe('TelemetryService (Langfuse Integration & Detailed Tool Tracing)', () => {
  const sampleGoalsMd = `
## 1. Motivações e ocasiões
- **ID:** \`motivacoes-e-ocasioes\`
- **Investigar:** circunstância, companhia e motivo para sair.
- **Cobertura suficiente:** episódio identificável com contexto e motivação.
`;

  it('deve gerar identificador sintético e rastrear execuções detalhadas de tools em memória quando desabilitado', async () => {
    const telemetry = new TelemetryService({ enabled: false });
    expect(telemetry.isTelemetryEnabled()).toBe(false);

    const result = telemetry.startTurnTrace({
      sessionId: 'sess-123',
      turnNumber: 1,
      researchId: 'research-problem-validation-v1',
      userMessage: 'Oi, tudo bem?',
    });

    expect(result.traceId).toBe('mock-trace-sess-123-1');

    const record = telemetry.recordToolCall({
      traceId: result.traceId,
      toolName: 'record_goal_progress',
      startedAt: '2026-10-18T01:00:00.000Z',
      endedAt: '2026-10-18T01:00:00.120Z',
      input: { goal_id: 'motivacoes-e-ocasioes', evidence_summary: 'Vai toda semana' },
      output: { status: 'recorded', goal_id: 'motivacoes-e-ocasioes' },
      metadata: { source: 'native_tool_call', turn_number: 1 },
    });

    expect(record.call_id).toBe('mock-trace-sess-123-1:turn-1:tool-1');
    expect(record.sequence_order).toBe(1);
    expect(record.session_id).toBe('sess-123');
    expect(record.turn_number).toBe(1);
    expect(record.duration_ms).toBe(120);
    expect(record.execution_status).toBe('success');
    expect(record.tool_schema).toEqual(DISCOVERY_TOOL_SCHEMAS.record_goal_progress);

    expect(telemetry.getRecordedTools(result.traceId)).toEqual(['record_goal_progress']);
    expect(telemetry.getRecordedToolExecutions(result.traceId)).toHaveLength(1);

    await telemetry.endTurnTrace({
      traceId: result.traceId,
      model: 'gemini-3.1-flash-lite',
      systemPrompt: 'Prompt',
      agentResponse: 'Resposta',
    });

    expect(telemetry.getRecordedTools(result.traceId)).toEqual([]);
    expect(telemetry.getRecordedToolExecutions(result.traceId)).toEqual([]);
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

    const activeSpans = (telemetry as unknown as { activeSpans: Map<string, any> }).activeSpans;
    const parentSpan = activeSpans.get(traceResult.traceId);
    expect(parentSpan).toBeDefined();
    expect(parentSpan.otelSpan?.name).toBe('interview-turn');

    await telemetry.shutdown();
  });

  it('deve registrar estado antes/depois em record_goal_progress, detalhes de conclude_interview e schemas no endTurnTrace', async () => {
    const telemetry = new TelemetryService({
      publicKey: 'pk-lf-test',
      secretKey: 'sk-lf-test',
      baseUrl: 'https://cloud.langfuse.com',
      enabled: true,
    });

    const defs = parseGoalsMarkdown(sampleGoalsMd);
    const beforeSnapshot = buildGoalsStateSnapshot(defs, []);
    const afterSnapshot = buildGoalsStateSnapshot(defs, [
      {
        session_id: 'sess-tools',
        goal_id: 'motivacoes-e-ocasioes',
        status: 'satisfied',
        evidence: 'Jantar de sexta com amigos para comemorar aniversário',
      },
    ]);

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

    const processor = (telemetry as unknown as { processor: { forceFlush: () => Promise<void> } }).processor;
    vi.spyOn(processor, 'forceFlush').mockResolvedValue(undefined);

    const goalCall = telemetry.recordToolCall({
      traceId,
      toolName: 'record_goal_progress',
      startedAt: '2026-10-18T02:00:00.000Z',
      endedAt: '2026-10-18T02:00:00.050Z',
      input: {
        goal_id: 'motivacoes-e-ocasioes',
        evidence_summary: 'Jantar de sexta com amigos para comemorar aniversário',
      },
      output: { status: 'recorded', goal_id: 'motivacoes-e-ocasioes' },
      goalProgressDetails: {
        target_goal_id: 'motivacoes-e-ocasioes',
        submitted_evidence: 'Jantar de sexta com amigos para comemorar aniversário',
        goal_criteria: {
          title: defs[0].title,
          priority: defs[0].priority,
          what_to_investigate: defs[0].what_to_investigate,
          completion_criteria: defs[0].completion_criteria,
          do_not_accept: defs[0].do_not_accept,
        },
        goal_state_before: getGoalStateFromSnapshot(beforeSnapshot, 'motivacoes-e-ocasioes'),
        goal_state_after: getGoalStateFromSnapshot(afterSnapshot, 'motivacoes-e-ocasioes'),
        all_goals_state_before: beforeSnapshot,
        all_goals_state_after: afterSnapshot,
      },
    });

    const concludeCall = telemetry.recordToolCall({
      traceId,
      toolName: 'conclude_interview',
      startedAt: '2026-10-18T02:00:00.060Z',
      endedAt: '2026-10-18T02:00:00.070Z',
      input: { status: 'completed', summary: 'Entrevista concluída com sucesso' },
      output: {
        status: 'interview_concluded',
        finishStatus: 'completed',
        summary: 'Entrevista concluída com sucesso',
      },
      conclusionDetails: {
        requested_status: 'completed',
        requested_reason: null,
        requested_reason_available: false,
        requested_reason_note:
          'O schema atual de conclude_interview não possui campo isolado para motivo além de status e summary.',
        summary: 'Entrevista concluída com sucesso',
        contact_prompt_shown: null,
        application_decision: 'accepted',
        decision_reason: 'Encerramento por cobertura de metas aceito pela aplicação.',
        goals_state_at_conclusion: afterSnapshot,
      },
    });

    expect(goalCall.sequence_order).toBe(1);
    expect(goalCall.observation_id).toBeDefined();
    expect(goalCall.goal_progress_details?.goal_state_before.status).toBe('pending');
    expect(goalCall.goal_progress_details?.goal_state_after.status).toBe('satisfied');

    expect(concludeCall.sequence_order).toBe(2);
    expect(concludeCall.conclusion_details?.application_decision).toBe('accepted');
    expect(concludeCall.conclusion_details?.requested_reason_available).toBe(false);

    expect(startChildSpy).toHaveBeenCalledTimes(2);

    await telemetry.endTurnTrace({
      traceId,
      model: 'gemini-3.1-flash-lite',
      systemPrompt: 'System prompt',
      agentResponse: 'Muito obrigado por compartilhar!',
      usage: { inputTokens: 100, outputTokens: 30, totalTokens: 130 },
      isCompleted: true,
      goalsStateInitial: beforeSnapshot,
      goalsStateFinal: afterSnapshot,
    });

    expect(updateSpanSpy).toHaveBeenCalledOnce();
    const updateArg = updateSpanSpy.mock.calls[0][0] as Record<string, any>;
    expect(updateArg.output.response).toBe('Muito obrigado por compartilhar!');
    expect(updateArg.output.is_completed).toBe(true);
    expect(updateArg.output.tool_executions).toHaveLength(2);
    expect(updateArg.metadata.tools_called).toEqual(['record_goal_progress', 'conclude_interview']);
    expect(updateArg.metadata.tool_calls_count).toBe(2);
    expect(updateArg.metadata.tool_schemas).toEqual(DISCOVERY_TOOL_SCHEMAS);
    expect(updateArg.metadata.goals_state_initial).toEqual(beforeSnapshot);
    expect(updateArg.metadata.goals_state_final).toEqual(afterSnapshot);
    expect(endSpanSpy).toHaveBeenCalledOnce();
  });

  it('deve reconstruir o registro do turno e observations filhas no buildExportTurnEntry', () => {
    const mockTrace = {
      id: 'trace-xyz',
      name: 'interview-turn',
      sessionId: 'sess-export-1',
      timestamp: '2026-10-18T02:00:00.000Z',
      input: { message: 'Fui jantar ontem' },
      output: { response: 'Que legal!' },
      metadata: {
        research_id: 'research-problem-validation-v1',
        turn_number: '2',
        model: 'gemini-3.1-flash-lite',
      },
    };

    const mockObservations = [
      {
        id: 'obs-tool-1',
        parentObservationId: 'obs-root',
        traceId: 'trace-xyz',
        type: 'TOOL',
        name: 'record_goal_progress',
        startTime: '2026-10-18T02:00:01.000Z',
        endTime: '2026-10-18T02:00:01.080Z',
        level: 'DEFAULT',
        input: { goal_id: 'motivacoes-e-ocasioes', evidence_summary: 'Jantar ontem' },
        output: { status: 'recorded', goal_id: 'motivacoes-e-ocasioes' },
        metadata: {
          call_id: 'trace-xyz:turn-2:tool-1',
          session_id: 'sess-export-1',
          turn_number: 2,
          sequence_order: 1,
          execution_status: 'success',
        },
      },
    ];

    const exportedTurn = buildExportTurnEntry(mockTrace, mockObservations);
    expect(exportedTurn.trace_id).toBe('trace-xyz');
    expect(exportedTurn.session_id).toBe('sess-export-1');
    expect(exportedTurn.turn_number).toBe(2);
    expect(exportedTurn.tool_calls_count).toBe(1);
    expect(exportedTurn.tool_executions[0].observation_id).toBe('obs-tool-1');
    expect(exportedTurn.tool_executions[0].tool_name).toBe('record_goal_progress');
    expect(exportedTurn.tool_executions[0].duration_ms).toBe(80);
    expect(exportedTurn.child_observations_raw).toHaveLength(1);
  });
});