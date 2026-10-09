import { describe, expect, it } from 'vitest';
import { CampaignSchema, ResearchSchema } from '../src/types/schemas.js';

describe('Zod Schemas', () => {
  it('deve validar um manifesto de pesquisa válido', () => {
    const validResearch = {
      id: 'research-problem-validation-v1',
      title: 'Descoberta de Hábitos em SP',
      hypothesis: 'hypotheses-mvp-v1',
      methodology: 'metodologia-the-mom-test',
      persona: 'experie-brand-voice',
      context: 'context-mvp-v1',
      goals: 'goals-mvp-v1',
      max_turns: 8,
      contact_capture: {
        enabled: true,
        prompt: 'Gostaria de deixar seu contato?',
      },
    };

    const parsed = ResearchSchema.parse(validResearch);
    expect(parsed.id).toBe('research-problem-validation-v1');
    expect(parsed.max_turns).toBe(8);
    expect(parsed.show_onboarding).toBe(true);
    expect(parsed.dynamics).toBe('conversation-dynamics-v1');
    expect(parsed.role).toBe('role-discovery-v1');
  });

  it('deve validar pesquisa com configuração detalhada de onboarding', () => {
    const researchWithOnboarding = {
      id: 'research-with-onboarding',
      title: 'Com Onboarding Detalhado',
      hypothesis: 'hypotheses-mvp-v1',
      methodology: 'metodologia-the-mom-test',
      persona: 'experie-brand-voice',
      context: 'context-mvp-v1',
      goals: 'goals-mvp-v1',
      show_onboarding: true,
      onboarding_config: {
        title: 'Bem-vindo ao Experiê',
        description: 'Um bate-papo rápido.',
        estimated_time: '2 min',
      },
      contact_capture: {
        enabled: false,
        prompt: 'Deixe seu contato',
      },
    };

    const parsed = ResearchSchema.parse(researchWithOnboarding);
    expect(parsed.show_onboarding).toBe(true);
    expect(parsed.onboarding_config?.title).toBe('Bem-vindo ao Experiê');
    expect(parsed.onboarding_config?.estimated_time).toBe('2 min');
  });

  it('deve falhar se faltarem campos obrigatórios na pesquisa', () => {
    const invalidResearch = {
      id: 'invalido',
      title: 'Sem outros campos',
    };

    expect(() => ResearchSchema.parse(invalidResearch)).toThrow();
  });

  it('deve validar uma campanha válida', () => {
    const validCampaign = {
      hash_code: 'demo-test',
      campaign_name: 'Campanha Teste',
      target_audience_description: 'Moradores de SP',
      research_id: 'research-problem-validation-v1',
      active: true,
    };

    const parsed = CampaignSchema.parse(validCampaign);
    expect(parsed.hash_code).toBe('demo-test');
    expect(parsed.active).toBe(true);
  });

  it('deve falhar se faltar target_audience_description ou hash_code na campanha', () => {
    const invalidCampaign = {
      campaign_name: 'Campanha Incompleta',
      research_id: 'research-problem-validation-v1',
    };

    expect(() => CampaignSchema.parse(invalidCampaign)).toThrow();
  });
});
