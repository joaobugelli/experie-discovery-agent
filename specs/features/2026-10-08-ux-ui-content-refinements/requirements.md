# Requirements — Melhorias e Correções na UX, UI e Conteúdo

## Objetivo e escopo
Esta feature realiza um ciclo de refinamento estético, comportamental e funcional na jornada do usuário no **Experie Discovery Agent**. O foco é eliminar duplicidades no diálogo conversacional, aprimorar a usabilidade e transparência do input de texto no chat, redesenhar o card de coleta de leads com controles de consentimento assertivos e sincronização via localStorage, e elevar a apresentação da landing page institucional (`/`).

---

## Comportamento esperado

### 1. Desacoplamento do Encerramento (Prompt vs. UI)
- O agente conversacional NUNCA deve solicitar e-mail ou WhatsApp no corpo das mensagens de chat.
- Ao atingir as metas investigativas ou o limite de turnos, o agente deve se despedir agradecendo sinceramente pela conversa e pelos insights sobre as experiências e saídas pela cidade de São Paulo.
- Logo em seguida, o agente aciona a tool `conclude_interview`.
- A interface detecta o status de conclusão e exibe o componente `InterviewCompletedCard` de forma isolada e limpa.

### 2. Auto-foco Contínuo & Disclaimer no Chat
- Ao submeter uma mensagem no chat, o campo de texto é temporariamente desabilitado enquanto o streaming/resposta ocorre.
- Imediatamente após o recebimento da resposta e retorno ao estado interativo, o cursor deve ser re-focado automaticamente no campo de digitação, permitindo ao respondente continuar digitando sem precisar clicar novamente no input.
- Exibir abaixo do input, em fonte discreta e sutil (`text-[10px] text-zinc-500`), o disclaimer de transparência:
  > *"Bate-papo de discovery de produto. Suas percepções nos ajudam a construir o Experie."*
- Ao concluir a conversa, o rodapé exibe:
  > *"Esta conversa foi concluída. Obrigado por nos ajudar a construir o Experie!"* (sem acento).

### 3. Refinamento do Card de Contato (`InterviewCompletedCard.tsx`)
- Título: *"Muito obrigado pelo bate-papo!"*.
- Sem ícone de coração e sem o termo "beta tester".
- Texto de apoio: *"Se você quiser ter acesso antecipado ao Experie e ser um dos primeiros a descobrir novas experiências na cidade, deixe seu contato abaixo:"*.
- Manter alternância suave entre WhatsApp e E-mail.
- Checkbox de consentimento desmarcado por padrão: *"Aceito receber novidades e convites para ter acesso antecipado ao Experie."* (sem acento).
- Botão "Enviar":
  - Posicionado abaixo do campo e do checkbox, em largura total (`w-full`).
  - Desativado (cinza `bg-zinc-800 text-zinc-500 cursor-not-allowed`) enquanto o campo estiver vazio ou o checkbox estiver desmarcado.
  - Quando habilitado, visual de destaque com fundo branco e texto em preto (`bg-white text-black font-semibold`).
  - Apenas texto *"Enviar"*, sem ícone.
- Opção secundária sutil para pular a captura de contato e conhecer o Experie.
- Gravação de `localStorage.setItem('experie_lead_submitted', 'true')` para sincronizar o status com a Home Institucional.

### 4. Refinamento da Tela Pós-Conclusão (`AlreadyCompletedScreen.tsx`)
- Header padronizado com o branding oficial: tipografia `font-urbanist` em caixa baixa (`experie guide`), sem o ícone roxo de bússola.
- Manter o check verde de confirmação e título *"Você já participou desta conversa!"*.
- Texto explicativo atualizado: *"Muito obrigado pela sua ajuda para construir o Experie. Suas respostas já estão guardadas com carinho pelo time do Experie."*.
- Botão inferior com fundo branco e texto preto com ícone de seta (`ArrowRight`), direcionando para `/`.

### 5. Home Institucional (`src/app/page.tsx`) & Captura Sincronizada
- Mantém o redirecionamento automático quando chamada com `?c=[hash]` para `/c/[hash]`.
- Quando acessada diretamente sem campanha:
  - Header oficial com `experie guide` em Urbanist.
  - Título principal: *"Descubra novas experiências na sua própria cidade"*.
  - Subtítulo: *"O Experie é um guia inteligente e colaborativo, feito para quem quer descobrir experiências gastronômicas e culturais fora do óbvio pela cidade."*.
  - Cards minimalistas com os pilares de proposta de valor do Experie.
  - Card integrado de captura de lead:
    - Se o usuário já enviou o contato (via chat ou na própria home, verificado no `localStorage`), exibe mensagem de sucesso com check verde: *"Obrigado por ter participado! Em breve entraremos em contato com novidades."*.
    - Se ainda não enviou, disponibiliza o formulário de cadastro para acesso antecipado.
  - Bloco informativo: *"Recebeu um convite físico ou QR Code? Acesse pelo link exclusivo da sua campanha para participar do nosso discovery."*.
  - Rodapé: `experie guide • São Paulo, Brasil`.

### 6. Banco de Dados (`leads`)
- Criar migration para permitir `session_id NULL` e adicionar coluna `source` (`'chat' | 'home'`), permitindo cadastros voluntários tanto pós-chat quanto direto da home page.

---

## Restrições e decisões
- Nenhuma menção a "Experiê" com acento no produto voltado ao usuário final; unificar como **Experie**.
- Stack consistente com Tailwind CSS, React 19 / Next.js 15 App Router e TypeScript strict.

---

## Fora do escopo
- Gravação de áudio no navegador (reservado para a Fase 5).
- Painel de administração ou login de usuários.
