/**
 * Utilitários de detecção de dispositivo e recursos de entrada.
 */

/**
 * Detecta se o dispositivo do usuário utiliza entrada primária por toque (ex: smartphones, tablets).
 * Em dispositivos desktop com mouse/trackpad, mesmo que possuam tela touch secundária,
 * retorna false para preservar a ergonomia de atalhos e auto-foco de teclado físico.
 * Seguro para SSR (retorna false no servidor).
 */
export function isTouchDevice(): boolean {
  if (typeof window === 'undefined') return false;

  if (typeof window.matchMedia === 'function') {
    // Dispositivo com apontador primário impreciso (dedo/toque)
    const coarsePointer = window.matchMedia('(pointer: coarse)');
    if (coarsePointer.matches) {
      return true;
    }

    // Dispositivo com apontador primário de precisão (mouse/trackpad de notebook ou desktop)
    const finePointer = window.matchMedia('(pointer: fine)');
    if (finePointer.matches) {
      return false;
    }
  }

  // Fallback caso CSS pointer queries não estejam disponíveis
  return (
    'ontouchstart' in window ||
    (typeof navigator !== 'undefined' &&
      (navigator.maxTouchPoints > 0 || ((navigator as unknown as { msMaxTouchPoints?: number }).msMaxTouchPoints ?? 0) > 0))
  );
}
