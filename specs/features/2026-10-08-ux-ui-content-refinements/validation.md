# Validation — Melhorias e Correções na UX, UI e Conteúdo

## Verificações técnicas
- [x] Compilação de produção (`npm run build`) concluída com sucesso sem erros de tipagem TypeScript ou de bundle.
- [x] Ausência de warnings ou lints impeditivos.
- [x] Suite completa de testes automatizados (`npm test`) com 10/10 arquivos e 24/24 testes aprovados.
- [x] Requisições para `/api/leads` validadas com sucesso com `consent: true`, rejeição 400 para `consent: false` e suporte a `source: 'home' | 'chat'`.
- [x] Migration criada em `supabase/migrations/20261008000000_leads_allow_null_session.sql` com compatibilidade e fallback defensivo no repositório.

## Critérios funcionais
- [x] **Prompt sem contato:** O agente encerra o bate-papo agradecendo cordialmente pela conversa e insights sobre saídas e rolês pela cidade de São Paulo, sem perguntar WhatsApp ou e-mail na resposta textual.
- [x] **Auto-foco:** Após enviar uma mensagem e receber a resposta do agente, o campo de digitação recupera o foco automaticamente sem necessidade de clique manual.
- [x] **Disclaimer de transparência:** Exibição discreta sob o input: *"Bate-papo de discovery de produto. Suas percepções nos ajudam a construir o Experie."*.
- [x] **Card de Contato (`InterviewCompletedCard`):**
  - O checkbox de opt-in inicia desmarcado.
  - O botão "Enviar" inicia com largura total e estilo desativado (cinza) e não permite clique.
  - Ao digitar o contato e marcar o checkbox, o botão torna-se branco com texto preto.
  - Removidos termos "beta tester" e ícone de coração.
  - Opção sutil para pular a captura e conhecer o Experie.
  - O envio dispara gravação correta e grava `experie_lead_submitted` no `localStorage`.
- [x] **Tela de Conclusão Prévia (`AlreadyCompletedScreen`):**
  - Exibe o header `experie guide` em Urbanist.
  - Texto atualizado e botão com fundo branco e texto preto renderizam perfeitamente.
- [x] **Home Institucional (`/`):**
  - Acessos diretos exibem a apresentação do Experie em São Paulo com hero, pilares de valor, formulário integrado de lead sincronizado com o localStorage e bloco de QR Code.
  - Acessos com query param `/?c=[hash]` continuam redirecionando transparentemente para `/c/[hash]`.
  - Ausência de menção acentuada de "Experiê" na interface.

## Revisão humana
- [x] Avaliação visual em viewport mobile (375px a 430px) e desktop.
- [x] Validação do tom de voz e unificação da marca para Experie.

## Evidências
1. **Compilação Next.js:**
```
✓ Compiled successfully in 951ms
Running TypeScript ...
Finished TypeScript in 547ms ...
✓ Generating static pages using 8 workers (6/6) in 1007ms
Finalizing page optimization ...
Route (app)
┌ ƒ /
├ ○ /_not-found
├ ƒ /api/chat
├ ƒ /api/leads
├ ƒ /api/sessions
└ ƒ /c/[hash]
```

2. **Testes Unitários e de Integração:**
```
Test Files  10 passed (10)
     Tests  24 passed (24)
  Duration  1.91s
```
- `tests/leads.test.ts`: Persistência de leads com e sem `session_id`.
- `tests/leads-api.test.ts`: Validação de consentimento obrigatório e formato no endpoint `/api/leads`.
- `tests/discovery-tools.test.ts`: Registro de metas e encerramento limpo via `conclude_interview`.
- `tests/session-repository.test.ts`: Ciclo completo de repositório.
