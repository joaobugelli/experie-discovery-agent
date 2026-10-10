# Validation — Teste Ponta a Ponta & Deploy (Fase 8)

## Verificações técnicas
- [x] Checagem estática de tipos passa sem erros (`npm run typecheck`).
- [x] Build de produção passa sem erros (`npm run build`).
- [x] Suíte de testes automatizados passa sem regressões (`npm test` — 43 testes aprovados).
- [x] Testes de edge cases (campanha inválida, sessão concluída, hash 8 chars) cobertos e passando.

## Critérios funcionais
- [x] Campanha de produção configurada no Supabase com hash alfanumérica de 8 caracteres (`k8m2p9x4`).
- [x] Rota `/c/[hash]` resolve a campanha e carrega a pesquisa associada.
- [x] Rota `/c/invalido` ou hash inativa apresenta tela amigável com mensagem explicativa e botão para a home.
- [x] Redirecionamento da Home com parâmetro `?c=[hash]` navega para `/c/[hash]`.
- [x] Chat mobile processa mensagens de texto e áudio transcrito.
- [x] Sessão é encerrada pelo agente com card de encerramento e bloqueio de novos inputs.
- [x] Formulário de lead valida campos e consentimento obrigatório antes da gravação.

## Infraestrutura & Deploy
- [x] Repositório conectado à Vercel com deploy contínuo via GitHub (`joaobugelli/experie-discovery-agent`).
- [x] Variáveis de ambiente (`GEMINI_API_KEY`, `SUPABASE_*`, `LANGFUSE_*`) configuradas na Vercel para Produção.
- [x] Subdomínio `r.experie.guide` apontado na GoDaddy (CNAME para Vercel Anycast) e com SSL ativo na Vercel.

## Revisão humana & Evidências em Produção
- [x] Jornada completa executada a partir de smartphone físico via URL oficial de produção (`https://r.experie.guide/c/k8m2p9x4`).
- [x] Registros confirmados no Supabase Cloud de Produção (`sessions`, `messages`, `leads`).
- [x] Traces confirmados no Langfuse Cloud com identificação de `sessionId`, latência e tokens.
- [x] Captura de lead na Home (`/`) validada com feedback de sucesso.
- [x] Bug de sincronização da tool `conclude_interview` registrado no backlog para refinamento futuro.

## Evidências
- **Deploy Vercel:** Projeto `experie-discovery-agent` em produção com domínio `r.experie.guide`.
- **Testes Automatizados:** 43/43 testes passando via Vitest.
- **Banco de Dados (Supabase PROD):** Projeto `experie-discovery-prod` provisionado em São Paulo com migrations e seed da campanha `k8m2p9x4` aplicados.
- **Validação Mobile:** Conversa por texto e áudio executada em smartphone real, com transcrição funcional e persistência completa de leads.
- **Sessão Validada em Produção (Langfuse & Supabase):** `f85ebb5e-43b8-4953-972d-ee3e5e081d09`.
