import { describe, expect, it } from 'vitest';
import { TelemetryService } from '../src/services/telemetry-service.js';

describe('TelemetryService (Langfuse Integration)', () => {
  it('deve gerar identificador sintético quando não configurado com chaves', () => {
    const telemetry = new TelemetryService({ enabled: false });
    expect(telemetry.isTelemetryEnabled()).toBe(false);

    const result = telemetry.startTurnTrace({
      sessionId: 'sess-123',
      turnNumber: 1,
      researchId: 'research-problem-validation-v1',
      userMessage: 'Oi, tudo bem?',
    });

    expect(result.traceId).toBe('mock-trace-sess-123-1');
  });

  it('deve inicializar cliente quando configurado explicitamente', () => {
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
  });
});