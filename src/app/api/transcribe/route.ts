import { TranscriptionService } from '@/services/transcription-service';

export const runtime = 'nodejs';

// Limite estrito de 4.5 MB (alinhado ao teto de payload da Vercel)
const MAX_AUDIO_SIZE_BYTES = 4.5 * 1024 * 1024;

export async function POST(request: Request): Promise<Response> {
  try {
    const contentType = request.headers.get('content-type') || '';
    if (!contentType.includes('multipart/form-data')) {
      return Response.json(
        { error: 'A requisição deve conter multipart/form-data com o arquivo de áudio.' },
        { status: 400 }
      );
    }

    const formData = await request.formData();
    const audioFile = (formData.get('audio') || formData.get('file')) as File | null;

    if (!audioFile || typeof audioFile === 'string') {
      return Response.json(
        { error: 'Nenhum arquivo de áudio foi enviado no formulário.' },
        { status: 400 }
      );
    }

    if (audioFile.size === 0) {
      return Response.json(
        { error: 'O arquivo de áudio está vazio.' },
        { status: 400 }
      );
    }

    if (audioFile.size > MAX_AUDIO_SIZE_BYTES) {
      return Response.json(
        { error: 'O áudio excede o limite máximo permitido de 4.5 MB.' },
        { status: 400 }
      );
    }

    // Normaliza mimetype caso venha vazio ou genérico
    let mimeType = audioFile.type || 'audio/webm';
    if (!mimeType.startsWith('audio/')) {
      // Fallback para extensões conhecidas caso o browser não passe o mime type
      const filename = audioFile.name.toLowerCase();
      if (filename.endsWith('.mp4') || filename.endsWith('.m4a')) {
        mimeType = 'audio/mp4';
      } else if (filename.endsWith('.webm')) {
        mimeType = 'audio/webm';
      } else if (filename.endsWith('.wav')) {
        mimeType = 'audio/wav';
      } else {
        return Response.json(
          { error: 'Formato de arquivo inválido. Envie um arquivo de áudio suportado.' },
          { status: 400 }
        );
      }
    }

    const arrayBuffer = await audioFile.arrayBuffer();
    const audioBuffer = Buffer.from(arrayBuffer);

    const transcriptionService = new TranscriptionService();
    const text = await transcriptionService.transcribeAudio({
      audioBuffer,
      mimeType,
    });

    return Response.json({ text }, { status: 200 });
  } catch (error: any) {
    console.error('[Transcription API] Erro ao transcrever áudio:', error);
    return Response.json(
      {
        error: error.message || 'Falha interna ao processar a transcrição do áudio.',
      },
      { status: 500 }
    );
  }
}
