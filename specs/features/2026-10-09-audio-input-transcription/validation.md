# Validation — Entrada por Áudio & Transcrição

## Verificações técnicas
- [ ] **Typecheck & Build:** `npm run build` executa sem erros de compilação ou de tipos TypeScript.
- [ ] **Linting:** `npm run lint` passa sem avisos ou erros.
- [ ] **Testes Automatizados:** Testes unitários cobrindo o endpoint `/api/transcribe`:
  - Retorno `400` se nenhum arquivo de áudio for enviado.
  - Retorno `400` se o tipo do arquivo for incompatível ou se exceder 4.5 MB.
  - Retorno `200` com `{ text: "..." }` quando o áudio for processado com sucesso pelo modelo.
  - Retorno de erro amigável se o serviço de IA falhar.

## Critérios funcionais

### 1. Campo de Mensagem Expansível (Textarea)
- [ ] **Digitação Normal:** O textarea inicia em 1 linha e cresce verticalmente para cima conforme novas linhas ou textos longos são digitados.
- [ ] **Teto Máximo & Scroll:** Ao ultrapassar a altura máxima (~120px-140px), o campo para de crescer e exibe rolagem interna vertical (`overflow-y-auto`).
- [ ] **Quebra de Palavras:** O texto quebra em múltiplas linhas sem esticar a barra horizontalmente nem cortar o início do texto.
- [ ] **Atalhos de Teclado:** Pressionar `Enter` envia a mensagem; `Shift + Enter` quebra a linha sem enviar.
- [ ] **Auto-foco:** O foco permanece no campo após enviar mensagens manuais ou transcritas.

### 2. Ciclo de Gravação de Áudio
- [ ] **Iniciar Gravação:** Clicar no ícone de microfone solicita permissão ao navegador (se não concedida) e inicia a gravação com contador em tempo real (`00:01 / 03:00`).
- [ ] **Cancelar Gravação:** Clicar no ícone de lixeira vermelha cancela a gravação, descarta o áudio, interrompe as faixas do microfone e restaura o input original limpo.
- [ ] **Duração Mínima:** Tentar concluir com menos de 1 segundo exibe alerta ("Grave por pelo menos 1 segundo") e descarta a gravação.
- [ ] **Duração Máxima:** Ao atingir 3 minutos (03:00), a gravação para automaticamente e despacha para transcrição.
- [ ] **Tratamento de Permissão:** Negar a permissão de microfone no navegador exibe aviso amigável orientando o usuário.

### 3. Pipeline de Transcrição & Preenchimento do Input
- [ ] **Concluir Gravação:** Clicar no check verde encerra a gravação e entra no estado *"Transcrevendo áudio..."* com spinner.
- [ ] **Injeção no Campo:** A transcrição retornada pelo Gemini preenche o textarea automaticamente.
- [ ] **Auto-resize com Áudio:** O textarea se ajusta na altura para acomodar todo o texto transcrito.
- [ ] **Revisão e Envio:** O botão azul de envio fica ativo, permitindo ao respondente ler, editar se quiser e enviar normalmente para o agente.

## Revisão humana
- [ ] **Experiência Mobile:** Validar em smartphone real ou modo responsivo móvel do DevTools (dimensões de iPhone e Android).
- [ ] **Feedback Sonoro / Visual:** Indicador visual de gravação ativo (ponto vermelho pulsante) claro e perceptível.
- [ ] **Fidelidade de Transcrição:** Falar termos e nomes paulistanos comuns (ex: Pinheiros, Augusta, delivery, pastel de feira) e atestar a qualidade e precisão do texto gerado pelo Gemini.

## Evidências
Registrar comandos executados, resultados de testes e capturas de tela/logs antes do merge da branch.
