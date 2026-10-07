import { createClient } from '@supabase/supabase-js';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { generateText, tool } from 'ai';
import { z } from 'zod';
import { SupabaseConfigRepository } from '@/repositories/supabase-config-repository';
import { LocalFileConfigRepository } from '@/repositories/config-repository';
import { SupabaseSessionRepository } from '@/repositories/supabase-session-repository';
import { PromptCompiler } from '@/services/prompt-compiler';
import { TelemetryService } from '@/services/telemetry-service';

const ChatRequestSchema = z.object({
  session_id: z.string().uuid('session_id deve ser um UUID válido.'),
  message: z.string().min(1, 'A mensagem não pode ser vazia.'),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export async function POST(request: Request): Promise<Response> {
  const telemetry = new TelemetryService();

  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
    const geminiApiKey = process.env.GEMINI_API_KEY;
    const geminiModelName = process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite';

    if (!supabaseUrl || !supabaseKey) {
      return Response.json(
        { success: false, error: 'Configuração do Supabase ausente no servidor.' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const payload = ChatRequestSchema.parse(body);

    const supabase = createClient(supabaseUrl, supabaseKey);
    const localRepo = new LocalFileConfigRepository();
    const configRepo = new SupabaseConfigRepository(supabase, localRepo);
    const sessionRepo = new SupabaseSessionRepository(supabase);
    const promptCompiler = new PromptCompiler(configRepo);

    // 1. Recupera e valida a sessão
    const session = await sessionRepo.getSession(payload.session_id);
    if (!session) {
      return Response.json(
        { success: false, error: `Sessão "${payload.session_id}" não encontrada.` },
        { status: 404 }
      );
    }

    if (session.status === 'completed') {
      return Response.json(
        {
          success: true,
          data: {
            session_id: session.session_id,
            turn_number: session.current_turn,
            agent_response: 'Esta conversa já foi concluída. Muito obrigado por compartilhar sua experiência!',
            status: 'completed',
            is_completed: true,
          },
        }
      );
    }

    // 2. Carrega a pesquisa vinculada e calcula turnos
    const research = await configRepo.getResearch(session.research_id);
    const currentTurn = session.current_turn;
    const sessionMetadata = (session.metadata as Record<string, unknown>) || {};
    const campaignHash = (sessionMetadata.campaign_hash as string) || undefined;

    // 3. Inicia o trace no Langfuse
    const { traceId } = telemetry.startTurnTrace({
      sessionId: session.session_id,
      turnNumber: currentTurn,
      researchId: research.id,
      campaignId: campaignHash,
      userMessage: payload.message,
      metadata: {
        current_turn: currentTurn,
        max_turns: research.max_turns,
        ...(payload.metadata ?? {}),
      },
    });

    // 4. Salva a mensagem do usuário no Supabase JÁ associada ao trace_id
    await sessionRepo.addMessage({
      session_id: session.session_id,
      role: 'user',
      content: payload.message,
      turn_number: currentTurn,
      trace_id: traceId,
    });

    // 5. Compila o system prompt com pacing
    const systemPrompt = await promptCompiler.compile(research, {
      currentTurn,
      maxTurns: research.max_turns,
    });

    // 6. Recupera histórico de mensagens para contextualizar a LLM
    const dbMessages = await sessionRepo.getMessages(session.session_id);
    const conversationHistory = dbMessages.map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }));

    let agentResponse = '';
    let interviewConcluded = currentTurn >= research.max_turns;
    let interviewSummary = '';
    let usageData: { promptTokens?: number; completionTokens?: number; totalTokens?: number } | undefined;

    if (geminiApiKey) {
      const google = createGoogleGenerativeAI({ apiKey: geminiApiKey });
      const model = google(geminiModelName);

      const aiResult = await generateText({
        model,
        system: systemPrompt,
        messages: conversationHistory,
        tools: {
          record_goal_progress: tool({
            description:
              'Registra evidências concretas de comportamentos passados obtidas para uma meta de discovery.',
            inputSchema: z.object({
              goal_id: z.string().describe('Identificador ou tópico da meta investigada.'),
              evidence_summary: z.string().describe('Resumo conciso do fato concreto relatado.'),
            }),
            execute: async ({ goal_id, evidence_summary }) => {
              try {
                await supabase.from('session_goals').insert({
                  session_id: session.session_id,
                  goal_id,
                  status: 'satisfied',
                  evidence: evidence_summary,
                });
              } catch (err) {
                console.error('[Discovery Tool] Erro ao gravar meta:', err);
              }
              return { status: 'recorded', goal_id };
            },
          }),
          conclude_interview: tool({
            description:
              'Conclui a entrevista de Customer Discovery quando as metas forem satisfeitas ou ao atingir o limite de turnos.',
            inputSchema: z.object({
              status: z.enum(['completed', 'timed_out']).describe('Status do encerramento.'),
              summary: z.string().describe('Síntese concisa das principais descobertas.'),
              contact_prompt_shown: z
                .boolean()
                .describe('Indica se o convite para captura opcional de contato foi apresentado.'),
            }),
            execute: async ({ status: finishStatus, summary }) => {
              interviewConcluded = true;
              interviewSummary = summary;
              return { status: 'interview_concluded', finishStatus, summary };
            },
          }),
        },
      });

      agentResponse = aiResult.text;
      usageData = {
        promptTokens: aiResult.usage?.inputTokens,
        completionTokens: aiResult.usage?.outputTokens,
        totalTokens: aiResult.usage?.totalTokens,
      };
    } else {
      agentResponse =
        'Que legal você compartilhar isso! E me conta: da última vez que você foi sair em SP, como foi a escolha do lugar?';
    }

    // 7. Se a entrevista foi concluída (pela tool ou por limite de turnos), atualiza a sessão no Supabase
    if (interviewConcluded) {
      await sessionRepo.updateSessionStatus(session.session_id, 'completed', {
        summary: interviewSummary || 'Entrevista concluída após atingir metas/limite de turnos.',
        ended_at_turn: currentTurn,
      });
    }

    // 8. Grava a resposta do assistente no Supabase vinculada ao mesmo trace_id
    await sessionRepo.addMessage({
      session_id: session.session_id,
      role: 'assistant',
      content: agentResponse,
      turn_number: currentTurn,
      trace_id: traceId,
    });

    // 9. Encerra o trace no Langfuse
    await telemetry.endTurnTrace({
      traceId,
      model: geminiModelName,
      systemPrompt,
      agentResponse,
      usage: {
        inputTokens: usageData?.promptTokens,
        outputTokens: usageData?.completionTokens,
        totalTokens: usageData?.totalTokens,
      },
    });

    // 10. Incrementa o turno na sessão
    await sessionRepo.incrementTurn(session.session_id);

    return Response.json({
      success: true,
      data: {
        session_id: session.session_id,
        turn_number: currentTurn,
        user_message: payload.message,
        agent_response: agentResponse,
        trace_id: traceId,
        status: interviewConcluded ? 'completed' : 'in_progress',
        is_completed: interviewConcluded,
      },
    });
  } catch (error) {
    const err = error as Error;
    console.error('Erro na rota /api/chat:', err);
    return Response.json(
      {
        success: false,
        error: err.message || 'Erro interno ao processar conversa.',
      },
      { status: 500 }
    );
  }
}