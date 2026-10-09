import { GoogleGenAI } from '@google/genai';
import { getGeminiApiKey } from '@/utils/gemini-keys';

export interface TranscribeAudioParams {
  audioBuffer: Buffer;
  mimeType: string;
  model?: string;
}

export class TranscriptionService {
  private ai: GoogleGenAI;
  private defaultModel: string;

  constructor(apiKey?: string, defaultModel?: string) {
    const key = apiKey || getGeminiApiKey();
    if (!key) {
      throw new Error('GEMINI_API_KEY não configurada no ambiente.');
    }

    this.ai = new GoogleGenAI({ apiKey: key });
    this.defaultModel =
      defaultModel ||
      process.env.TRANSCRIPTION_MODEL ||
      process.env.GEMINI_MODEL ||
      'gemini-3.1-flash-lite';
  }

  /**
   * Transcreve um buffer de áudio em português do Brasil utilizando o Gemini multimodal.
   */
  async transcribeAudio(params: TranscribeAudioParams): Promise<string> {
    const { audioBuffer, mimeType, model } = params;

    const base64Data = audioBuffer.toString('base64');
    const selectedModel = model || this.defaultModel;

    const prompt = `Transcreva o áudio a seguir exatamente como falado pelo usuário em português do Brasil.
Mantenha a pontuação e parágrafos naturais.
Preserve gírias, nomes de bairros, ruas e estabelecimentos de São Paulo com fidelidade.
Não adicione introduções, explicações, resumos ou notas. Retorne apenas o texto transcrito.`;

    const response = await this.ai.models.generateContent({
      model: selectedModel,
      contents: [
        {
          role: 'user',
          parts: [
            {
              inlineData: {
                data: base64Data,
                mimeType,
              },
            },
            {
              text: prompt,
            },
          ],
        },
      ],
    });

    const text = response.text?.trim() || '';
    return text;
  }
}
