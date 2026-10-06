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

    expect(goals).toContain('1. Entender motivações e ocasiões');
    expect(hypothesis).toContain('1. Insegurança favorece escolhas conhecidas');
    expect(context).toContain('O Cenário Gastronômico de São Paulo');
    expect(methodology).toContain('## Metodologia de Condução — The Mom Test');
    expect(persona).toContain('Identidade e Propósito');
  });

  it('deve lançar erro amigável se a pesquisa não existir', async () => {
    await expect(repo.getResearch('pesquisa-inexistente')).rejects.toThrow(
      /Pesquisa não encontrada/
    );
  });
});
