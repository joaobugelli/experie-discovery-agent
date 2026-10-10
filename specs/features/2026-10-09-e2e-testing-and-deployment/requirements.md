# Requirements — Teste Ponta a Ponta & Deploy (Fase 8)

## Objetivo e escopo
Validar a jornada completa do Experiê Discovery Agent de ponta a ponta (acesso via URL/QR Code mobile, onboarding, chat conversacional com texto e áudio transcrito, encerramento guiado pelo *The Mom Test*, e captura voluntária de leads com consentimento), preparar a infraestrutura e os dados de produção (pesquisa calibrada com hash opaca de 8 caracteres), configurar o deploy contínuo na **Vercel** via **GitHub** com domínio customizado (`r.experie.guide` via GoDaddy), e auditar a persistência no **Supabase** e telemetria no **Langfuse**.

## Comportamento esperado

### 1. Resolução e Roteamento de Campanhas
- **Hash Opaca de Produção:** Criação de uma campanha com hash de 8 caracteres alfanuméricos (ex: `k8m2p9x4`) apontando para a pesquisa calibrada no Supabase.
- **Acesso direto via `/c/[hash]`:** Deve resolver a campanha ativa no Supabase, iniciar uma nova sessão ou carregar a sessão existente, renderizar a tela de onboarding acolhedora (ou pular direto para o chat se `show_onboarding` for falso).
- **Acesso via URL base (`/`):** Exibir a landing page institucional do Experiê. Caso contenha `?c=[hash]`, realizar o redirecionamento suave para `/c/[hash]`.
- **Tratamento de Campanha Inválida/Inexistente:** Se o usuário acessar `/c/[hash]` com hash inexistente ou inativa, exibir feedback claro e amigável informando que a pesquisa não foi encontrada ou foi encerrada, com link de retorno à página inicial.

### 2. Jornada do Respondente no Chat (Mobile-First)
- **Abertura de Sessão:** Criação da sessão na tabela `sessions` do Supabase e início do trace correspondente no Langfuse.
- **Interação Conversacional Multimodal:**
  - Envio de mensagem de texto com auto-resize do input e rolagem automática para a mensagem mais recente.
  - Gravação de áudio pelo navegador do smartphone (`useAudioRecorder`), envio para `/api/transcribe`, preenchimento automático do input com a transcrição para conferência e envio pelo usuário.
  - Mensagens persistidas com `input_type` (`'text'` ou `'audio'`) e `trace_id` preenchidos.
- **Pacing e Conclusão:** O agente conduz as metas do *The Mom Test* e encerra a entrevista chamando a tool `conclude_interview` ou ao atingir o limite de turnos (`max_turns`).
- **Bloqueio de Sessão Concluída:** Ao concluir a entrevista, o input de mensagem é desativado; se o usuário recarregar uma sessão com status `completed`, a conversa é exibida em modo somente-leitura com o card de encerramento visível.
- **Captura de Leads:** Exibição do card de agradecimento com campos opcionais para WhatsApp ou e-mail, exigindo consentimento explícito (checkbox marcado) para envio, persistindo o lead na tabela `leads`.

### 3. Deploy Contínuo e Infraestrutura (Vercel + GitHub + DNS)
- **CI/CD via GitHub:** Conectar o repositório GitHub ao projeto na Vercel para deploys automáticos em cada push na branch principal.
- **Variáveis de Ambiente:** Configurar no painel da Vercel:
  - `GEMINI_API_KEY` (ou `GOOGLE_GENERATIVE_AI_API_KEY`)
  - `SUPABASE_URL`, `SUPABASE_ANON_KEY`, `SUPABASE_SERVICE_ROLE_KEY`
  - `LANGFUSE_PUBLIC_KEY`, `LANGFUSE_SECRET_KEY`, `LANGFUSE_BASE_URL`
- **Domínio Customizado:** Apontar o subdomínio `r.experie.guide` na GoDaddy (via registro CNAME para `cname.vercel-dns.com`) e associar ao projeto na Vercel com emissão automática de SSL.

## Restrições e decisões
- **Next.js App Router no padrão Serverless:** Garantir que todas as rotas (`/api/chat`, `/api/transcribe`, `/api/leads`) funcionem perfeitamente no ambiente serverless da Vercel sem timeouts ou dependências de filesystem local.
- **Variáveis de Produção estritas:** Nenhuma chave secreta versionada no Git; uso rigoroso de variáveis de ambiente.
- **Hash de 8 caracteres alfanuméricos:** Previne deduções sobre a segmentação e mantém QR Codes com baixa densidade de pontos, facilitando leitura por câmeras de celular.
- **Zero Lock-in de Plataforma:** O repositório mantém compatibilidade local via `npm run dev` e deploy em produção na nuvem.

## Fora do escopo
- Plataforma completa de autenticação/login de usuários (planejada para o domínio principal `experie.guide`).
- Dashboard ou painel administrativo para criar pesquisas via interface gráfica.
- Agente de Síntese de dados analíticos (planejado para os Próximos Passos pós-V1).
