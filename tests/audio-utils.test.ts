import { describe, expect, it } from 'vitest';
import {
  formatTimeSeconds,
  formatRecordingDisplay,
  validateAudioDuration,
  MAX_AUDIO_DURATION_SECONDS,
  MIN_AUDIO_DURATION_SECONDS,
} from '../src/utils/audio-utils';

describe('audio-utils', () => {
  describe('formatTimeSeconds', () => {
    it('deve formatar 0 segundos como 00:00', () => {
      expect(formatTimeSeconds(0)).toBe('00:00');
    });

    it('deve formatar 9 segundos como 00:09', () => {
      expect(formatTimeSeconds(9)).toBe('00:09');
    });

    it('deve formatar 65 segundos como 01:05', () => {
      expect(formatTimeSeconds(65)).toBe('01:05');
    });

    it('deve formatar 180 segundos como 03:00', () => {
      expect(formatTimeSeconds(180)).toBe('03:00');
    });

    it('deve tratar números negativos retornando 00:00', () => {
      expect(formatTimeSeconds(-5)).toBe('00:00');
    });
  });

  describe('formatRecordingDisplay', () => {
    it('deve exibir decorrido / limite padrão de 3 minutos', () => {
      expect(formatRecordingDisplay(15)).toBe('00:15 / 03:00');
      expect(formatRecordingDisplay(180)).toBe('03:00 / 03:00');
    });
  });

  describe('validateAudioDuration', () => {
    it('deve rejeitar gravações com menos de 1 segundo', () => {
      const result = validateAudioDuration(0);
      expect(result.valid).toBe(false);
      expect(result.reason).toContain('pelo menos 1 segundo');
    });

    it('deve aceitar gravações com 1 segundo ou mais', () => {
      const result = validateAudioDuration(1);
      expect(result.valid).toBe(true);
      expect(result.reason).toBeUndefined();
    });

    it('deve aceitar gravações de 120 segundos', () => {
      const result = validateAudioDuration(120);
      expect(result.valid).toBe(true);
    });
  });
});
