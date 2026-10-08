# Plan — Melhorias e Correções na UX, UI e Conteúdo

## Grupo 1 — Desacoplamento do Prompt e Encerramento
1. Atualizar o template mestre em `config/templates/system-prompt.md`:
   - Remover instrução que pedia contato (e-mail/WhatsApp) no texto do agente.
   - Definir tom de despedida: agradecimento caloroso pelo tempo e pelos insights sobre as experiências pela cidade, seguido da execução da tool `conclude_interview`.
2. Revisar definições e descrições das tools em `src/tools/discovery-tools.ts` e `src/app/api/chat/route.ts` para refletir o encerramento limpo.

## Grupo 2 — Refinamento de Usabilidade do Chat (Auto-foco & Disclaimer)
1. No componente `src/app/c/[hash]/components/ChatContainer.tsx`:
   - Criar referência de input com `useRef<HTMLInputElement>(null)`.
   - Adicionar rotina de recuperação de foco após o envio da mensagem e quando o estado de carregamento (`isLoading`) for finalizado.
   - Incluir sob o formulário do input a linha de disclaimer discreta: *"Bate-papo de discovery de produto. Suas percepções nos ajudam a construir o Experie."*.
   - Atualizar a mensagem fixa do rodapé ao concluir a conversa para *"Esta conversa foi concluída. Obrigado por nos ajudar a construir o Experie!"* (sem acento).

## Grupo 3 — Redesenho de Componentes de Encerramento e Leads
1. Atualizar `src/app/c/[hash]/components/InterviewCompletedCard.tsx`:
   - Remover ícone de coração e ícone de envio.
   - Adicionar estado `consent` inicializado em `false`.
   - Reorganizar estrutura visual para botão *"Enviar"* full-width abaixo do checkbox de consentimento.
   - Aplicar estilos do botão: branco (`bg-white text-black font-semibold`) quando habilitado; cinza (`bg-zinc-800 text-zinc-500 cursor-not-allowed`) quando desabilitado.
   - Atualizar todos os textos para remover o termo "beta tester" e acentos em Experie.
   - Incluir opção de pular para a home.
   - Gravar `localStorage.setItem('experie_lead_submitted', 'true')` após submissão bem-sucedida.
2. Atualizar `src/app/c/[hash]/components/AlreadyCompletedScreen.tsx`:
   - Substituir header pelo padrão `experie guide` em Urbanist lowercase.
   - Atualizar copy: *"Muito obrigado pela sua ajuda para construir o Experie. Suas respostas já estão guardadas com carinho pelo time do Experie."*.
   - Alterar botão inferior para fundo branco e texto preto com ícone de seta (`ArrowRight`).

## Grupo 4 — Banco de Dados e API de Leads
1. Criar migration SQL `supabase/migrations/20261008000000_leads_allow_null_session.sql` permitindo `session_id NULL` e adicionando coluna `source TEXT DEFAULT 'chat'`.
2. Atualizar schema Zod e rota `src/app/api/leads/route.ts` para aceitar `session_id` opcional e `source`.
3. Atualizar repositório `src/repositories/supabase-session-repository.ts` para persistir o novo formato.

## Grupo 5 — Redesenho da Landing Page Institucional
1. Atualizar `src/app/page.tsx`:
   - Preservar redirecionamento automático para `?c=[hash]`.
   - Implementar layout com header oficial `experie guide`.
   - Inserir título *"Descubra novas experiências na sua própria cidade"* e proposta de valor do Experie.
   - Renderizar cards minimalistas de valor.
   - Renderizar card integrado de captura de lead com leitura do `localStorage` (mostrando estado de concluído ou formulário ativo).
   - Card informativo sobre acesso por QR Code de campanha física.
   - Rodapé com `experie guide • São Paulo, Brasil`.

## Grupo 6 — Verificação e Evidências
1. Executar `npm run build` para garantir integridade de compilação TypeScript.
2. Testar jornada completa de chat até a conclusão e envio de lead no Supabase.
3. Testar navegação direta para `/` e sincronização do status de lead entre chat e home.
4. Registrar evidências em `validation.md`.
