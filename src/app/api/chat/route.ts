import { LocalFileConfigRepository } from '../../../repositories/config-repository.js';
import { PromptCompiler } from '../../../services/prompt-compiler.js';
import { ChatPayloadSchema, ChatService } from '../../../services/chat-service.js';
import { InMemorySessionRepository } from '../../../repositories/in-memory-session-repository.js';

// Inicialização de dependências padrão do servidor
const configRepo = new LocalFileConfigRepository();
const promptCompiler = new PromptCompiler(configRepo);
const defaultSessionRepo = new InMemorySessionRepository();

export async function POST(request: Request): Promise<Response> {
  try {
    const body = await request.json();
    const payload = ChatPayloadSchema.parse(body);

    const chatService = new ChatService({
      configRepo,
      sessionRepo: defaultSessionRepo,
      promptCompiler,
    });

    const turnResult = await chatService.processTurn(payload);

    return Response.json({
      success: true,
      data: {
        session_id: turnResult.session_id,
        turn_number: turnResult.turn_number,
        user_message: turnResult.user_message,
        system_prompt_length: turnResult.system_prompt.length,
        status: 'in_progress',
      },
    });
  } catch (error) {
    const err = error as Error;
    return Response.json(
      {
        success: false,
        error: err.message || 'Erro interno ao processar conversa.',
      },
      { status: 400 }
    );
  }
}