import { createClient } from '@supabase/supabase-js';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { generateText } from 'ai';
import { z } from 'zod';
import { SupabaseConfigRepository } from '@/repositories/supabase-config-repository';
import { LocalFileConfigRepository } from '@/repositories/config-repository';
import { SupabaseSessionRepository } from '@/repositories/supabase-session-repository';
import { PromptCompiler } from '@/services/prompt-compiler';
import { TelemetryService } from '@/services/telemetry-service';
import { sanitizeAgentResponse } from '@/utils/sanitize-response';

const CreateSessionPayloadSchema = z.object({
  hash_code: z.string().min(1, 'Código de campanha obrigatório.'),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

export async function GET(request: Request): Promise<Response> {
  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return Response.json(
        { success: false, error: 'Configuração do Supabase ausente.' },
        { status: 500 }
      );
    }

    const url = new URL(request.url);
    const sessionId = url.searchParams.get('session_id');

    if (!sessionId) {
      return Response.json(
        { success: false, error: 'Parâmetro session_id é obrigatório.' },
        { status: 400 }
      );
    }

    const supabase = createClient(supabaseUrl, supabaseKey);
    const sessionRepo = new SupabaseSessionRepository(supabase);
    const session = await sessionRepo.getSession(sessionId);

    if (!session) {
      return Response.json(
        { success: false, error: 'Sessão não encontrada.' },
        { status: 404 }
      );
    }

    const messages = await sessionRepo.getMessages(sessionId);

    return Response.json({
      success: true,
      data: {
        session,
        messages: messages.map((m) => ({
          id: m.id,
          role: m.role,
          content: m.content,
          turn_number: m.turn_number,
        })),
      },
    });
  } catch (error) {
    const err = error as Error;
    return Response.json(
      { success: false, error: err.message || 'Erro ao carregar sessão.' },
      { status: 500 }
    );
  }
}

export async function POST(request: Request): Promise<Response> {
  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return Response.json(
        { success: false, error: 'Configuração do Supabase ausente no servidor.' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const payload = CreateSessionPayloadSchema.parse(body);

    const supabase = createClient(supabaseUrl, supabaseKey);
    const localRepo = new LocalFileConfigRepository();
    const configRepo = new SupabaseConfigRepository(supabase, localRepo);
    const sessionRepo = new SupabaseSessionRepository(supabase);

    // 1. Resolve a campanha ativa
    const campaign = await configRepo.getCampaign(payload.hash_code);
    if (!campaign.active) {
      return Response.json(
        { success: false, error: 'Esta campanha não está mais ativa.' },
        { status: 404 }
      );
    }

    // 2. Obtém a pesquisa vinculada
    const research = await configRepo.getResearch(campaign.research_id);
    if (!research.active) {
      return Response.json(
        { success: false, error: 'A pesquisa associada a esta campanha está inativa.' },
        { status: 404 }
      );
    }

    // 3. Cria uma nova sessão no Supabase
    const session = await sessionRepo.createSession({
      campaign_id: campaign.id ?? null,
      research_id: research.id,
      metadata: {
        campaign_hash: campaign.hash_code,
        campaign_name: campaign.campaign_name,
        target_audience: campaign.target_audience_description,
        ...(payload.metadata ?? {}),
      },
    });

    // 4. Gera a saudação inicial de abertura (Turno 1) pelo modelo Gemini
    const promptCompiler = new PromptCompiler(configRepo);
    const telemetry = new TelemetryService();
    const geminiApiKey = process.env.GEMINI_API_KEY;
    const geminiModelName = process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite';

    let initialGreeting =
      'Eai, tudo bem?\n\nObrigado por dedicar um tempinho pra gente bater esse papo!\n\nPra eu te conhecer um pouco melhor, me conta: o que você mais curte fazer por São Paulo no seu tempo livre? Você é mais do time dos parques, rolê cultural, ou prefere curtir um barzinho ou restaurante novo?';

    const systemPrompt = await promptCompiler.compile(research, {
      currentTurn: 1,
      maxTurns: research.max_turns,
    });

    const { traceId } = telemetry.startTurnTrace({
      sessionId: session.session_id,
      turnNumber: 1,
      researchId: research.id,
      campaignId: campaign.hash_code,
      userMessage: '[INÍCIO_DA_CONVERSA]',
      metadata: {
        current_turn: 1,
        max_turns: research.max_turns,
      },
    });

    if (geminiApiKey) {
      try {
        const google = createGoogleGenerativeAI({ apiKey: geminiApiKey });
        const aiResult = await generateText({
          model: google(geminiModelName),
          system: systemPrompt,
          prompt:
            'Inicie a conversa conforme as instruções de abertura do Turno 1. IMPORTANTE: Separe a sua fala em 2 ou 3 parágrafos curtos, inserindo uma linha em branco (\\n\\n) entre eles para facilitar a leitura no celular.',
        });
        initialGreeting = sanitizeAgentResponse(aiResult.text.trim());

        await telemetry.endTurnTrace({
          traceId,
          model: geminiModelName,
          systemPrompt,
          agentResponse: initialGreeting,
          usage: {
            inputTokens: aiResult.usage?.inputTokens,
            outputTokens: aiResult.usage?.outputTokens,
            totalTokens: aiResult.usage?.totalTokens,
          },
        });
      } catch (err) {
        console.error('Falha ao gerar saudação inicial via Gemini, usando fallback:', err);
      }
    }

    // Grava a mensagem inicial do assistente no banco
    await sessionRepo.addMessage({
      session_id: session.session_id,
      role: 'assistant',
      content: initialGreeting,
      turn_number: 1,
      trace_id: traceId,
    });

    // Avança o turno da sessão para 2 (pronto para a primeira resposta do usuário)
    await sessionRepo.incrementTurn(session.session_id);

    return Response.json({
      success: true,
      data: {
        session_id: session.session_id,
        initial_message: initialGreeting,
        research: {
          id: research.id,
          title: research.title,
          show_onboarding: research.show_onboarding,
          onboarding_config: research.onboarding_config,
          max_turns: research.max_turns,
        },
        campaign: {
          hash_code: campaign.hash_code,
          campaign_name: campaign.campaign_name,
        },
      },
    });
  } catch (error) {
    const err = error as Error;
    return Response.json(
      { success: false, error: err.message || 'Erro ao inicializar sessão.' },
      { status: 400 }
    );
  }
}
