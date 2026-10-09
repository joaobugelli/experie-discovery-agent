import { ConfigRepository } from '../repositories/config-repository';
import { Campaign, Research } from '../types/schemas';

export interface ResearchSeedData {
  researches: Array<{
    id: string;
    title: string;
    hypothesis_ref: string;
    methodology_ref: string;
    persona_ref: string;
    context_ref: string;
    goals_ref: string;
    dynamics_ref: string;
    role_ref: string;
    max_turns: number;
    show_onboarding: boolean;
    onboarding_config: unknown;
    contact_capture: unknown;
    active: boolean;
  }>;
  campaigns: Array<{
    hash_code: string;
    campaign_name: string;
    target_audience_description: string;
    research_id: string;
    active: boolean;
  }>;
}

export class ConfigSeedGenerator {
  constructor(private configRepo: ConfigRepository) {}

  async generateSeed(researchId: string, campaignHashCode: string): Promise<ResearchSeedData> {
    const research: Research = await this.configRepo.getResearch(researchId);
    const campaign: Campaign = await this.configRepo.getCampaign(campaignHashCode);

    return {
      researches: [
        {
          id: research.id,
          title: research.title,
          hypothesis_ref: research.hypothesis,
          methodology_ref: research.methodology,
          persona_ref: research.persona,
          context_ref: research.context,
          goals_ref: research.goals,
          dynamics_ref: research.dynamics || 'conversation-dynamics-v1',
          role_ref: research.role || 'role-discovery-v1',
          max_turns: research.max_turns,
          show_onboarding: research.show_onboarding,
          onboarding_config: research.onboarding_config ?? null,
          contact_capture: research.contact_capture,
          active: true,
        },
      ],
      campaigns: [
        {
          hash_code: campaign.hash_code,
          campaign_name: campaign.campaign_name,
          target_audience_description: campaign.target_audience_description,
          research_id: campaign.research_id,
          active: campaign.active,
        },
      ],
    };
  }
}
