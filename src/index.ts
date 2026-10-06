export * from './types/schemas.js';
export * from './repositories/config-repository.js';
export * from './services/prompt-compiler.js';
export * from './tools/discovery-tools.js';
export * from './agent.js';

import { LocalFileConfigRepository } from './repositories/config-repository.js';
import { PromptCompiler } from './services/prompt-compiler.js';

async function main() {
  console.log('--- Experie Discovery Agent ---');
  const repo = new LocalFileConfigRepository();
  const compiler = new PromptCompiler(repo);

  const campaign = await repo.getCampaign('demo-test');
  console.log(`Campanha carregada: ${campaign.campaign_name} (${campaign.hash_code})`);

  const prompt = await compiler.compile(campaign.research_id, { currentTurn: 1 });
  console.log('\n--- Exemplo de System Prompt Compilado (Início) ---');
  console.log(prompt.slice(0, 500) + '...\n');
  console.log('Para iniciar o chat interativo com Google ADK Web, execute:');
  console.log('  npm run adk:web\n');
}

if (process.argv[1]?.includes('index.ts') || process.argv[1]?.includes('index.js')) {
  main().catch((err) => {
    console.error('Erro na execução:', err);
    process.exit(1);
  });
}
