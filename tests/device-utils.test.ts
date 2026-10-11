import { afterEach, beforeEach, describe, expect, it, vi } from 'vitest';
import { isTouchDevice } from '../src/utils/device-utils';

describe('device-utils - isTouchDevice', () => {
  it('deve retornar false no ambiente SSR / servidor (onde window é undefined)', () => {
    expect(typeof window).toBe('undefined');
    expect(isTouchDevice()).toBe(false);
  });

  describe('no ambiente do navegador (com window mockado)', () => {
    let mockWindow: any;
    const originalMaxTouchPoints = navigator.maxTouchPoints;

    beforeEach(() => {
      mockWindow = {
        matchMedia: vi.fn(),
      };
      vi.stubGlobal('window', mockWindow);
      Object.defineProperty(navigator, 'maxTouchPoints', {
        value: 0,
        configurable: true,
        writable: true,
      });
    });

    afterEach(() => {
      vi.unstubAllGlobals();
      Object.defineProperty(navigator, 'maxTouchPoints', {
        value: originalMaxTouchPoints,
        configurable: true,
      });
      vi.restoreAllMocks();
    });

    it('deve retornar true quando o apontador primário é coarse (smartphone / tablet)', () => {
      mockWindow.matchMedia.mockImplementation((query: string) => ({
        matches: query === '(pointer: coarse)',
        media: query,
      }));

      expect(isTouchDevice()).toBe(true);
    });

    it('deve retornar false quando o apontador primário é fine (desktop / notebook com mouse)', () => {
      mockWindow.matchMedia.mockImplementation((query: string) => ({
        matches: query === '(pointer: fine)',
        media: query,
      }));

      // Mesmo que o hardware reporte maxTouchPoints (ex: notebook com tela touch), se o primary pointer for fine, retorna false
      Object.defineProperty(navigator, 'maxTouchPoints', {
        value: 10,
        configurable: true,
      });

      expect(isTouchDevice()).toBe(false);
    });

    it('deve retornar true via fallback de ontouchstart se matchMedia não estiver disponível', () => {
      delete mockWindow.matchMedia;
      mockWindow.ontouchstart = null;

      expect(isTouchDevice()).toBe(true);
    });

    it('deve retornar true via fallback de maxTouchPoints se matchMedia não estiver disponível', () => {
      delete mockWindow.matchMedia;
      Object.defineProperty(navigator, 'maxTouchPoints', {
        value: 5,
        configurable: true,
      });

      expect(isTouchDevice()).toBe(true);
    });

    it('deve retornar false em desktop padrão sem matchMedia e sem touch points', () => {
      delete mockWindow.matchMedia;
      Object.defineProperty(navigator, 'maxTouchPoints', {
        value: 0,
        configurable: true,
      });

      expect(isTouchDevice()).toBe(false);
    });
  });
});
