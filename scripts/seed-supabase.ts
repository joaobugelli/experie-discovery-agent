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

  console.log('📦 Carregando dados locais para seed (v1, v2, v3 e v4)...');
  const seedDataV1 = await seedGenerator.generateSeed(
    'research-problem-validation-v1',
    'demo-test'
  );
  const seedDataV2 = await seedGenerator.generateSeed(
    'research-problem-validation-v2',
    'demo-test-v2'
  );
  const seedDataProdV2 = await seedGenerator.generateSeed(
    'research-problem-validation-v2',
    'k8m2p9x4'
  );
  const seedDataV3 = await seedGenerator.generateSeed(
    'research-problem-validation-v3',
    'demo-test-v3'
  );
  const seedDataProdV3 = await seedGenerator.generateSeed(
    'research-problem-validation-v3',
    'p4v9x2m7'
  );
  const seedDataV4 = await seedGenerator.generateSeed(
    'research-problem-validation-v4',
    'teste-v4'
  );

  const allResearches = [
    ...seedDataV1.researches,
    ...seedDataV2.researches,
    ...seedDataV3.researches,
    ...seedDataV4.researches,
  ];
  const allCampaigns = [
    ...seedDataV1.campaigns,
    ...seedDataV2.campaigns,
    ...seedDataProdV2.campaigns,
    ...seedDataV3.campaigns,
    ...seedDataProdV3.campaigns,
    ...seedDataV4.campaigns,
  ];

  console.log('💾 Inserindo/atualizando pesquisas...');
  const { error: researchError } = await supabase
    .from('researches')
    .upsert(allResearches, { onConflict: 'id' });

  if (researchError) {
    console.error('❌ Falha ao inserir pesquisa no Supabase:', researchError.message);
    console.error('💡 Dica: Certifique-se de que a migration "20261006000000_initial_schema.sql" foi executada no Supabase SQL Editor.');
    process.exit(1);
  }

  console.log('💾 Inserindo/atualizando campanhas...');
  const { error: campaignError } = await supabase
    .from('campaigns')
    .upsert(allCampaigns, { onConflict: 'hash_code' });

  if (campaignError) {
    console.error('❌ Falha ao inserir campanha no Supabase:', campaignError.message);
    process.exit(1);
  }

  console.log('✅ Seed executado com sucesso no Supabase!');
  console.log(`- V1: "${seedDataV1.researches[0].title}" -> /c/${seedDataV1.campaigns[0].hash_code}`);
  console.log(`- V2: "${seedDataV2.researches[0].title}" -> /c/${seedDataV2.campaigns[0].hash_code}`);
  console.log(`- Prod V2: "${seedDataProdV2.researches[0].title}" -> /c/${seedDataProdV2.campaigns[0].hash_code}`);
  console.log(`- V3: "${seedDataV3.researches[0].title}" -> /c/${seedDataV3.campaigns[0].hash_code}`);
  console.log(`- Prod V3: "${seedDataProdV3.researches[0].title}" -> /c/${seedDataProdV3.campaigns[0].hash_code}`);
  console.log(`- V4: "${seedDataV4.researches[0].title}" -> /c/${seedDataV4.campaigns[0].hash_code}`);
}

main().catch((err) => {
  console.error('❌ Erro inesperado durante o seed:', err);
  process.exit(1);
});
