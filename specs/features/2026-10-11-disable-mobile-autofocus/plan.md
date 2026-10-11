# Plan — Desativar Auto-focus do Input no Mobile

## Grupo 1 — Utilitário de Detecção de Dispositivo Touch
1. Criar função utilitária `isTouchDevice()` segura para SSR (verificando `typeof window !== 'undefined'`, `window.matchMedia('(pointer: coarse)').matches` e `'ontouchstart' in window || navigator.maxTouchPoints > 0`).
2. Centralizar esse utilitário em `src/lib/device.ts` (ou diretamente em módulo utilitário reaproveitável do client).

## Grupo 2 — Integração e Controle de Foco no ChatContainer
1. Em `src/app/c/[hash]/components/ChatContainer.tsx`:
   - Importar e utilizar `isTouchDevice()`.
   - No `handleSendMessage`: caso seja dispositivo touch (`isTouchDevice()`), chamar `textareaRef.current?.blur()` imediatamente ao enviar a mensagem.
   - No `useEffect` de foco automático pós-carregamento (`isLoading`, `isCompleted`, `isTranscribing`): condicionar a execução de `textareaRef.current?.focus()` apenas quando `!isTouchDevice()`.
   - Na conclusão da transcrição de áudio (`processAudioBlob`): condicionar o foco via `setTimeout` apenas quando `!isTouchDevice()`.

## Grupo 3 — Verificação Técnica e Validação
1. Executar suite de testes automatizados (`npm test`).
2. Adicionar teste unitário cobrindo o utilitário `isTouchDevice` para diferentes cenários de touch vs. fine pointer.
3. Executar typecheck e build (`npm run build`).
4. Realizar validação funcional no navegador emulando mobile/touch vs desktop.
5. Atualizar o roadmap (`specs/roadmap.md`) e o backlog (`specs/backlog.md`).
