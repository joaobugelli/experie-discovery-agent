export const MAX_AUDIO_DURATION_SECONDS = 180; // 3 minutos
export const MIN_AUDIO_DURATION_SECONDS = 1;

/**
 * Formata segundos no formato mm:ss (ex: 75 -> "01:15")
 */
export function formatTimeSeconds(seconds: number): string {
  const safeSeconds = Math.max(0, Math.floor(seconds));
  const mins = Math.floor(safeSeconds / 60);
  const secs = safeSeconds % 60;
  return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
}

/**
 * Formata o indicador de gravação com tempo decorrido e limite (ex: "00:15 / 03:00")
 */
export function formatRecordingDisplay(
  elapsedSeconds: number,
  maxSeconds = MAX_AUDIO_DURATION_SECONDS
): string {
  return `${formatTimeSeconds(elapsedSeconds)} / ${formatTimeSeconds(maxSeconds)}`;
}

/**
 * Valida se a duração gravada atende aos requisitos mínimos e máximos da entrevista
 */
export function validateAudioDuration(elapsedSeconds: number): {
  valid: boolean;
  reason?: string;
} {
  if (elapsedSeconds < MIN_AUDIO_DURATION_SECONDS) {
    return {
      valid: false,
      reason: 'Grave por pelo menos 1 segundo para transcrever.',
    };
  }

  return { valid: true };
}
