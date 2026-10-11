# Requirements — Desativar Auto-focus do Input no Mobile

## Objetivo e escopo
Eliminar o comportamento indesejado de retenção e forçamento automático do foco (`textarea.focus()`) no campo de digitação do chat em dispositivos móveis/touch. Em smartphones, forçar o foco faz com que o teclado virtual reabra bruscamente ou dê "flickering" e saltos no viewport após o envio da mensagem ou ao término do processamento do agente. 

A solução condiciona o auto-foco para que ocorra exclusivamente em dispositivos desktop / não-touch (`pointer: fine`), além de fechar suavemente o teclado virtual (`blur()`) no momento do envio em dispositivos touch, proporcionando uma experiência de leitura limpa da resposta do agente.

## Comportamento esperado
- **Detecção de Dispositivo Touch/Mobile:**
  - Identificar dispositivos de toque de forma segura para SSR e runtime do navegador (utilizando `window.matchMedia('(pointer: coarse)').matches` ou suporte a touch/maxTouchPoints).
  - Em dispositivos desktop com mouse (`pointer: fine`), manter a retenção e o auto-foco contínuo e ágil.
- **Momento do Envio (Submit da Mensagem):**
  - No mobile / dispositivos touch, ao disparar `handleSendMessage`, invocar imediatamente `textareaRef.current?.blur()`. Isso fecha o teclado virtual nativo suavemente antes da transição de estado de carregamento.
- **Retorno da Resposta do Agente (`isLoading` de `true` para `false`):**
  - Em dispositivos desktop: aplicar `textareaRef.current?.focus()` automaticamente.
  - Em dispositivos móveis / touch: **não** focar o textarea automaticamente. O teclado virtual permanece fechado, permitindo leitura limpa da resposta recebida. O teclado só abre quando o usuário tocar explicitamente no campo.
- **Carga Inicial da Página (Mount do Chat):**
  - Em dispositivos móveis / touch: não aplicar foco inicial automático, preservando a visibilidade da mensagem de boas-vindas do agente sem que o teclado virtual ocupe metade da tela.
  - Em desktop: foco mantido no campo de digitação ao carregar.
- **Pós-Transcrição de Áudio:**
  - Em dispositivos móveis / touch: ao concluir a transcrição de um áudio gravado, preencher o texto no campo de digitação mantendo o teclado virtual fechado, permitindo ao usuário revisar a transcrição e tocar diretamente no botão de envio (ou tocar no texto caso queira editar).
  - Em desktop: focar o textarea para permitir edição imediata via teclado físico.

## Restrições e decisões
- **Next.js & SSR Safety:** A detecção de `window.matchMedia` ou `navigator` deve ocorrer apenas no client-side (dentro de callbacks ou com verificação `typeof window !== 'undefined'`).
- **Nenhuma regressão em Desktop:** Usuários no computador continuam com a experiência rápida de digitação contínua (teclar Enter, aguardar resposta e já continuar digitando sem precisar clicar no campo novamente).
- **Sem bibliotecas externas pesadas:** A detecção deve ser nativa e ultra-leve, sem adicionar dependências desnecessárias.

## Fora do escopo
- Alterações no backend ou rotas de API (`/api/chat`, `/api/transcribe`, `/api/sessions`).
- Modificações nas telas de onboarding, captura de lead ou landing page.
