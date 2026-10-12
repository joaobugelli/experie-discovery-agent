# Requirements — Ajuste de Scroll e Visibilidade do Indicador de Loading/Digitando

## Objetivo e escopo
Resolver o problema de visibilidade parcial do indicador de digitação (*typing indicator* / 3 pontinhos animados) e das mensagens no chat. Atualmente, ao enviar uma mensagem (especialmente em dispositivos móveis), o indicador de digitação fica parcialmente encoberto atrás da barra fixa inferior de input/footer, embora o container possua scroll suficiente para revelá-lo completamente quando rolado manualmente pelo usuário.

O objetivo é garantir que o auto-scroll role o container até o final de forma confiável e robusta em todos os cenários (desktop, mobile com teclado virtual fechando, variações de altura do textarea e transições de estado), mantendo o indicador e novas mensagens com folga visual confortável acima da barra de input.

## Comportamento esperado
- **Rolagem automática completa após envio:** Ao enviar uma mensagem de texto ou áudio, a área de mensagens deve rolar suavemente até o final, deixando o indicador de "digitando..." totalmente visível e com folga visual acima do footer.
- **Resiliência a redimensionamento e fechamento de teclado no mobile:** Quando o teclado virtual fecha após o envio (`blur`), o auto-scroll deve considerar a nova altura da viewport e garantir que o final da conversa permaneça visível sem ser interrompido ou truncado pela transição do teclado.
- **Espaçamento e folga adequados:** A área de rolagem deve manter um padding/espaçador inferior que garanta que tanto o indicador quanto a última mensagem nunca fiquem colados ou encobertos pelo efeito de blur do footer.
- **Chegada da resposta do assistente:** Quando a resposta do assistente chega e substitui o indicador de loading, o auto-scroll deve novamente posicionar o final da resposta com folga visível.

## Restrições e decisões
- **Causa raiz identificada:** O auto-scroll disparado via `scrollIntoView({ behavior: 'smooth' })` no momento imediato do `useEffect` calcula a posição de rolagem antes do fechamento completo do teclado virtual e antes da estabilização da altura do textarea/DOM, fazendo a animação parar antes do fim real do container.
- **Solução técnica:**
  1. Utilizar rolagem programática direta no container (`mainRef.current.scrollTop = mainRef.current.scrollHeight` / `scrollTo`) combinada com `messagesEndRef.current?.scrollIntoView({ behavior: 'smooth', block: 'end' })`.
  2. Executar o scroll imediatamente e também após um breve atraso (`requestAnimationFrame` / `setTimeout` de ~100ms e ~250ms) para compensar a animação de recolhimento do teclado móvel e recalcular a altura correta do container.
  3. Calibrar o espaçamento inferior da lista de mensagens (`pb-10` a `pb-12` ou espaçador dedicado) para oferecer respiro visual consistente sem distanciar excessivamente o conteúdo.
- Manter total conformidade com `specs/tech-stack.md` (Next.js 15 App Router, React 19, Tailwind CSS, TypeScript strict).

## Fora do escopo
- Alterações em prompts, modelos de IA ou rotas de API (`/api/chat`, `/api/transcribe`).
- Redesenho visual do footer, dos botões de envio ou da gravação de áudio.
- Alterações no comportamento do card de conclusão (`InterviewCompletedCard`).
