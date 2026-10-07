import { LocalFileConfigRepository } from '../../../repositories/config-repository.js';
import { PromptCompiler } from '../../../services/prompt-compiler.js';
import { ChatPayloadSchema, ChatService } from '../../../services/chat-service.js';
import { InMemorySessionRepository } from '../../../repositories/in-memory-session-repository.js';
import { TelemetryService } from '../../../services/telemetry-service.js';

// Inicialização de dependências padrão do servidor
const configRepo = new LocalFileConfigRepository();
const promptCompiler = new PromptCompiler(configRepo);
const defaultSessionRepo = new InMemorySessionRepository();
const telemetryService = new TelemetryService();

export async function POST(request: Request): Promise<Response> {
  try {
    const body = await request.json();
    const payload = ChatPayloadSchema.parse(body);

    const chatService = new ChatService({
      configRepo,
      sessionRepo: defaultSessionRepo,
      promptCompiler,
    });

    // 1. Processa o turno, compila prompt e registra mensagem do usuário
    const turnResult = await chatService.processTurn(payload);

    // 2. Inicia trace no Langfuse vinculado ao session_id
    const { traceId } = telemetryService.startTurnTrace({
      sessionId: turnResult.session_id,
      turnNumber: turnResult.turn_number,
      researchId: payload.research_id || 'research-problem-validation-v1',
      userMessage: turnResult.user_message,
      metadata: payload.metadata,
    });

    // 3. Simula ou executa a geração da resposta do agente (Vercel AI SDK / Gemini)
    // Na Fase 2 de testes locais sem GEMINI_API_KEY obrigatória, retornamos uma resposta orientada
    const agentResponse =
      process.env.GEMINI_API_KEY
        ? 'Resposta conectada ao modelo Gemini'
        : 'Olá! Que bacana você compartilhar isso. E me conta, da última vez que você foi sair, como você escolheu o lugar?';

    // 4. Grava resposta do assistente no repositório vinculada ao trace_id
    await defaultSessionRepo.addMessage({
      session_id: turnResult.session_id,
      role: 'assistant',
      content: agentResponse,
      turn_number: turnResult.turn_number,
      trace_id: traceId,
    });

    // 5. Encerra geração no Langfuse registrando métricas
    await telemetryService.endTurnTrace({
      traceId,
      model: process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite',
      systemPrompt: turnResult.system_prompt,
      agentResponse,
    });

    return Response.json({
      success: true,
      data: {
        session_id: turnResult.session_id,
        turn_number: turnResult.turn_number,
        user_message: turnResult.user_message,
        agent_response: agentResponse,
        trace_id: traceId,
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