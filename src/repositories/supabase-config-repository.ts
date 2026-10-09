import { SupabaseClient } from '@supabase/supabase-js';
import { Campaign, CampaignSchema, Research, ResearchSchema } from '../types/schemas';
import { ConfigRepository, MarkdownCategory } from './config-repository';

export class SupabaseConfigRepository implements ConfigRepository {
  constructor(
    private client: SupabaseClient,
    private fallbackRepo?: ConfigRepository
  ) {}

  async getResearch(id: string): Promise<Research> {
    const { data, error } = await this.client
      .from('researches')
      .select('*')
      .eq('id', id)
      .eq('active', true)
      .maybeSingle();

    if (error) {
      if (this.fallbackRepo) return this.fallbackRepo.getResearch(id);
      throw new Error(`Falha ao buscar pesquisa ${id} no Supabase: ${error.message}`);
    }

    if (!data) {
      if (this.fallbackRepo) return this.fallbackRepo.getResearch(id);
      throw new Error(`Pesquisa ativa com id "${id}" não encontrada no Supabase.`);
    }

    return ResearchSchema.parse({
      id: data.id,
      title: data.title,
      hypothesis: data.hypothesis_ref,
      methodology: data.methodology_ref,
      persona: data.persona_ref,
      context: data.context_ref,
      goals: data.goals_ref,
      dynamics: data.dynamics_ref || 'conversation-dynamics-v1',
      role: data.role_ref || 'role-discovery-v1',
      max_turns: data.max_turns,
      show_onboarding: data.show_onboarding,
      onboarding_config: data.onboarding_config ?? undefined,
      contact_capture: data.contact_capture,
      active: data.active,
    });
  }

  async getCampaign(hashCode: string): Promise<Campaign> {
    const { data, error } = await this.client
      .from('campaigns')
      .select('*')
      .eq('hash_code', hashCode)
      .eq('active', true)
      .maybeSingle();

    if (error) {
      if (this.fallbackRepo) return this.fallbackRepo.getCampaign(hashCode);
      throw new Error(`Falha ao buscar campanha ${hashCode} no Supabase: ${error.message}`);
    }

    if (!data) {
      if (this.fallbackRepo) return this.fallbackRepo.getCampaign(hashCode);
      throw new Error(`Campanha ativa com hash_code "${hashCode}" não encontrada no Supabase.`);
    }

    return CampaignSchema.parse({
      id: data.id,
      hash_code: data.hash_code,
      campaign_name: data.campaign_name,
      target_audience_description: data.target_audience_description,
      research_id: data.research_id,
      active: data.active,
    });
  }

  async getMarkdown(category: MarkdownCategory, name: string): Promise<string> {
    if (this.fallbackRepo) {
      return this.fallbackRepo.getMarkdown(category, name);
    }
    throw new Error('Carregamento de Markdown via Supabase requer fallback local ou tabela dedicada.');
  }
}