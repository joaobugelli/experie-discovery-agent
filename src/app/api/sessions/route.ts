import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { SupabaseConfigRepository } from '@/repositories/supabase-config-repository';
import { LocalFileConfigRepository } from '@/repositories/config-repository';
import { SupabaseSessionRepository } from '@/repositories/supabase-session-repository';

const CreateSessionPayloadSchema = z.object({
  hash_code: z.string().min(1, 'Código de campanha obrigatório.'),
  metadata: z.record(z.string(), z.unknown()).optional(),
});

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

    return Response.json({
      success: true,
      data: {
        session_id: session.session_id,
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
