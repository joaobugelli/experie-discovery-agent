# Validation — Teste Ponta a Ponta & Deploy (Fase 8)

## Verificações técnicas
- [ ] Checagem estática de tipos passa sem erros (`npm run typecheck`).
- [ ] Build de produção passa sem erros (`npm run build`).
- [ ] Suíte de testes automatizados passa sem regressões (`npm test`).
- [ ] Testes de edge cases (campanha inválida, sessão concluída) cobertos e passando.

## Critérios funcionais
- [ ] Campanha de produção configurada no Supabase com hash alfanumérica de 8 caracteres.
- [ ] Rota `/c/[hash]` resolve a campanha e carrega a pesquisa associada.
- [ ] Rota `/c/invalido` ou hash inativa apresenta tela amigável com mensagem explicativa e botão para a home.
- [ ] Redirecionamento da Home com parâmetro `?c=[hash]` navega para `/c/[hash]`.
- [ ] Chat mobile processa mensagens de texto e áudio transcrito.
- [ ] Sessão é encerrada pelo agente com card de encerramento e bloqueio de novos inputs.
- [ ] Formulário de lead valida campos e consentimento obrigatório antes da gravação.

## Infraestrutura & Deploy
- [ ] Repositório conectado à Vercel com deploy contínuo via GitHub.
- [ ] Variáveis de ambiente (`GEMINI_API_KEY`, `SUPABASE_*`, `LANGFUSE_*`) configuradas na Vercel.
- [ ] Subdomínio `r.experie.guide` apontado na GoDaddy (CNAME para `cname.vercel-dns.com`) e com SSL ativo na Vercel.

## Revisão humana & Evidências em Produção
- [ ] Jornada completa executada a partir de smartphone físico via QR Code / URL de produção.
- [ ] Registros confirmados no Supabase Cloud (`sessions`, `messages`, `session_goals`, `leads`).
- [ ] Traces confirmados no Langfuse Cloud com identificação de `sessionId`, latência e tokens.

## Evidências
*(Registros de saídas de comandos, logs e telas de validação)*
