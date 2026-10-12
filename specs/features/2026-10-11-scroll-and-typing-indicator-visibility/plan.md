# Plan — Ajuste de Scroll e Visibilidade do Indicador de Loading/Digitando

## Grupo 1 — Estrutura e Referência do Container de Scroll
1. Adicionar `chatContainerRef` apontando para o elemento `<main>` em `ChatContainer.tsx` para permitir controle de rolagem direto no container (`scrollTop` / `scrollHeight`).
2. Ajustar a propriedade `scroll-behavior` e o padding inferior da área de mensagens (`pb-10` ou `pb-12`), garantindo espaço de respiro visual acima do footer.
3. Adicionar classe `scroll-mb-4` ou espaçador dedicado junto a `messagesEndRef` para garantir margem de visibilidade.

## Grupo 2 — Implementação do Auto-Scroll Robusto e Multi-fase
1. Refatorar a função `scrollToBottom`:
   - Utilizar rolagem suave combinada (`block: 'end'` em `scrollIntoView` e `scrollTo({ top: scrollHeight, behavior: 'smooth' })` no container).
   - Implementar estratégia com re-disparo temporizado (após 100ms e 250ms) para reacomodar o scroll após o recolhimento do teclado virtual e a estabilização do DOM.
2. Acionar `scrollToBottom` em pontos-chave do fluxo:
   - Ao iniciar o estado de envio/loading (`setIsLoading(true)`).
   - Ao receber a resposta da API do assistente.
   - Ao transcrever áudio ou alterar mensagens.

## Grupo 3 — Verificação e Evidências
1. Executar testes de build, lint e typecheck:
   - `npm run lint`
   - `npm run typecheck`
   - `npm run test`
   - `npm run build`
2. Testar e validar a experiência funcional de scroll no navegador (desktop e emulação mobile):
   - Envio de mensagem curta.
   - Envio de mensagem longa com textarea expandido.
   - Envio via áudio transcrito.
   - Chegada da resposta do assistente.
3. Registrar evidências no arquivo `validation.md` e atualizar o status no roadmap.
