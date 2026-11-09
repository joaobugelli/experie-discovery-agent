import { createClient } from '@supabase/supabase-js';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { generateText, tool, isStepCount } from 'ai';
import { z } from 'zod';
import { SupabaseConfigRepository } from '@/repositories/supabase-config-repository';
import { LocalFileConfigRepository } from '@/repositories/config-repository';
import { SessionGoal } from '@/repositories/session-repository';
import { SupabaseSessionRepository } from '@/repositories/supabase-session-repository';
import { PromptCompiler } from '@/services/prompt-compiler';
import { TelemetryService } from '@/services/telemetry-service';
import {
  buildGoalsStateSnapshot,
  parseGoalsMarkdown,
} from '@/utils/goal-criteria-parser';
import {
  hasAskedFinalQuestion,
  isExplicitStopOrNoEpisode,
  resolveInterviewClosingState,
} from '@/utils/interview-closing-guard';
import { sanitizeAgentResponse } from '@/utils/sanitize-response';

const ChatRequestSchema = z.object({
  session_id: z.string().uuid('session_id deve ser um UUID válido.'),
  message: z.string().min(1, 'A mensagem não pode ser vazia.'),
  input_type: z.enum(['text', 'audio']).optional().default('text'),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export async function POST(request: Request): Promise<Response> {
  const telemetry = new TelemetryService();

  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;
    const geminiApiKey = process.env.GEMINI_API_KEY;
    const geminiModelName = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
    const parsedThinkingBudget = Number.parseInt(
      process.env.GEMINI_THINKING_BUDGET ?? '512',
      10
    );
    const thinkingBudget = Number.isFinite(parsedThinkingBudget)
      ? parsedThinkingBudget
      : 512;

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
      return Response.json({
        success: true,
        data: {
          session_id: session.session_id,
          turn_number: session.current_turn,
          agent_response:
            'Esta conversa já foi concluída. Muito obrigado por compartilhar sua experiência!',
          status: 'completed',
          is_completed: true,
        },
      });
    }

    // 2. Carrega a pesquisa vinculada e preserva consulta de registros históricos de metas
    const research = await configRepo.getResearch(session.research_id);
    const currentTurn = session.current_turn;
    const sessionMetadata = (session.metadata as Record<string, unknown>) || {};
    const campaignHash = (sessionMetadata.campaign_hash as string) || undefined;

    const [goalsMarkdown, existingSessionGoals] = await Promise.all([
      configRepo.getMarkdown('goals', research.goals).catch(() => ''),
      sessionRepo.getGoals(session.session_id).catch(() => [] as SessionGoal[]),
    ]);
    const goalDefinitions = parseGoalsMarkdown(goalsMarkdown);
    const sessionGoals: SessionGoal[] = [...existingSessionGoals];
    const goalsStateInitial = buildGoalsStateSnapshot(goalDefinitions, sessionGoals);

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
        input_type: payload.input_type,
        ...(payload.metadata ?? {}),
      },
    });

    // 4. Salva a mensagem do usuário no Supabase JÁ associada ao trace_id e input_type
    await sessionRepo.addMessage({
      session_id: session.session_id,
      role: 'user',
      content: payload.message,
      input_type: payload.input_type,
      turn_number: currentTurn,
      trace_id: traceId,
    });

    // 5. Compila o system prompt com pacing (current_turn e max_turns)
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

    const isTurnLimitReached = currentTurn >= research.max_turns;
    let rawAgentResponse = '';
    let toolCalledConclude = false;
    let requestedFinishStatus: 'completed' | 'timed_out' | undefined;
    let requestedSummary: string | undefined;
    let usageData:
      | { promptTokens?: number; completionTokens?: number; totalTokens?: number }
      | undefined;

    if (geminiApiKey) {
      const google = createGoogleGenerativeAI({ apiKey: geminiApiKey });
      const model = google(geminiModelName);

      const concludeInterviewToolDef = tool({
        description:
          'Conclui a entrevista de Customer Discovery no mesmo turno em que enviar o agradecimento final, exclusivamente em um destes casos: (1) encerramento normal DEPOIS que a pergunta final ("Pra fechar nosso papo: pensando no seu jeito de aproveitar a cidade e escolher onde ir, tem mais algum detalhe ou dificuldade que a gente não chegou a falar?") já foi feita em turno anterior e qualquer detalhe ou dificuldade nova trazida pela pessoa já foi integralmente explorada (com exemplo concreto, como lidou e desfecho); (2) pedido explícito da pessoa para parar; ou (3) limite de turnos atingido.',
        inputSchema: z.object({
          status: z
            .enum(['completed', 'timed_out'])
            .describe(
              'Use "timed_out" quando o limite de turnos determinar o encerramento e "completed" nos demais casos. "completed" representa o fim da sessão, sem afirmar que todas as hipóteses foram validadas ou todos os objetivos foram cobertos.'
            ),
          summary: z
            .string()
            .describe(
              'Síntese fiel e concisa contendo: (1) motivo do encerramento; (2) evidências concretas por episódio; (3) incertezas preservadas como incertezas (nunca transforme "acho que..." em certeza); e (4) pontos pouco explorados e lacunas explícitas (ex.: se a busca no Instagram, a checagem de acessibilidade, os critérios de escolha ou o resultado ficaram pouco explorados). Evite conclusões gerais excessivas como "ausência de dificuldades gerais relatada".'
            ),
          contact_prompt_shown: z
            .boolean()
            .optional()
            .describe('Flag opcional (a interface web exibe o card de contato automaticamente após a conclusão).'),
        }),
        execute: async ({ status: finishStatus, summary, contact_prompt_shown }) => {
          const startedAt = new Date();
          const goalsStateAtConclusion = buildGoalsStateSnapshot(goalDefinitions, sessionGoals);
          const finalQuestionAlreadyAsked = hasAskedFinalQuestion(conversationHistory);
          const explicitStop = isExplicitStopOrNoEpisode(payload.message, conversationHistory);
          const canConcludeNow =
            isTurnLimitReached || finalQuestionAlreadyAsked || explicitStop;

          toolCalledConclude = true;
          requestedFinishStatus = finishStatus;
          requestedSummary = summary;

          const endedAt = new Date();

          if (!canConcludeNow) {
            const rejectedOutput = {
              status: 'final_question_required_first',
              finishStatus,
              summary,
            };

            telemetry.recordToolCall({
              traceId,
              sessionId: session.session_id,
              turnNumber: currentTurn,
              toolName: 'conclude_interview',
              source: 'native_tool_call',
              startedAt,
              endedAt,
              executionStatus: 'rejected',
              rejectionReason:
                'Tentativa de encerrar sem ter feito a pergunta final prevista na dinâmica; convertida na pergunta final.',
              input: { status: finishStatus, summary, contact_prompt_shown },
              output: rejectedOutput,
              conclusionDetails: {
                requested_status: finishStatus,
                requested_reason: null,
                requested_reason_available: false,
                requested_reason_note:
                  'O motivo do encerramento, evidências, incertezas e lacunas são registrados no campo summary.',
                summary,
                contact_prompt_shown: contact_prompt_shown ?? null,
                application_decision: 'rejected',
                decision_reason:
                  'A pergunta final obrigatória ainda não havia sido enviada; o turno foi convertido na pergunta final antes de concluir.',
                goals_state_at_conclusion: goalsStateAtConclusion,
              },
              metadata: {
                source: 'native_tool_call',
                turn_number: currentTurn,
              },
            });

            return rejectedOutput;
          }

          const resolvedStatus: 'completed' | 'timed_out' = isTurnLimitReached
            ? 'timed_out'
            : finishStatus;
          const output = {
            status: 'interview_concluded',
            finishStatus: resolvedStatus,
            summary,
          };

          telemetry.recordToolCall({
            traceId,
            sessionId: session.session_id,
            turnNumber: currentTurn,
            toolName: 'conclude_interview',
            source: 'native_tool_call',
            startedAt,
            endedAt,
            executionStatus: 'success',
            input: { status: finishStatus, summary, contact_prompt_shown },
            output,
            conclusionDetails: {
              requested_status: finishStatus,
              requested_reason: null,
              requested_reason_available: false,
              requested_reason_note:
                'O motivo do encerramento, as evidências relevantes, as incertezas e as lacunas são registrados e preservados no campo summary.',
              summary,
              contact_prompt_shown: contact_prompt_shown ?? null,
              application_decision: 'accepted',
              decision_reason:
                resolvedStatus === 'timed_out'
                  ? 'Encerramento por limite de turnos (timed_out) aceito pela aplicação.'
                  : 'Encerramento da sessão (completed) aceito pela aplicação.',
              goals_state_at_conclusion: goalsStateAtConclusion,
            },
            metadata: {
              source: 'native_tool_call',
              turn_number: currentTurn,
            },
          });

          return output;
        },
      });

      const aiResult = await generateText({
        model,
        system: systemPrompt,
        messages: conversationHistory,
        stopWhen: isStepCount(3),
        providerOptions: {
          google: {
            thinkingConfig: {
              thinkingBudget,
            },
          },
        },
        tools: {
          conclude_interview: concludeInterviewToolDef,
        },
      });

      rawAgentResponse = sanitizeAgentResponse(aiResult.text);

      usageData = {
        promptTokens: aiResult.usage?.inputTokens,
        completionTokens: aiResult.usage?.outputTokens,
        totalTokens: aiResult.usage?.totalTokens,
      };
    } else {
      rawAgentResponse = 'Me conta da última vez que você saiu pra comer.';
    }

    // Resolve o estado de fechamento garantindo:
    // (a) Nunca pular a pergunta final em encerramentos normais;
    // (b) Nunca enviar agradecimento final com is_completed: false caso o modelo esqueça de chamar conclude_interview;
    // (c) Encerrar com timed_out ao atingir max_turns.
    const closingState = resolveInterviewClosingState({
      conversationHistory,
      userMessage: payload.message,
      agentResponse: rawAgentResponse,
      toolCalledConclude,
      requestedFinishStatus,
      requestedSummary,
      currentTurn,
      maxTurns: research.max_turns,
    });

    const interviewConcluded = closingState.interviewConcluded;
    const interviewFinishStatus = closingState.finishStatus;
    const agentResponse = closingState.agentResponse;
    const preservedSummary = closingState.summary;

    if (closingState.closureSource === 'farewell_text_fallback') {
      const now = new Date();
      const goalsStateAtConclusion = buildGoalsStateSnapshot(goalDefinitions, sessionGoals);
      telemetry.recordToolCall({
        traceId,
        sessionId: session.session_id,
        turnNumber: currentTurn,
        toolName: 'conclude_interview',
        source: 'text_fallback',
        startedAt: now,
        endedAt: now,
        executionStatus: 'success',
        input: { status: interviewFinishStatus, summary: preservedSummary },
        output: {
          status: 'interview_concluded',
          finishStatus: interviewFinishStatus,
          summary: preservedSummary,
        },
        conclusionDetails: {
          requested_status: interviewFinishStatus,
          requested_reason: null,
          requested_reason_available: false,
          requested_reason_note:
            'Fechamento sincronizado automaticamente pois o assistente enviou a despedida final após a pergunta final sem emitir chamada nativa de conclude_interview.',
          summary: preservedSummary,
          contact_prompt_shown: null,
          application_decision: 'accepted',
          decision_reason:
            'Sincronização de encerramento a partir da mensagem final de agradecimento após a pergunta final.',
          goals_state_at_conclusion: goalsStateAtConclusion,
        },
        metadata: {
          source: 'text_fallback',
          turn_number: currentTurn,
        },
      });
    }

    // 7. Se a entrevista foi concluída, atualiza a sessão no Supabase
    if (interviewConcluded) {
      await sessionRepo.updateSessionStatus(session.session_id, 'completed', {
        summary: preservedSummary,
        finish_status: interviewFinishStatus,
        ended_at_turn: currentTurn,
      });
    }

    // 8. Grava a resposta do assistente no Supabase vinculada ao mesmo trace_id
    await sessionRepo.addMessage({
      session_id: session.session_id,
      role: 'assistant',
      content: agentResponse,
      input_type: 'text',
      turn_number: currentTurn,
      trace_id: traceId,
    });

    // 9. Encerra o trace no Langfuse
    const goalsStateFinal = buildGoalsStateSnapshot(goalDefinitions, sessionGoals);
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
      toolsCalled: telemetry.getRecordedTools(traceId),
      isCompleted: interviewConcluded,
      goalsStateInitial,
      goalsStateFinal,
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
        finish_status: interviewConcluded ? interviewFinishStatus : undefined,
        summary: interviewConcluded ? preservedSummary : undefined,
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
