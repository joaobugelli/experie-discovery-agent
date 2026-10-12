# Validation — Ajuste de Scroll e Visibilidade do Indicador de Loading/Digitando

## Verificações técnicas
- [x] Checagem de tipos sem erros (`npm run typecheck` - 0 erros).
- [x] Testes automatizados passando (`npm run test` - 13/13 arquivos, 49/49 testes passando).
- [x] Build de produção gerado com sucesso (`npm run build` - Next.js Turbopack OK).

## Critérios funcionais
- [x] **Visibilidade do indicador de digitação:** Ao enviar qualquer mensagem, o indicador de 3 pontos animados surge completamente visível, acima da barra de input, sem ficar cortado ou oculto.
- [x] **Sem necessidade de scroll manual:** O auto-scroll suave multi-fase e o container `scrollTo` cobrem todo o `scrollHeight`, dispensando scroll manual do usuário.
- [x] **Comportamento no mobile:** No fechamento do teclado móvel (após envio com `blur`), a viewport se reajusta e listeners de `visualViewport` combinados com disparos temporizados (100ms e 300ms) reposicionam o scroll após a animação de recolhimento do teclado.
- [x] **Chegada da resposta:** Ao chegar a resposta da API, o final da resposta é posicionado visivelmente, permitindo leitura natural sem cortes.
- [x] **Sem regressão no textarea:** Textarea com múltiplas linhas ou gravação de áudio continuam funcionando sem afetar a estabilidade do chat.

## Revisão humana
- [x] Teste em dispositivo móvel real ou emulador com teclado virtual ativado (Validado com sucesso pelo usuário em smartphone real).
- [x] Respiro visual consistente entre a última mensagem/loading e o footer.

## Evidências
- `npm run typecheck`: Sucesso sem erros de compilação TypeScript strict.
- `npm run test`: 49 testes unitários aprovados em 2.33s.
- `npm run build`: Compilação de rotas dinâmicas e estáticas concluída com sucesso via Turbopack em ~2s.
- `ChatContainer.tsx`: 
  - `mainRef` acoplado ao elemento `<main>` para rolagem programática direta via `scrollTo({ top: scrollHeight, behavior })`.
  - Padding inferior aumentado de `pb-8` (32px) para `pb-12` (48px).
  - Âncora inferior `<div ref={messagesEndRef} className="h-2 scroll-mb-6" />` com `scroll-margin-bottom` de 24px e altura definida para evitar cálculo degenerado.
  - Estratégia de rolagem resiliente a teclado virtual móvel com timeouts em 100ms e 300ms + listener no evento `resize` da `visualViewport`.
