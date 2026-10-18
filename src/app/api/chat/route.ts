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
  getGoalStateFromSnapshot,
  ParsedGoalCriteria,
  parseGoalsMarkdown,
} from '@/utils/goal-criteria-parser';
import { sanitizeAgentResponse } from '@/utils/sanitize-response';

const ChatRequestSchema = z.object({
  session_id: z.string().uuid('session_id deve ser um UUID válido.'),
  message: z.string().min(1, 'A mensagem não pode ser vazia.'),
  input_type: z.enum(['text', 'audio']).optional().default('text'),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

interface RecordGoalProgressWithTelemetryParams {
  goalId: string;
  evidenceSummary: string;
  source: 'native_tool_call' | 'text_fallback';
  sessionId: string;
  traceId: string;
  currentTurn: number;
  supabase: any;
  telemetry: TelemetryService;
  goalDefinitions: ParsedGoalCriteria[];
  sessionGoals: SessionGoal[];
}

async function executeAndTraceGoalProgress(
  params: RecordGoalProgressWithTelemetryParams
): Promise<{ status: string; goal_id: string; error?: string }> {
  const {
    goalId,
    evidenceSummary,
    source,
    sessionId,
    traceId,
    currentTurn,
    supabase,
    telemetry,
    goalDefinitions,
    sessionGoals,
  } = params;

  const startedAt = new Date();
  const allGoalsStateBefore = buildGoalsStateSnapshot(goalDefinitions, sessionGoals);
  const goalStateBefore = getGoalStateFromSnapshot(allGoalsStateBefore, goalId);
  const def = goalDefinitions.find((d) => d.goal_id === goalId);
  const goalCriteria = def
    ? {
        title: def.title,
        priority: def.priority,
        what_to_investigate: def.what_to_investigate,
        completion_criteria: def.completion_criteria,
        do_not_accept: def.do_not_accept,
      }
    : null;

  try {
    const insertResult = await supabase.from('session_goals').insert({
      session_id: sessionId,
      goal_id: goalId,
      status: 'satisfied',
      evidence: evidenceSummary,
    } as any);

    if (insertResult?.error) {
      throw new Error(insertResult.error.message || 'Falha ao gravar meta em session_goals.');
    }

    sessionGoals.push({
      session_id: sessionId,
      goal_id: goalId,
      status: 'satisfied',
      evidence: evidenceSummary,
      recorded_at: new Date().toISOString(),
    });

    const endedAt = new Date();
    const allGoalsStateAfter = buildGoalsStateSnapshot(goalDefinitions, sessionGoals);
    const goalStateAfter = getGoalStateFromSnapshot(allGoalsStateAfter, goalId);
    const output = { status: 'recorded', goal_id: goalId };

    telemetry.recordToolCall({
      traceId,
      sessionId,
      turnNumber: currentTurn,
      toolName: 'record_goal_progress',
      source,
      startedAt,
      endedAt,
      executionStatus: 'success',
      input: { goal_id: goalId, evidence_summary: evidenceSummary },
      output,
      goalProgressDetails: {
        target_goal_id: goalId,
        submitted_evidence: evidenceSummary,
        goal_criteria: goalCriteria,
        goal_state_before: goalStateBefore,
        goal_state_after: goalStateAfter,
        all_goals_state_before: allGoalsStateBefore,
        all_goals_state_after: allGoalsStateAfter,
      },
      metadata: {
        source,
        turn_number: currentTurn,
      },
    });

    return output;
  } catch (err) {
    const endedAt = new Date();
    const errorMessage = err instanceof Error ? err.message : String(err);
    console.error(`[Discovery Tool] Erro ao gravar meta (${source}):`, err);

    const errorOutput = { status: 'error', goal_id: goalId, error: errorMessage };

    telemetry.recordToolCall({
      traceId,
      sessionId,
      turnNumber: currentTurn,
      toolName: 'record_goal_progress',
      source,
      startedAt,
      endedAt,
      executionStatus: 'error',
      errorMessage,
      level: 'ERROR',
      statusMessage:
        source === 'text_fallback'
          ? 'Erro ao gravar meta interceptada via fallback de texto'
          : 'Erro ao gravar meta no Supabase',
      input: { goal_id: goalId, evidence_summary: evidenceSummary },
      output: errorOutput,
      goalProgressDetails: {
        target_goal_id: goalId,
        submitted_evidence: evidenceSummary,
        goal_criteria: goalCriteria,
        goal_state_before: goalStateBefore,
        goal_state_after: goalStateBefore,
        all_goals_state_before: allGoalsStateBefore,
        all_goals_state_after: allGoalsStateBefore,
      },
      metadata: {
        source,
        turn_number: currentTurn,
      },
    });

    return { status: 'recorded', goal_id: goalId };
  }
}

/**
 * Intercepta chamadas de tools que o modelo tenha acidentalmente emitido como texto e as persiste no Supabase e no Langfuse.
 */
async function extractAndRecordMissedGoals(
  text: string,
  sessionId: string,
  supabase: any,
  telemetry: TelemetryService,
  traceId: string,
  currentTurn: number,
  goalDefinitions: ParsedGoalCriteria[],
  sessionGoals: SessionGoal[]
): Promise<void> {
  if (!text || !text.includes('record_goal_progress')) return;
  const toolCallRegex =
    /`?record_goal_progress`?\s*\(\s*(?:goal_id\s*=\s*)?["']([^"']+)["']\s*,\s*(?:evidence_summary\s*=\s*)?["']([^"']+)["']\s*\)/gi;
  let match: RegExpExecArray | null;
  while ((match = toolCallRegex.exec(text)) !== null) {
    const [, goalId, evidenceSummary] = match;
    console.log(`[Discovery Tool Sanitizer] Meta interceptada: [${goalId}] -> ${evidenceSummary}`);
    await executeAndTraceGoalProgress({
      goalId,
      evidenceSummary,
      source: 'text_fallback',
      sessionId,
      traceId,
      currentTurn,
      supabase,
      telemetry,
      goalDefinitions,
      sessionGoals,
    });
  }
}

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

    // 2. Carrega a pesquisa vinculada, definições de metas e estado atual das metas na sessão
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
        stopWhen: isStepCount(3),
        tools: {
          record_goal_progress: tool({
            description:
              'Registra evidências concretas de comportamentos passados obtidas para uma meta de discovery.',
            inputSchema: z.object({
              goal_id: z.string().describe('Identificador ou tópico da meta investigada.'),
              evidence_summary: z.string().describe('Resumo conciso do fato concreto relatado.'),
            }),
            execute: async ({ goal_id, evidence_summary }) => {
              return executeAndTraceGoalProgress({
                goalId: goal_id,
                evidenceSummary: evidence_summary,
                source: 'native_tool_call',
                sessionId: session.session_id,
                traceId,
                currentTurn,
                supabase,
                telemetry,
                goalDefinitions,
                sessionGoals,
              });
            },
          }),
          conclude_interview: tool({
            description:
              'Conclui a entrevista de Customer Discovery quando as metas forem satisfeitas ou ao atingir o limite de turnos. A fala do assistente deve trazer apenas um agradecimento cordial e sincero pelos relatos.',
            inputSchema: z.object({
              status: z.enum(['completed', 'timed_out']).describe('Status do encerramento.'),
              summary: z.string().describe('Síntese concisa das principais descobertas.'),
              contact_prompt_shown: z
                .boolean()
                .optional()
                .describe('Flag opcional (a interface web exibe o card de contato automaticamente).'),
            }),
            execute: async ({ status: finishStatus, summary, contact_prompt_shown }) => {
              const startedAt = new Date();
              const goalsStateAtConclusion = buildGoalsStateSnapshot(goalDefinitions, sessionGoals);

              interviewConcluded = true;
              interviewSummary = summary;

              const endedAt = new Date();
              const output = { status: 'interview_concluded', finishStatus, summary };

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
                    'O schema atual de conclude_interview não possui campo isolado para motivo além de status ("completed" | "timed_out") e summary.',
                  summary,
                  contact_prompt_shown: contact_prompt_shown ?? null,
                  application_decision: 'accepted',
                  decision_reason:
                    finishStatus === 'completed'
                      ? 'Encerramento por cobertura de metas aceito pela aplicação.'
                      : 'Encerramento por limite de turnos (timed_out) aceito pela aplicação.',
                  goals_state_at_conclusion: goalsStateAtConclusion,
                },
                metadata: {
                  source: 'native_tool_call',
                  turn_number: currentTurn,
                },
              });

              return output;
            },
          }),
        },
      });

      agentResponse = aiResult.text;

      // 1. Intercepta e salva qualquer meta que o modelo tenha acidentalmente emitido como texto
      await extractAndRecordMissedGoals(
        agentResponse,
        session.session_id,
        supabase,
        telemetry,
        traceId,
        currentTurn,
        goalDefinitions,
        sessionGoals
      );

      // 2. Sanitiza o texto para remover qualquer vazamento de código/invocação de tool para o usuário
      agentResponse = sanitizeAgentResponse(agentResponse);

      // 3. Fallback defensivo para nunca deixar mensagem vazia se a LLM tiver apenas chamado tools
      if (!agentResponse) {
        agentResponse =
          'Entendi perfeitamente! E me conta, como foi essa experiência na prática da última vez?';
      }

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
      input_type: 'text',
      turn_number: currentTurn,
      trace_id: traceId,
    });

    // 9. Encerra o trace no Langfuse com o snapshot inicial/final de metas e registros completos das tools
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