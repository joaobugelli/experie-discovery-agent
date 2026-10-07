import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

async function main() {
  const supabaseUrl = process.env.SUPABASE_URL;
  const supabaseKey = process.env.SUPABASE_ANON_KEY || process.env.SUPABASE_SERVICE_ROLE_KEY;

  if (!supabaseUrl || !supabaseKey) {
    console.error('❌ Erro: SUPABASE_URL e SUPABASE_ANON_KEY (ou SUPABASE_SERVICE_ROLE_KEY) não encontrados no .env');
    process.exit(1);
  }

  console.log(`📡 Testando conexão com Supabase: ${supabaseUrl}`);
  const supabase = createClient(supabaseUrl, supabaseKey);

  // Testa consulta simples nas tabelas
  const tables = ['researches', 'campaigns', 'sessions', 'messages', 'session_goals', 'leads'];
  let allOk = true;

  for (const table of tables) {
    const { count, error } = await supabase.from(table).select('*', { count: 'exact', head: true });
    if (error) {
      console.error(`❌ Tabela "${table}": erro (${error.message})`);
      allOk = false;
    } else {
      console.log(`✅ Tabela "${table}": conectada com sucesso (${count ?? 0} registros)`);
    }
  }

  if (allOk) {
    console.log('\n🎉 Conexão e estrutura do Supabase Dev 100% verificadas!');
  } else {
    console.log('\n⚠️ Algumas tabelas não foram encontradas. Verifique se a migration inicial foi executada.');
    process.exit(1);
  }
}

main().catch((err) => {
  console.error('❌ Erro inesperado ao conectar ao Supabase:', err);
  process.exit(1);
});
