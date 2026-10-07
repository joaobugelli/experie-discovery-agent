import { z } from 'zod';
import { ConfigRepository } from '../repositories/config-repository.js';
import { SessionRepository } from '../repositories/session-repository.js';
import { PromptCompiler } from './prompt-compiler.js';

export const ChatPayloadSchema = z.object({
  session_id: z.string().optional(),
  hash_code: z.string().optional(),
  research_id: z.string().optional(),
  message: z.string().min(1, 'A mensagem não pode ser vazia.'),
  trace_id: z.string().optional(),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export type ChatPayload = z.infer<typeof ChatPayloadSchema>;

export interface ChatServiceDependencies {
  configRepo: ConfigRepository;
  sessionRepo: SessionRepository;
  promptCompiler: PromptCompiler;
}

export interface ChatServiceResponse {
  session_id: string;
  turn_number: number;
  user_message: string;
  agent_response: string;
  system_prompt: string;
  is_completed: boolean;
  interview_summary?: unknown;
}

export class ChatService {
  constructor(private deps: ChatServiceDependencies) {}

  async processTurn(payload: ChatPayload): Promise<ChatServiceResponse> {
    const validated = ChatPayloadSchema.parse(payload);
    let session = validated.session_id
      ? await this.deps.sessionRepo.getSession(validated.session_id)
      : null;

    let researchId = validated.research_id;

    // Se a sessão não existe ainda, inicializa a partir do hash_code ou research_id
    if (!session) {
      let campaignId: string | null = null;
      if (validated.hash_code) {
        const campaign = await this.deps.configRepo.getCampaign(validated.hash_code);
        if (!campaign.active) {
          throw new Error('A campanha informada está inativa.');
        }
        researchId = campaign.research_id;
      }

      if (!researchId) {
        throw new Error('É necessário informar um session_id, hash_code ou research_id válido.');
      }

      const research = await this.deps.configRepo.getResearch(researchId);

      session = await this.deps.sessionRepo.createSession({
        session_id: validated.session_id,
        campaign_id: campaignId,
        research_id: research.id,
        metadata: validated.metadata,
      });
    }

    if (session.status === 'completed') {
      throw new Error('Esta sessão de entrevista já foi concluída.');
    }

    const currentTurn = session.current_turn;

    // 1. Persiste a mensagem enviada pelo usuário
    await this.deps.sessionRepo.addMessage({
      session_id: session.session_id,
      role: 'user',
      content: validated.message,
      turn_number: currentTurn,
      trace_id: validated.trace_id ?? null,
    });

    // 2. Compila o System Prompt com o estado atual de turnos
    const research = await this.deps.configRepo.getResearch(session.research_id);
    const systemPrompt = await this.deps.promptCompiler.compile(research, {
      currentTurn,
      maxTurns: research.max_turns,
    });

    // 3. Recupera o histórico completo da sessão para contexto
    const messagesHistory = await this.deps.sessionRepo.getMessages(session.session_id);

    // 4. Incrementa o turno para o próximo ciclo
    await this.deps.sessionRepo.incrementTurn(session.session_id);

    return {
      session_id: session.session_id,
      turn_number: currentTurn,
      user_message: validated.message,
      agent_response: '', // Preenchido pela camada HTTP com Gemini / Langfuse
      system_prompt: systemPrompt,
      is_completed: false,
    };
  }
}