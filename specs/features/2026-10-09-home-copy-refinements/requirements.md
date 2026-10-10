# Requirements — Refinamento de Conteúdo & Copies da Home

## Objetivo e escopo
Atualizar pontualmente e com precisão os textos da landing page institucional (`/`), refletindo o novo posicionamento de valor do **experie guide** (gastronomia, cultura e lazer com foco social e colaborativo). O design visual, layout responsivo, componentes, fluxo de captura de leads e redirecionamentos para campanhas (`/c/[hash]`) devem ser estritamente preservados.

## Comportamento esperado
- **Hero Section:**
  - Título H1: `Descubra novas experiências na sua própria cidade` (mantido).
  - Subtítulo de apoio: `O experie guide é um guia inteligente e colaborativo que ajuda você a descobrir experiências gastronômicas, culturais e de lazer que combinam com você e a aproveitar mais a sua própria cidade.`
- **Três Pilares de Proposta de Valor:**
  - **Pilar 1:**
    - Ícone: `Sparkles`
    - Título: `Experiências que combinam com você`
    - Descrição: `Descubra lugares que combinam com seu estilo, seu bolso e seu momento, de um encontro a uma saída com amigos.`
  - **Pilar 2:**
    - Ícone: `ShieldCheck`
    - Título: `Recomendações em que você confia`
    - Descrição: `Explore os lugares favoritos dos seus amigos e veja suas recomendações e opiniões para escolher seu próximo rolê.`
  - **Pilar 3:**
    - Ícone: `Share2`
    - Título: `Compartilhe suas descobertas`
    - Descrição: `Conte suas experiências, troque indicações e inspire o próximo rolê de outras pessoas.`
- **Card de Captura de Lead (Acesso Antecipado - `HomeLeadCapture.tsx`):**
  - Título: `Seja um dos primeiros a ter acesso`
  - Descrição: `O experie guide ainda está em construção. Deixe seu contato para saber quando o acesso antecipado estiver disponível.`
  - Botão de envio (CTA): `Quero acesso antecipado` (mantido).
  - Campos de entrada, botões de alternância WhatsApp/E-mail, checkbox de consentimento e feedback de sucesso permanecem funcionais e estilizados exatamente como estão.
- **Card Informativo de Convite Físico / QR Code:**
  - Título/Destaque: `Recebeu um QR code do experie?`
  - Texto de instrução: `Escaneie o código para conversar sobre suas experiências na cidade e ajudar a construir o experie guide.`

## Restrições e decisões
- **Zero alteração de layout ou estilização visual:** Não alterar classes Tailwind, espaçamentos, fontes ou cores. Apenas atualizar as strings literais e os ícones semânticos dos 3 pilares (`Sparkles`, `ShieldCheck`, `Share2`).
- **Manter lógica e contratos existentes:** Nenhuma rota de API (`/api/leads`), schema de banco, props de componentes ou regras de redirecionamento (`?c=[hash]` -> `/c/[hash]`) devem ser modificadas.

## Fora do escopo
- Alterações no fluxo conversacional do agente (`/c/[hash]` ou `/api/chat`).
- Redesenho de componentes visuais da home ou adição de novas seções.
- Alterações em schemas de banco de dados ou tabelas do Supabase.
