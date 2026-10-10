# Plan — Teste Ponta a Ponta & Deploy (Fase 8)

## Grupo 1 — Qualidade Técnica e Verificações Pré-Deploy
1. Executar e validar a checagem estática de tipos (`npm run typecheck`).
2. Executar a suíte de testes automatizados existente (`npm test`) e corrigir eventuais regressões.
3. Adicionar testes cobrindo edge cases essenciais:
   - Resolução de campanha inexistente/inválida.
   - Tentativa de envio em sessão já concluída.
4. Validar o build de produção local do Next.js (`npm run build`).

## Grupo 2 — Preparação de Dados e Hash de Produção
1. Criar/atualizar o script de seed (`scripts/seed-supabase.ts`) para incluir a campanha de produção com hash alfanumérica de 8 caracteres (ex: `k8m2p9x4`) associada à pesquisa calibrada v2 (`research-problem-validation-v2`).
2. Validar a execução do seed no Supabase Cloud (`npm run db:seed`).
3. Confirmar que a campanha e pesquisa estão ativas e com os campos corretos (`show_onboarding`, `onboarding_config`, referências aos arquivos modulares de prompt).

## Grupo 3 — Teste Ponta a Ponta Local (Simulação Mobile)
1. Iniciar servidor local e simular a jornada completa:
   - Acesso a `/c/[hash]`.
   - Onboarding e início do chat.
   - Envio de mensagem de texto.
   - Envio de áudio gravado e verificação da transcrição.
   - Encerramento pelo agente (*The Mom Test* / `conclude_interview`).
   - Captura de lead com consentimento.
2. Testar os cenários de exceção e edge cases:
   - Acesso com hash inexistente `/c/hash-invalida`.
   - Redirecionamento da home `/?c=[hash]`.
   - Recarregamento da página após conclusão da entrevista.

## Grupo 4 — Guia e Execução de Deploy (GitHub + Vercel + GoDaddy)
1. Preparar o repositório para o push (commit limpo na branch e merge para a branch principal).
2. Fornecer instruções passo a passo para conectar o repositório GitHub à Vercel.
3. Listar e validar a lista exata de variáveis de ambiente necessárias na Vercel (`GEMINI_API_KEY`, `SUPABASE_*`, `LANGFUSE_*`).
4. Configurar e fornecer o passo a passo de configuração DNS na GoDaddy para o subdomínio `r.experie.guide` (registro CNAME apontando para `cname.vercel-dns.com`).
5. Disparar o deploy inicial na Vercel e validar a emissão do certificado SSL.

## Grupo 5 — Validação em Produção e Evidências
1. Teste humano em smartphone real acessando `https://r.experie.guide/c/[hash]` (via digitação e QR Code).
2. Validação no painel do **Supabase Cloud**:
   - Registro de nova sessão em `sessions`.
   - Mensagens com `input_type` (`text` e `audio`) e `trace_id` em `messages`.
   - Registro de meta alcançada em `session_goals`.
   - Registro de contato em `leads`.
3. Validação no painel do **Langfuse Cloud**:
   - Traces agrupados pela `sessionId`.
   - Métricas de tokens, latência e chamadas de modelo/tools.
4. Registro de evidências em `validation.md` e atualização do roadmap.
