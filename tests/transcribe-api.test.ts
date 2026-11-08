import 'dotenv/config';
import { describe, expect, it, vi, beforeEach } from 'vitest';

// Mock do @google/genai
const mockGenerateContent = vi.fn();
vi.mock('@google/genai', () => {
  class MockGoogleGenAI {
    models = {
      generateContent: mockGenerateContent,
    };
  }
  return {
    GoogleGenAI: MockGoogleGenAI,
  };
});

// Import após vi.mock
import { POST } from '../src/app/api/transcribe/route.js';
import { TranscriptionService } from '../src/services/transcription-service.js';

describe('TranscriptionService', () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it('deve chamar o modelo Gemini multimodal e retornar o texto transcrito', async () => {
    mockGenerateContent.mockResolvedValueOnce({
      text: 'Adoro sair para jantar em Pinheiros nos fins de semana.',
    });

    const service = new TranscriptionService('mock-api-key', 'gemini-3.1-flash-lite');
    const result = await service.transcribeAudio({
      audioBuffer: Buffer.from('fake-audio-bytes'),
      mimeType: 'audio/webm',
    });

    expect(result).toBe('Adoro sair para jantar em Pinheiros nos fins de semana.');
    expect(mockGenerateContent).toHaveBeenCalledTimes(1);
    const callArgs = mockGenerateContent.mock.calls[0][0];
    expect(callArgs.model).toBe('gemini-3.1-flash-lite');
    expect(callArgs.contents[0].parts[0].inlineData.mimeType).toBe('audio/webm');
    expect(callArgs.contents[0].parts[0].inlineData.data).toBe(
      Buffer.from('fake-audio-bytes').toString('base64')
    );
  });

  it('deve usar gemini-3.1-flash-lite por padrão mesmo quando GEMINI_MODEL for outro modelo', async () => {
    const previousTranscriptionModel = process.env.TRANSCRIPTION_MODEL;
    const previousGeminiModel = process.env.GEMINI_MODEL;
    delete process.env.TRANSCRIPTION_MODEL;
    process.env.GEMINI_MODEL = 'gemini-3.8-flash';

    try {
      mockGenerateContent.mockResolvedValueOnce({
        text: 'Texto transcrito com modelo lite.',
      });

      const service = new TranscriptionService('mock-api-key');
      await service.transcribeAudio({
        audioBuffer: Buffer.from('fake-audio-bytes'),
        mimeType: 'audio/webm',
      });

      const callArgs = mockGenerateContent.mock.calls[0][0];
      expect(callArgs.model).toBe('gemini-3.1-flash-lite');
    } finally {
      if (previousTranscriptionModel !== undefined) {
        process.env.TRANSCRIPTION_MODEL = previousTranscriptionModel;
      }
      if (previousGeminiModel !== undefined) {
        process.env.GEMINI_MODEL = previousGeminiModel;
      }
    }
  });
});

describe('POST /api/transcribe HTTP handler', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    process.env.GEMINI_API_KEY = 'mock-api-key';
  });

  it('deve rejeitar com 400 se não for multipart/form-data', async () => {
    const req = new Request('http://localhost:3000/api/transcribe', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({}),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toContain('multipart/form-data');
  });

  it('deve rejeitar com 400 se nenhum arquivo for anexado', async () => {
    const formData = new FormData();
    const req = new Request('http://localhost:3000/api/transcribe', {
      method: 'POST',
      body: formData,
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toContain('Nenhum arquivo de áudio foi enviado');
  });

  it('deve rejeitar com 400 se o arquivo estiver vazio (0 bytes)', async () => {
    const emptyFile = new File([], 'empty.webm', { type: 'audio/webm' });
    const formData = new FormData();
    formData.append('audio', emptyFile);

    const req = new Request('http://localhost:3000/api/transcribe', {
      method: 'POST',
      body: formData,
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.error).toContain('vazio');
  });

  it('deve processar com sucesso áudio válido e retornar 200 com texto', async () => {
    mockGenerateContent.mockResolvedValueOnce({
      text: 'Gosto muito de ir a feiras gastronômicas.',
    });

    const audioFile = new File(['fake-audio-content'], 'gravacao.webm', { type: 'audio/webm' });
    const formData = new FormData();
    formData.append('audio', audioFile);

    const req = new Request('http://localhost:3000/api/transcribe', {
      method: 'POST',
      body: formData,
    });

    const res = await POST(req);
    expect(res.status).toBe(200);
    const data = await res.json();
    expect(data.text).toBe('Gosto muito de ir a feiras gastronômicas.');
  });
});
