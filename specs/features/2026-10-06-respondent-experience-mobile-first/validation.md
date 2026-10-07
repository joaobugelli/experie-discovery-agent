# Validation — Experiência do Respondente (Mobile-First) & Ambientes de Dev

## Verificações técnicas
- **TypeScript strict & Build:** `npm run build` ou `npx tsc --noEmit` executa sem nenhum erro de tipo ou compilação.
- **Testes Automatizados:** Suíte de testes com Vitest (`npm test`) validando:
  - Inicialização de sessão e validação de schema.
  - Endpoint de captura de leads (`/api/leads`).
  - Resolução de campanha por hash opaca.
- **Ambientes de Dev:**
  - Conexão bem-sucedida com banco de dados Supabase Dev após rodar a migration e o script de seed.
  - Traces gerados com sucesso e visíveis no dashboard do Langfuse Cloud vinculados ao `sessionId`.

## Critérios funcionais
1. **Roteamento de Campanha:**
   - Acessar `/c/demo-test` carrega os dados da pesquisa correspondente.
   - Acessar `/?c=demo-test` redireciona com sucesso para `/c/demo-test`.
   - Acessar com hash inexistente exibe mensagem clara e amigável.
2. **Onboarding:**
   - Se `show_onboarding: true`: Exibe tela acolhedora, explicativa sobre a pesquisa e botão "Iniciar conversa".
   - Se `show_onboarding: false`: Transiciona diretamente para o chat sem fricção.
3. **Chat Conversacional:**
   - Envio de mensagem pelo respondente aciona o *typing indicator*.
   - A resposta do agente Gemini chega via streaming em tempo real.
   - A lista de mensagens rola suavemente para o fim à medida que novos blocos de texto chegam.
4. **Fluxo de Encerramento e Leads:**
   - Ao encerrar a entrevista, o input de texto é desabilitado e o card de encerramento é renderizado.
   - Preencher o formulário voluntário de contato e submeter grava o lead na tabela `leads` no Supabase com sucesso.

## Revisão humana (Mobile / UX)
- Testar a interface em resolução de smartphone (375x667, 390x844 e 412x915) no DevTools do navegador.
- Garantir que a área de input não seja encoberta pela barra de navegação móvel e que os textos estejam legíveis com espaçamento confortável.
- Verificar se a experiência transmite o tom urbano, acolhedor e descomplicado da marca Experiê.

## Evidências e Resultados da Validação (07/10/2026)
- **TypeScript strict & Build:** `npm run typecheck` e `npm run build` (`next build`) executados com sucesso (código de saída 0).
- **Testes Automatizados:** 8 suítes com 19 testes no Vitest (`npm test`) passando com 100% de sucesso.
- **Teste Ponta a Ponta Web (`scripts/test-e2e-api.ts`):**
  - `GET /` -> Status 200, branding Experiê renderizado.
  - `GET /c/demo-test` -> Status 200, resolução de campanha e pesquisa ativas no Supabase.
  - `POST /api/sessions` -> Status 200, sessão criada na tabela `sessions` (`8ec312db-0859-4c35-b902-45f39846950a`).
  - `POST /api/chat` -> Status 200, resposta contextualizada gerada pelo modelo `gemini-3.1-flash-lite`, gravada na tabela `messages` e vinculada ao trace do Langfuse (`0ddbc13e09a5ffff66b9cec5b55eafb4`).
  - `POST /api/leads` -> Status 200, contato salvo na tabela `leads` (`e8956e09-3a10-4022-a343-0c8388b3e848`).
- **Persistência no Supabase:** Confirmado que tanto a mensagem do `user` quanto a do `assistant` compartilham o mesmo `trace_id` e foram registradas com sucesso.
- **Observabilidade no Langfuse:** Langfuse v4 com OpenTelemetry (`@langfuse/otel` + `@langfuse/tracing`) com envio imediato (`exportMode: immediate`).
