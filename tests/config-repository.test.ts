import { describe, expect, it } from 'vitest';
import { LocalFileConfigRepository } from '../src/repositories/config-repository.js';

describe('LocalFileConfigRepository', () => {
  const repo = new LocalFileConfigRepository();

  it('deve carregar a pesquisa research-problem-validation-v1.json com sucesso', async () => {
    const research = await repo.getResearch('research-problem-validation-v1');
    expect(research.id).toBe('research-problem-validation-v1');
    expect(research.hypothesis).toBe('hypotheses-mvp-v1');
    expect(research.methodology).toBe('metodologia-the-mom-test');
    expect(research.persona).toBe('experie-brand-voice');
    expect(research.context).toBe('context-mvp-v1');
    expect(research.goals).toBe('goals-mvp-v1');
    expect(research.max_turns).toBe(20);
  });

  it('deve carregar a campanha demo-test.json com sucesso', async () => {
    const campaign = await repo.getCampaign('demo-test');
    expect(campaign.hash_code).toBe('demo-test');
    expect(campaign.research_id).toBe('research-problem-validation-v1');
  });

  it('deve carregar os 5 arquivos Markdown modulares', async () => {
    const goals = await repo.getMarkdown('goals', 'goals-mvp-v1');
    const hypothesis = await repo.getMarkdown('hypotheses', 'hypotheses-mvp-v1');
    const context = await repo.getMarkdown('contexts', 'context-mvp-v1');
    const methodology = await repo.getMarkdown('methodologies', 'metodologia-the-mom-test');
    const persona = await repo.getMarkdown('personas', 'experie-brand-voice');
    const dynamics = await repo.getMarkdown('dynamics', 'conversation-dynamics-v1');
    const role = await repo.getMarkdown('roles', 'role-discovery-v1');

    expect(goals).toContain('1. Entender motivações e ocasiões');
    expect(hypothesis).toContain('1. Insegurança favorece escolhas conhecidas');
    expect(context).toContain('O Cenário Gastronômico de São Paulo');
    expect(methodology).toContain('## Metodologia de Condução — The Mom Test');
    expect(persona).toContain('Identidade e Propósito');
    expect(dynamics).toContain('Turno atual: {{current_turn}} de no máximo {{max_turns}}.');
    expect(role).toContain('Você é um agente conversacional autônomo de Customer Discovery');
  });

  it('deve carregar a pesquisa v2 e campanha v2 com sucesso', async () => {
    const researchV2 = await repo.getResearch('research-problem-validation-v2');
    expect(researchV2.id).toBe('research-problem-validation-v2');
    expect(researchV2.goals).toBe('goals-mvp-v2');
    expect(researchV2.dynamics).toBe('conversation-dynamics-v2');
    expect(researchV2.role).toBe('role-discovery-v2');

    const campaignV2 = await repo.getCampaign('demo-test-v2');
    expect(campaignV2.hash_code).toBe('demo-test-v2');
    expect(campaignV2.research_id).toBe('research-problem-validation-v2');
  });

  it('deve carregar a pesquisa v3 e campanhas v3 com sucesso', async () => {
    const researchV3 = await repo.getResearch('research-problem-validation-v3');
    expect(researchV3.id).toBe('research-problem-validation-v3');
    expect(researchV3.goals).toBe('goals-mvp-v3');
    expect(researchV3.dynamics).toBe('conversation-dynamics-v3');
    expect(researchV3.role).toBe('role-discovery-v3');

    const campaignDemoV3 = await repo.getCampaign('demo-test-v3');
    expect(campaignDemoV3.hash_code).toBe('demo-test-v3');
    expect(campaignDemoV3.research_id).toBe('research-problem-validation-v3');

    const campaignProdV3 = await repo.getCampaign('p4v9x2m7');
    expect(campaignProdV3.hash_code).toBe('p4v9x2m7');
    expect(campaignProdV3.research_id).toBe('research-problem-validation-v3');
  });

  it('deve carregar a pesquisa v4 e campanha teste-v4 com sucesso', async () => {
    const researchV4 = await repo.getResearch('research-problem-validation-v4');
    expect(researchV4.id).toBe('research-problem-validation-v4');
    expect(researchV4.methodology).toBe('metodologia-the-mom-test-v4');
    expect(researchV4.persona).toBe('experie-brand-voice-v4');
    expect(researchV4.goals).toBe('goals-mvp-v4');
    expect(researchV4.dynamics).toBe('conversation-dynamics-v4');
    expect(researchV4.role).toBe('role-discovery-v4');
    expect(researchV4.hypothesis).toBe('hypotheses-mvp-v4');
    expect(researchV4.max_turns).toBe(30);

    const campaignV4 = await repo.getCampaign('teste-v4');
    expect(campaignV4.hash_code).toBe('teste-v4');
    expect(campaignV4.research_id).toBe('research-problem-validation-v4');
  });

  it('deve lançar erro amigável se a pesquisa não existir', async () => {
    await expect(repo.getResearch('pesquisa-inexistente')).rejects.toThrow(
      /Pesquisa não encontrada/
    );
  });
});
