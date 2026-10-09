import { describe, expect, it } from 'vitest';
import { LocalFileConfigRepository } from '../src/repositories/config-repository.js';
import { ConfigSeedGenerator } from '../src/services/config-seed.js';

describe('ConfigSeedGenerator', () => {
  it('deve extrair dados de pesquisa e campanha para alimentar o Supabase', async () => {
    const repo = new LocalFileConfigRepository();
    const generator = new ConfigSeedGenerator(repo);

    const seed = await generator.generateSeed('research-problem-validation-v1', 'demo-test');

    expect(seed.researches).toHaveLength(1);
    expect(seed.researches[0].id).toBe('research-problem-validation-v1');
    expect(seed.researches[0].dynamics_ref).toBe('conversation-dynamics-v1');
    expect(seed.researches[0].role_ref).toBe('role-discovery-v1');
    expect(seed.researches[0].show_onboarding).toBe(true);
    expect(seed.researches[0].onboarding_config).not.toBeNull();

    expect(seed.campaigns).toHaveLength(1);
    expect(seed.campaigns[0].hash_code).toBe('demo-test');
    expect(seed.campaigns[0].research_id).toBe('research-problem-validation-v1');
  });
});
