# Requirements — Entrada por Áudio & Transcrição

## Objetivo e escopo
Esta funcionalidade implementa o suporte nativo à gravação de áudio no navegador móvel (HTML5 MediaRecorder) com pipeline de transcrição de alta fidelidade via Google Gemini multimodal, além de aprimorar a experiência de entrada de texto no chat com um campo expansível multiline (auto-resize vertical).

O foco é permitir que os respondentes no smartphone compartilhem histórias e relatos sobre suas experiências gastronômicas e hábitos de saída em São Paulo com a naturalidade de uma mensagem de voz, mantendo o controle total da revisão antes do envio e sem onerar a arquitetura com armazenamento permanente de mídia.

---

## Comportamento esperado

### 1. Campo de Mensagem Expansível Multiline (Auto-resize Vertical)
- Substituir o `<input type="text">` atual por um `<textarea>` auto-redimensionável.
- **Crescimento Vertical para Cima:** O campo deve crescer conforme o volume de texto aumenta (mínimo de 1 linha até um teto máximo de aproximadamente 4 a 5 linhas / ~120px-140px).
- **Quebra de Linha Natural:** Quebra de linhas automática (`break-words`, `whitespace-pre-wrap`), eliminando o bug de esticamento horizontal que escondia o início da frase.
- **Scroll Interno:** Ao atingir a altura máxima, ativa rolagem interna suave (`overflow-y-auto`) sem cobrir a tela ou desordenar o layout.
- **Controle de Teclado:**
  - Em desktop: pressionar `Enter` (sem `Shift`) envia a mensagem; `Shift + Enter` adiciona quebra de linha.
  - Em mobile: quebras de linha normais no teclado do sistema e disparo pelo botão azul de envio.
- O redimensionamento automático deve funcionar tanto para digitação manual quanto para textos inseridos pela transcrição de áudio.

### 2. Controle de Gravação no Chat (Click-to-Record)
- **Início:** O usuário clica no botão de microfone (`Mic`) para iniciar a gravação (sem necessidade de pressionar e segurar).
- **Compatibilidade Multiplataforma:** O gravador utiliza a API nativa `MediaRecorder` com seleção automática de codec suportado:
  - Android / Chrome / Firefox: `audio/webm;codecs=opus` (com fallback para `audio/webm`).
  - iOS / Safari: `audio/mp4` ou `audio/aac`.
- **Duração Máxima:** O limite estrito de gravação é de **3 minutos (180 segundos)**. Ao atingir o limite, a gravação é encerrada automaticamente e a transcrição é iniciada.
- **Validação de Duração Mínima:** Gravações com menos de 1 segundo são descartadas imediatamente com aviso amigável ao usuário ("Grave por pelo menos 1 segundo").
- **Tratamento de Permissões:** Caso o usuário negue ou bloqueie o acesso ao microfone no navegador, o sistema exibe um aviso claro orientando a permitir o microfone nas configurações do navegador móvel.

### 3. Estados Visuais da Barra de Input

#### A. Estado Normal (Repouso / Digitação)
- Campo de textarea auto-expansível com placeholder *"Digite sua mensagem..."*.
- Botão de Microfone (`Mic`) posicionado na lateral.
- Botão circular azul (`#4f6bf5`) com ícone de aviãozinho (`Send`), habilitado apenas quando houver texto no campo.

#### B. Estado Gravando (Gravação Ativa)
- A barra de input se transforma no modo de gravação:
  - **Botão de Descarte (Lixeira):** Onde ficava o microfone, exibe o ícone de lata de lixo (`Trash2`) em destaque vermelho/hover. Ao clicar, descarta a gravação imediatamente e restaura o campo original sem transcrever.
  - **Indicador Central:** Ponto vermelho pulsante de gravação ativa acompanhado de cronômetro com tempo decorrido e teto máximo (ex: `00:23 / 03:00`).
  - **Botão de Concluir (Check Verde):** O botão de envio dá lugar a um botão circular verde com ícone de check (`Check`). Ao clicar, a gravação é finalizada e o áudio é enviado para transcrição.

#### C. Estado Transcrevendo
- O cronômetro central dá lugar a um spinner suave de carregamento com a mensagem *"Transcrevendo áudio..."*.
- Todos os botões ficam temporariamente desabilitados até a resposta da API (~1 a 2 segundos).

#### D. Estado Pós-Transcrição (Revisão & Envio)
- O texto transcrito é injetado diretamente no textarea.
- O campo se expande verticalmente para exibir o conteúdo recebido.
- O cursor e o foco são posicionados no texto, e o botão azul de envio (`Send`) volta a ficar ativo para o usuário revisar/ajustar e enviar com um toque.

### 4. Pipeline de Transcrição Serverless (`/api/transcribe`)
- Endpoint POST `/api/transcribe` recebendo o áudio via `multipart/form-data`.
- Validação no backend: presença do arquivo, verificação de tipo mime de áudio suportado e restrição de tamanho máximo de payload (até 4.5 MB).
- Integração com o Google Gemini multimodal via `@google/genai` utilizando o modelo `gemini-3.1-flash-lite` (configurável via `TRANSCRIPTION_MODEL` no `.env`) com prompt de transcrição estrita:
  - Transcrição literal em Português do Brasil.
  - Preservação de termos locais, gírias paulistanas e nomes de bairros/restaurantes.
  - Proibição de inventar, resumir ou adicionar comentários: apenas a transcrição fiel da fala.
- Retorno JSON: `{ text: string }`.
- Se o áudio estiver completamente inaudível ou em silêncio, a API retorna mensagem indicando que não foi possível identificar fala clara.

### 5. Identificação da Origem da Mensagem (`input_type` no Supabase e Langfuse)
- Substituição da coluna `audio_url` pela coluna `input_type TEXT DEFAULT 'text'` na tabela `messages` do Supabase via migration SQL.
- O frontend detecta se o texto enviado teve origem na transcrição de áudio e passa `input_type: 'audio'` na requisição para `/api/chat` (caso contrário, `'text'`).
- A rota `/api/chat` persiste o `input_type` correspondente na tabela `messages` e repassa como metadado no trace do Langfuse para possibilitar filtros e análises de Customer Discovery.

---

## Restrições e decisões arquiteturais
- **Processamento em Memória (Zero Storage):** Os áudios são transmitidos e convertidos diretamente em memória (Buffer/Uint8Array) para o Gemini. Nenhum arquivo binário de áudio é persistido no Supabase Storage ou em disco, eliminando custos de infraestrutura e riscos de privacidade/LGPD.
- **Isolamento da Rota de Chat:** O endpoint `/api/chat` permanece 100% focado no fluxo de texto, streaming e ferramentas do agente. Toda a complexidade de ingestão de áudio fica isolada em `/api/transcribe`.
- **Compatibilidade Mobile:** O cliente deve operar de forma robusta no Safari (iOS) e Chrome (Android), tratando permissões de getUserMedia e liberando trilhas de áudio (`tracks.forEach(track => track.stop())`) ao finalizar ou cancelar.

---

## Fora do escopo
- Síntese de voz de saída (Text-to-Speech / o agente falar com voz sintética).
- Upload ou arquivamento permanente dos áudios brutos em storage ou banco.
- Transcrição contínua em tempo real via WebSockets / streaming live durante a fala.
