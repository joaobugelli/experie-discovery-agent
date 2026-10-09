# Validation — Entrada por Áudio & Transcrição

## Verificações técnicas
- [x] **Typecheck & Build:** `npm run build` executa sem erros de compilação ou de tipos TypeScript.
- [x] **Linting / Typecheck:** `npm run typecheck` passa sem erros de tipagem estrita.
- [x] **Testes Automatizados:** Testes unitários cobrindo o endpoint `/api/transcribe`:
  - Retorno `400` se nenhum arquivo de áudio for enviado.
  - Retorno `400` se o tipo do arquivo for incompatível ou se exceder 4.5 MB.
  - Retorno `200` com `{ text: "..." }` quando o áudio for processado com sucesso pelo modelo.
  - Retorno de erro amigável se o serviço de IA falhar.
- [x] **Testes de Utilitários de Áudio:** Testes de `audio-utils.ts` validando formatação de tempo e validação de duração mínima/máxima.

## Critérios funcionais

### 1. Campo de Mensagem Expansível (Textarea)
- [x] **Digitação Normal:** O textarea inicia em 1 linha e cresce verticalmente para cima conforme novas linhas ou textos longos são digitados.
- [x] **Teto Máximo & Scroll:** Ao ultrapassar a altura máxima (~120px-140px), o campo para de crescer e exibe rolagem interna vertical (`overflow-y-auto`).
- [x] **Quebra de Palavras:** O texto quebra em múltiplas linhas sem esticar a barra horizontalmente nem cortar o início do texto.
- [x] **Atalhos de Teclado:** Pressionar `Enter` envia a mensagem; `Shift + Enter` quebra a linha sem enviar.
- [x] **Auto-foco:** O foco permanece no campo após enviar mensagens manuais ou transcritas.

### 2. Ciclo de Gravação de Áudio
- [x] **Iniciar Gravação:** Clicar no ícone de microfone solicita permissão ao navegador (se não concedida) e inicia a gravação com contador em tempo real (`00:01 / 03:00`).
- [x] **Cancelar Gravação:** Clicar no ícone de lixeira vermelha cancela a gravação, descarta o áudio, interrompe as faixas do microfone e restaura o input original limpo.
- [x] **Duração Mínima:** Tentar concluir com menos de 1 segundo exibe alerta ("Grave por pelo menos 1 segundo") e descarta a gravação.
- [x] **Duração Máxima:** Ao atingir 3 minutos (03:00), a gravação para automaticamente e despacha para transcrição.
- [x] **Tratamento de Permissão:** Negar a permissão de microfone no navegador exibe aviso amigável orientando o usuário.

### 3. Pipeline de Transcrição & Preenchimento do Input
- [x] **Concluir Gravação:** Clicar no check verde encerra a gravação e entra no estado *"Transcrevendo áudio..."* com spinner.
- [x] **Injeção no Campo:** A transcrição retornada pelo Gemini preenche o textarea automaticamente.
- [x] **Auto-resize com Áudio:** O textarea se ajusta na altura para acomodar todo o texto transcrito.
- [x] **Revisão e Envio:** O botão azul de envio fica ativo, permitindo ao respondente ler, editar se quiser e enviar normalmente para o agente.

### 4. Rastreabilidade de Origem (`input_type`)
- [x] Mensagens enviadas a partir de transcrição de áudio gravam `input_type = 'audio'`.
- [x] Mensagens digitadas normalmente gravam `input_type = 'text'`.
- [x] Substituição de `audio_url` por `input_type` na tabela `messages` via migration SQL.

## Revisão humana
- [x] **Experiência Mobile:** Validado com sucesso pelo usuário em smartphone/navegador móvel.
- [x] **Feedback Sonoro / Visual:** Indicador visual de gravação e cronômetro aprovados.
- [x] **Fidelidade de Transcrição:** Transcrição precisa do modelo Gemini com preenchimento natural no textarea aprovada pelo usuário.

## Evidências
- **Typecheck:** `npm run typecheck` executado com 0 erros.
- **Testes Unitários:** 40/40 testes passando no Vitest (`npm test`):
  - `tests/audio-utils.test.ts` (9 testes)
  - `tests/transcribe-api.test.ts` (5 testes)
  - Demais suítes de regressão (26 testes)
- **Compilação de Produção:** `npm run build` gerou com sucesso as rotas estáticas e dinâmicas, incluindo a rota serverless `/api/transcribe`.
- **Validação de Usuário:** Interface do chat e pipeline de transcrição testados e aprovados pelo usuário com feedback de excelente experiência.
