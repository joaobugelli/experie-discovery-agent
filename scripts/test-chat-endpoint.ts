import { POST } from '../src/app/api/chat/route.js';

async function main() {
  console.log('🚀 [E2E Test] Iniciando simulação ponta a ponta da API /api/chat...\n');

  // Turno 1: Usuário acessa pelo QR Code (demo-test) e envia primeira mensagem
  console.log('--- TURNO 1: Acesso via QR Code (hash: demo-test) ---');
  const req1 = new Request('http://localhost:3000/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      hash_code: 'demo-test',
      message: 'Eai! Costumo sair para comer e beber com amigos nos fins de semana em São Paulo.',
      metadata: { device: 'mobile-safari', source: 'qr-code-flyer' },
    }),
  });

  const res1 = await POST(req1);
  const data1 = await res1.json();

  console.log('Status HTTP:', res1.status);
  console.log('Payload Retornado:', JSON.stringify(data1, null, 2));

  if (!data1.success) {
    throw new Error(`Falha no Turno 1: ${data1.error}`);
  }

  const sessionId = data1.data.session_id;
  console.log(`✅ Turno 1 concluído! Session ID gerado: ${sessionId}`);
  console.log(`✅ Trace ID Langfuse registrado: ${data1.data.trace_id}\n`);

  // Turno 2: Usuário continua a conversa na mesma sessão
  console.log('--- TURNO 2: Resposta do usuário na mesma sessão ---');
  const req2 = new Request('http://localhost:3000/api/chat', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      session_id: sessionId,
      message: 'Sábado passado fomos a um restaurante japonês na Liberdade. Escolhemos porque um amigo indicou no grupo.',
    }),
  });

  const res2 = await POST(req2);
  const data2 = await res2.json();

  console.log('Status HTTP:', res2.status);
  console.log('Payload Retornado:', JSON.stringify(data2, null, 2));

  if (!data2.success) {
    throw new Error(`Falha no Turno 2: ${data2.error}`);
  }

  console.log(`✅ Turno 2 concluído! Turno atual: ${data2.data.turn_number}`);
  console.log(`✅ Trace ID Langfuse do Turno 2: ${data2.data.trace_id}\n`);

  console.log('🎉 [E2E Test] Validação ponta a ponta concluída com 100% de sucesso!');
}

main().catch((err) => {
  console.error('❌ Erro no teste E2E:', err);
  process.exit(1);
});