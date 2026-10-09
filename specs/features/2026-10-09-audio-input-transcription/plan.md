# Plan — Entrada por Áudio & Transcrição

## Grupo 1 — Backend & Pipeline de Transcrição (`/api/transcribe`)
1. Instalar `@google/genai` e implementar o serviço de transcrição (`src/services/transcription-service.ts`) utilizando o SDK `@google/genai` com o modelo `gemini-3.1-flash-lite` (configurável via `TRANSCRIPTION_MODEL`):
   - Configurar prompt de transcrição estrita em Português do Brasil (sem resumos, interpretações ou notas).
   - Suporte aos mimetypes: `audio/webm`, `audio/mp4`, `audio/m4a`, `audio/aac`, `audio/wav`, `audio/ogg`.
2. Criar a rota de API `src/app/api/transcribe/route.ts`:
   - Extrair o arquivo de áudio de `formData`.
   - Validar presença do arquivo, tipo mime e teto de tamanho (máximo 4.5 MB).
   - Converter o arquivo para Buffer/base64 e despachar para o modelo Gemini via `transcription-service.ts`.
   - Retornar `{ text: string }` em caso de sucesso ou erro amigável (`400` para áudio inválido/vazio, `500` para falha de IA).
3. Criar testes unitários para a rota/serviço de transcrição cobrindo sucesso, validações e erros.

## Grupo 2 — Hook de Gravação de Áudio Client (MediaRecorder)
1. Criar o hook reutilizável `src/hooks/useAudioRecorder.ts`:
   - Gerenciar ciclo de vida: permissões de microfone (`navigator.mediaDevices.getUserMedia`), início, pausa, parada e cancelamento.
   - Detecção dinâmica do formato suportado no navegador (`audio/webm;codecs=opus` no Chrome/Firefox, `audio/mp4` no Safari/iOS).
   - Cronômetro em tempo real com teto de 180 segundos (03:00) e auto-stop.
   - Coleta e agregação de chunks de áudio gerando o `Blob` final.
   - Limpeza estrita de tracks de áudio (`track.stop()`) ao encerrar ou descartar.
   - Tratamento de exceções (permissão negada, navegador sem suporte a microfone).

## Grupo 3 — Interface de Chat & Auto-resize Vertical
1. Implementar o componente de textarea auto-expansível em `src/app/c/[hash]/components/ChatContainer.tsx`:
   - Substituir o `<input type="text">` por `<textarea>`.
   - Auto-ajuste de altura dinâmica via `scrollHeight` (mínimo de 1 linha até ~120px-140px).
   - Ativação de `overflow-y-auto` quando exceder a altura limite.
   - Suporte a `Enter` (envio) e `Shift + Enter` (quebra de linha) no desktop.
   - Manter comportamento de auto-foco após submissão de mensagens.
2. Integrar os estados visuais na barra de input do `ChatContainer.tsx`:
   - **Estado Repouso:** textarea expansível + botão `Mic` + botão azul `Send`.
   - **Estado Gravando:** botão `Trash2` (vermelho) para descarte + cronômetro pulsante (`00:xx / 03:00`) + botão `Check` (verde) para concluir.
   - **Estado Transcrevendo:** spinner animado + label *"Transcrevendo áudio..."*.
   - **Estado Pós-Transcrição:** injeção do texto transcrito no textarea com expansão automática, foco e botão azul pronto para envio.
3. Tratamento de mensagens de aviso (toasts ou avisos discretos para microfone bloqueado ou áudio menor que 1s).

## Grupo 4 — Verificação e Evidências
1. Executar os critérios de `validation.md`:
   - Validação de tipos (`npm run build`).
   - Linting e formatação sem erros.
   - Testes automatizados rodando com sucesso.
2. Teste funcional de gravação de áudio no Chrome (WebM) e simulação Safari (MP4).
3. Teste funcional de expansão vertical na digitação manual e no preenchimento de transcrição.
4. Registrar evidências e preparar para revisão e merge.
