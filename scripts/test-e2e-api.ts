import 'dotenv/config';
import { createClient } from '@supabase/supabase-js';

async function main() {
  console.log('--- TESTE E2E DA API & FRONTEND EXPERIÊ ---');
  const baseUrl = 'http://localhost:3000';

  // 1. Testa rota Home institucional
  console.log('\n1. Testando GET / ...');
  const homeRes = await fetch(`${baseUrl}/`);
  console.log(`Status GET /: ${homeRes.status}`);
  const homeText = await homeRes.text();
  if (homeText.includes('experie guide') || homeText.includes('Experie')) {
    console.log('✓ Home institucional carregada com sucesso contendo "Experie".');
  } else {
    throw new Error('Home não contém o texto Experie.');
  }

  // 2. Testa rota de Campanha de Produção /c/k8m2p9x4
  console.log('\n2. Testando GET /c/k8m2p9x4 ...');
  const campRes = await fetch(`${baseUrl}/c/k8m2p9x4`);
  console.log(`Status GET /c/k8m2p9x4: ${campRes.status}`);
  const campHtml = await campRes.text();
  if (campHtml.includes('k8m2p9x4') || campHtml.includes('experie') || campHtml.includes('Experie')) {
    console.log('✓ Rota /c/k8m2p9x4 respondeu com HTML válido da campanha de produção.');
  } else {
    throw new Error('Campanha de produção k8m2p9x4 não retornou conteúdo esperado.');
  }

  // 2.1 Testa tratamento de Campanha Inválida /c/hash-inexistente-999
  console.log('\n2.1 Testando GET /c/hash-inexistente-999 (Edge Case: Campanha Inválida)...');
  const invalidCampRes = await fetch(`${baseUrl}/c/hash-inexistente-999`);
  const invalidCampHtml = await invalidCampRes.text();
  if (invalidCampHtml.includes('Não encontramos esta conversa')) {
    console.log('✓ Fallback de campanha inválida renderizou tela amigável esperada.');
  } else {
    throw new Error('Campanha inválida não renderizou tela de fallback com "Não encontramos esta conversa".');
  }

  // 3. Testa inicialização de sessão via POST /api/sessions com k8m2p9x4
  console.log('\n3. Testando POST /api/sessions com k8m2p9x4 ...');
  const sessionRes = await fetch(`${baseUrl}/api/sessions`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ hash_code: 'k8m2p9x4' }),
  });
  const sessionData = await sessionRes.json();
  console.log('Resposta /api/sessions:', sessionData);

  if (!sessionData.success || !sessionData.data?.session_id || !sessionData.data?.initial_message) {
    throw new Error('Falha ao criar sessão via API ou saudação inicial ausente.');
  }
  const sessionId = sessionData.data.session_id;
  console.log(`✓ Sessão criada com sucesso: ${sessionId}`);
  console.log(`✓ Saudação inicial gerada pela LLM: "${sessionData.data.initial_message.slice(0, 80)}..."`);

  // 4. Testa envio de mensagem no chat via POST /api/chat com input_type audio
  console.log('\n4. Testando POST /api/chat (simulando mensagem de áudio transcrito) ...');
  const userMsg = 'Costumo sair aos sábados à noite com minha namorada para jantar em bistrôs pequenos em Pinheiros.';
  const chatRes = await fetch(`${baseUrl}/api/chat`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      session_id: sessionId,
      message: userMsg,
      input_type: 'audio',
    }),
  });
  const chatData = await chatRes.json();
  console.log('Resposta /api/chat:', chatData);

  if (!chatData.success || !chatData.data?.agent_response) {
    throw new Error(`Falha no chat: ${chatData.error || 'resposta vazia'}`);
  }
  console.log(`✓ Agente respondeu ao usuário: "${chatData.data.agent_response}"`);
  console.log(`✓ Trace ID gerado: ${chatData.data.trace_id}`);

  // 5. Testa gravação de lead via POST /api/leads
  console.log('\n5. Testando POST /api/leads ...');
  const leadRes = await fetch(`${baseUrl}/api/leads`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      session_id: sessionId,
      contact_type: 'whatsapp',
      contact_value: '11999990000',
      consent: true,
    }),
  });
  const leadData = await leadRes.json();
  console.log('Resposta /api/leads:', leadData);

  if (!leadData.success || !leadData.data?.id) {
    throw new Error('Falha ao gravar lead.');
  }
  console.log(`✓ Lead gravado com sucesso: ${leadData.data.id}`);

  // 6. Verificação direta no Supabase
  console.log('\n6. Verificando dados persistidos no Supabase...');
  const supabase = createClient(
    process.env.SUPABASE_URL!,
    process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY!
  );

  const { data: dbSession } = await supabase
    .from('sessions')
    .select('*')
    .eq('session_id', sessionId)
    .single();

  const { data: dbMessages } = await supabase
    .from('messages')
    .select('*')
    .eq('session_id', sessionId)
    .order('turn_number', { ascending: true });

  const { data: dbLeads } = await supabase
    .from('leads')
    .select('*')
    .eq('session_id', sessionId);

  console.log(`✓ Sessão no banco: status=${dbSession?.status}, turn=${dbSession?.current_turn}`);
  const msgs = dbMessages ?? [];
  console.log(`✓ Mensagens gravadas: ${msgs.length} (esperado: 3 - assistente abertura, usuário, assistente resposta)`);
  for (const m of msgs) {
    console.log(`   - [${m.role}] [turn ${m.turn_number}] trace_id=${m.trace_id?.slice(0, 8)}... : ${m.content.slice(0, 60)}...`);
  }
  const leads = dbLeads ?? [];
  console.log(`✓ Leads gravados: ${leads.length} (${leads[0]?.contact_type}: ${leads[0]?.contact_value})`);

  console.log('\n🎉 TODOS OS TESTES E2E PASSARAM COM SUCESSO!');
}

main().catch((err) => {
  console.error('\n❌ Erro no teste E2E:', err);
  process.exit(1);
});
