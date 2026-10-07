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

## Evidências
- Print/registro do dashboard do Supabase com as tabelas populadas (`researches`, `campaigns`, `sessions`, `messages`, `leads`).
- Print/registro da tela do Langfuse Cloud exibindo o trace de uma sessão completa.
- Print/registro da interface mobile do Onboarding, do Chat e do Card de Encerramento.
