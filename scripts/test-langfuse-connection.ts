import 'dotenv/config';
import { TelemetryService } from '../src/services/telemetry-service.js';

async function main() {
  const publicKey = process.env.LANGFUSE_PUBLIC_KEY;
  const secretKey = process.env.LANGFUSE_SECRET_KEY;
  const baseUrl = process.env.LANGFUSE_BASE_URL || 'https://cloud.langfuse.com';

  console.log('📡 Testando conexão com Langfuse...');
  console.log(`- Base URL: ${baseUrl}`);
  console.log(`- Public Key: ${publicKey ? `${publicKey.slice(0, 8)}...` : 'NÃO DEFINIDA'}`);
  console.log(`- Secret Key: ${secretKey ? `${secretKey.slice(0, 8)}...` : 'NÃO DEFINIDA'}`);

  if (!publicKey || !secretKey || publicKey.includes('your_public_key')) {
    console.error('\n❌ Erro: LANGFUSE_PUBLIC_KEY e LANGFUSE_SECRET_KEY precisam estar configurados no .env');
    console.error('💡 Dica: Crie uma conta gratuita em https://cloud.langfuse.com -> crie um projeto -> Settings -> API Keys');
    process.exit(1);
  }

  const telemetry = new TelemetryService({
    publicKey,
    secretKey,
    baseUrl,
  });

  if (!telemetry.isTelemetryEnabled()) {
    console.error('❌ Falha ao inicializar o cliente Langfuse.');
    process.exit(1);
  }

  const testSessionId = `test-session-${Date.now()}`;
  console.log(`\n🚀 Enviando trace de teste com sessionId: "${testSessionId}"...`);

  // Inicia um trace simulado
  const { traceId } = telemetry.startTurnTrace({
    sessionId: testSessionId,
    turnNumber: 1,
    researchId: 'research-problem-validation-v1',
    campaignId: 'demo-test',
    userMessage: 'Olá! Mensagem de teste de verificação da conexão do Experiê.',
    metadata: {
      environment: 'development',
      test: true,
      timestamp: new Date().toISOString(),
    },
  });

  console.log(`- Trace iniciado com ID: ${traceId}`);

  // Registra uma chamada de tool simulada como observation filha
  telemetry.recordToolCall({
    traceId,
    toolName: 'record_goal_progress',
    input: {
      goal_id: 'frequencia-restaurantes',
      evidence_summary: 'Sai para jantar fora toda sexta-feira em Pinheiros.',
    },
    output: {
      status: 'recorded',
      goal_id: 'frequencia-restaurantes',
    },
    metadata: {
      source: 'native_tool_call',
      turn_number: 1,
    },
  });

  // Encerra com uma geração simulada
  await telemetry.endTurnTrace({
    traceId,
    model: 'gemini-3.1-flash-lite',
    systemPrompt: 'Você é o Experiê Discovery Agent.',
    agentResponse: 'Trace de teste recebido com sucesso!',
    usage: {
      inputTokens: 15,
      outputTokens: 8,
      totalTokens: 23,
    },
    toolsCalled: telemetry.getRecordedTools(traceId),
  });

  await telemetry.shutdown();

  console.log('\n🎉 Trace enviado com sucesso para o Langfuse Cloud!');
  console.log(`👉 Acesse o dashboard em ${baseUrl} -> Traces e procure pelo sessionId: ${testSessionId}`);
}

main().catch((err) => {
  console.error('❌ Erro inesperado ao conectar ao Langfuse:', err);
  process.exit(1);
});
