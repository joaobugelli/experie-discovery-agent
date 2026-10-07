import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';
import { LocalFileConfigRepository } from '../src/repositories/config-repository.js';
import { ConfigSeedGenerator } from '../src/services/config-seed.js';

async function main() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

  if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Erro: SUPABASE_URL e SUPABASE_SERVICE_ROLE_KEY (ou SUPABASE_ANON_KEY) precisam estar definidos no .env');
    process.exit(1);
  }

  console.log(`📡 Conectando ao Supabase em: ${supabaseUrl}`);
  const supabase = createClient(supabaseUrl, supabaseKey);

  const localRepo = new LocalFileConfigRepository();
  const seedGenerator = new ConfigSeedGenerator(localRepo);

  console.log('📦 Carregando dados locais para seed...');
  const seedData = await seedGenerator.generateSeed(
    'research-problem-validation-v1',
    'demo-test'
  );

  console.log(`💾 Inserindo/atualizando pesquisa: ${seedData.researches[0].id}...`);
  const { error: researchError } = await supabase
    .from('researches')
    .upsert(seedData.researches, { onConflict: 'id' });

  if (researchError) {
    console.error('❌ Falha ao inserir pesquisa no Supabase:', researchError.message);
    console.error('💡 Dica: Certifique-se de que a migration "20261006000000_initial_schema.sql" foi executada no Supabase SQL Editor.');
    process.exit(1);
  }

  console.log(`💾 Inserindo/atualizando campanha: ${seedData.campaigns[0].hash_code}...`);
  const { error: campaignError } = await supabase
    .from('campaigns')
    .upsert(seedData.campaigns, { onConflict: 'hash_code' });

  if (campaignError) {
    console.error('❌ Falha ao inserir campanha no Supabase:', campaignError.message);
    process.exit(1);
  }

  console.log('✅ Seed executado com sucesso no Supabase Dev!');
  console.log(`- Pesquisa cadastrada: "${seedData.researches[0].title}" (${seedData.researches[0].id})`);
  console.log(`- Campanha cadastrada: "${seedData.campaigns[0].campaign_name}" (hash: /c/${seedData.campaigns[0].hash_code})`);
}

main().catch((err) => {
  console.error('❌ Erro inesperado durante o seed:', err);
  process.exit(1);
});
