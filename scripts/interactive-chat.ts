import 'dotenv/config';
import * as readline from 'node:readline';
import { createClient } from '@supabase/supabase-js';
import { createGoogleGenerativeAI } from '@ai-sdk/google';
import { generateText } from 'ai';
import { SupabaseConfigRepository } from '../src/repositories/supabase-config-repository.js';
import { LocalFileConfigRepository } from '../src/repositories/config-repository.js';
import { SupabaseSessionRepository } from '../src/repositories/supabase-session-repository.js';
import { PromptCompiler } from '../src/services/prompt-compiler.js';
import { TelemetryService } from '../src/services/telemetry-service.js';

async function main() {
  const supabaseUrl = process.env.SUPABASE_URL!;
  const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY!;
  const geminiApiKey = process.env.GEMINI_API_KEY!;
  const geminiModelName = process.env.GEMINI_MODEL || 'gemini-3.1-flash-lite';

  if (!supabaseUrl || !supabaseKey || !geminiApiKey) {
    console.error('❌ Erro: SUPABASE_URL, SUPABASE_KEY e GEMINI_API_KEY são obrigatórios.');
    process.exit(1);
  }

  const supabase = createClient(supabaseUrl, supabaseKey);
  const localRepo = new LocalFileConfigRepository();
  const configRepo = new SupabaseConfigRepository(supabase, localRepo);
  const sessionRepo = new SupabaseSessionRepository(supabase);
  const promptCompiler = new PromptCompiler(configRepo);
  const telemetry = new TelemetryService();

  const google = createGoogleGenerativeAI({ apiKey: geminiApiKey });
  const model = google(geminiModelName);

  // 1. Resolve a campanha no Supabase (padrão: demo-test-v3 ou argumento via CLI)
  const campaignHash = process.argv[2] || 'demo-test-v3';
  const campaign = await configRepo.getCampaign(campaignHash);
  const research = await configRepo.getResearch(campaign.research_id);

  // 2. Cria uma sessão real no Supabase
  const session = await sessionRepo.createSession({
    campaign_id: null,
    research_id: research.id,
    metadata: {
      source: 'terminal-live-test',
      campaign_hash: campaign.hash_code,
      started_at: new Date().toISOString(),
    },
  });

  console.log('\n===============================================================');
  console.log('  ☕ EXPERIÊ DISCOVERY AGENT — Live Chat (Terminal)');
  console.log('===============================================================');
  console.log(`📡 Supabase: Conectado (${supabaseUrl})`);
  console.log(`🔍 Pesquisa: "${research.title}" (${research.id})`);
  console.log(`🎯 Campanha: "${campaign.campaign_name}" (hash: /c/${campaign.hash_code})`);
  console.log(`🆔 ID da Sessão: ${session.session_id}`);
  console.log(`⚡ Modelo Gemini: ${geminiModelName}`);
  console.log(`📊 Langfuse: ${telemetry.isTelemetryEnabled() ? 'ATIVO (Traces habilitados)' : 'DESATIVADO'}`);
  console.log('---------------------------------------------------------------');
  console.log('Digite sua mensagem como se fosse o respondente paulistano.');
  console.log("Digite 'sair' a qualquer momento para encerrar.\n");

  const rl = readline.createInterface({
    input: process.stdin,
    output: process.stdout,
  });

  const promptUser = (query: string): Promise<string> =>
    new Promise((resolve) => rl.question(query, resolve));

  let currentTurn = 1;

  while (true) {
    const input = await promptUser(`\n[Turno ${currentTurn}] Você: `);
    const trimmed = input.trim();

    if (!trimmed) continue;
    if (trimmed.toLowerCase() === 'sair') {
      console.log('\n👋 Encerrando sessão de teste...');
      await sessionRepo.updateSessionStatus(session.session_id, 'completed', {
        ended_by: 'user_exit',
      });
      break;
    }

    console.log('⏳ Gravando mensagem no Supabase e pensando...');
    const startTime = Date.now();

    // 1. Inicia o Trace no Langfuse vinculado à sessão e ao turno
    const { traceId } = telemetry.startTurnTrace({
      sessionId: session.session_id,
      turnNumber: currentTurn,
      researchId: research.id,
      campaignId: campaign.hash_code,
      userMessage: trimmed,
      metadata: {
        current_turn: currentTurn,
        max_turns: research.max_turns,
      },
    });

    // 2. Grava mensagem do usuário no Supabase JÁ vinculada ao trace_id
    await sessionRepo.addMessage({
      session_id: session.session_id,
      role: 'user',
      content: trimmed,
      turn_number: currentTurn,
      trace_id: traceId,
    });

    // 3. Compila o prompt do sistema com o pacing do turno
    const systemPrompt = await promptCompiler.compile(research, {
      currentTurn,
      maxTurns: research.max_turns,
    });

    // 4. Carrega o histórico da conversa do Supabase
    const dbMessages = await sessionRepo.getMessages(session.session_id);
    const conversationHistory = dbMessages.map((m) => ({
      role: m.role as 'user' | 'assistant',
      content: m.content,
    }));

    // 5. Gera a resposta com Gemini
    const { text: agentResponse, usage } = await generateText({
      model,
      system: systemPrompt,
      messages: conversationHistory,
    });

    // 6. Grava a resposta do assistente no Supabase associada ao trace_id
    await sessionRepo.addMessage({
      session_id: session.session_id,
      role: 'assistant',
      content: agentResponse,
      turn_number: currentTurn,
      trace_id: traceId,
    });

    // 7. Encerra o Trace no Langfuse com tokens e métricas
    await telemetry.endTurnTrace({
      traceId,
      model: geminiModelName,
      systemPrompt,
      agentResponse,
      usage: {
        inputTokens: usage?.inputTokens,
        outputTokens: usage?.outputTokens,
        totalTokens: usage?.totalTokens,
      },
    });

    // 8. Incrementa o turno na sessão
    await sessionRepo.incrementTurn(session.session_id);
    const duration = ((Date.now() - startTime) / 1000).toFixed(1);

    // 9. Exibe a resposta
    console.log(`\nExperiê: ${agentResponse}`);
    console.log(`\x1b[90m↳ [Supabase: Mensagem #${currentTurn * 2} salva | Langfuse Trace: ${traceId.slice(0, 8)}... | ${duration}s | ${usage?.totalTokens ?? 0} tokens]\x1b[0m`);

    currentTurn++;
  }

  await telemetry.shutdown();
  rl.close();
  console.log('\n🎉 Sessão finalizada!');
  console.log(`👉 Veja a sessão e as mensagens no Supabase Table Editor: sessions e messages`);
  console.log(`👉 Veja os traces no Langfuse: https://us.cloud.langfuse.com -> Traces ou Sessions (ID: ${session.session_id})`);
}

main().catch((err) => {
  console.error('\n❌ Erro durante a conversa:', err);
  process.exit(1);
});
