# Experiê Discovery Agent 🧭

Agente conversacional autônomo de **Customer Discovery** guiado pela metodologia **The Mom Test**, projetado para investigar comportamentos reais, hábitos e atritos na tomada de decisão sobre gastronomia, cultura e lazer em São Paulo.

Desenvolvido com foco **Mobile-First**, permitindo acesso instantâneo via **QR Code ou link**, suporte multimodal a **áudio com transcrição em tempo real** e persistência estruturada com observabilidade de IA.

---

## 💡 Proposta de Valor & Metodologia

Métodos tradicionais de discovery (formulários frios ou entrevistas manuais) costumam sofrer com o *viés da cortesia*: as pessoas mentem ou são excessivamente gentis ao opinar sobre ideias futuras.

O **Experiê Discovery Agent** resolve isso aplicando rigorosamente os princípios do *The Mom Test*:
- **Fatos passados concretos:** Investiga como o usuário tomou decisões recentes (onde foi, como escolheu, o que deu errado) em vez de validar hipóteses teóricas.
- **Pacing dinâmico:** Conduz a conversa em um número equilibrado de turnos (~3 minutos), adaptando o fluxo de forma acolhedora no tom de voz urbano da marca Experiê.
- **Encerramento autônomo & Lead capture:** Conclui a entrevista ao cumprir as metas investigativas e oferece um card amigável para captura voluntária de contato (WhatsApp ou e-mail com consentimento).

---

## 🛠️ Tech Stack & Arquitetura

| Camada | Tecnologia | Descrição |
|---|---|---|
| **Framework Fullstack** | **Next.js 16 (App Router)** | Interface mobile-first e rotas de API serverless em TypeScript strict. |
| **Inteligência Artificial** | **Google Gemini (`gemini-3.1-flash-lite`)** | Orquestração conversacional, tool calling e transcrição multimodal de áudio. |
| **Gravação de Áudio** | **HTML5 MediaRecorder API** | Gravação client-side nativa (WebM/MP4) com auto-resize e controles intuitivos. |
| **Banco de Dados** | **Supabase (PostgreSQL)** | Armazenamento relacional de pesquisas, campanhas, sessões, mensagens e leads. |
| **Observabilidade de LLM** | **Langfuse** | Tracing por sessão, métricas de tokens, latência e custos por campanha. |
| **Estilização** | **Tailwind CSS + Lucide Icons** | Design minimalista, responsivo e adaptado para telas de smartphones. |

---

## 🚀 Como Executar Localmente

### 1. Pré-requisitos
- Node.js 20+
- Chaves de API do [Google AI Studio](https://aistudio.google.com/), [Supabase](https://supabase.com/) e [Langfuse](https://cloud.langfuse.com/).

### 2. Instalação
Clone o repositório e instale as dependências:
```bash
git clone https://github.com/SEU_USUARIO/experie-discovery-agent.git
cd experie-discovery-agent
npm install
```

### 3. Variáveis de Ambiente
Crie um arquivo `.env` na raiz baseado no `.env.example`:
```env
GEMINI_API_KEY=sua_chave_gemini
GEMINI_MODEL=gemini-3.1-flash-lite

SUPABASE_URL=https://seu-projeto.supabase.co
SUPABASE_ANON_KEY=sua_anon_key
SUPABASE_SERVICE_ROLE_KEY=sua_service_role_key

LANGFUSE_PUBLIC_KEY=pk-lf-...
LANGFUSE_SECRET_KEY=sk-lf-...
LANGFUSE_BASE_URL=https://cloud.langfuse.com
```

### 4. Popular o Banco de Dados (Seed)
Execute o seed para carregar as pesquisas calibradas e as campanhas ativas (incluindo a campanha de produção `k8m2p9x4`):
```bash
npm run db:seed
```

### 5. Iniciar o Servidor de Desenvolvimento
```bash
npm run dev
```
Acesse no navegador:
- **Home Institucional:** `http://localhost:3000/`
- **Campanha de Produção:** `http://localhost:3000/c/k8m2p9x4`
- **Campanha Demo:** `http://localhost:3000/c/demo-test-v2`

---

## 🧪 Testes e Qualidade de Código

O projeto conta com suíte automatizada de testes cobrindo compilador de prompts, repositórios, APIs de transcrição e chat, além de tratamento de edge cases.

```bash
# Executar suíte de testes com Vitest
npm test

# Checagem estática de tipos
npm run typecheck

# Build de produção do Next.js
npm run build
```

---

## 📂 Estrutura do Repositório

```text
├── config/                 # Manifestos modulares de pesquisas, metodologias e campanhas
│   ├── campaigns/          # Mapeamento de URLs opacas (ex: k8m2p9x4.json)
│   ├── goals/              # Metas investigativas do The Mom Test
│   ├── methodologies/      # Regras estritas de condução
│   ├── personas/           # Tom de voz da marca Experiê
│   └── researches/         # Schemas e manifestos de discovery
├── scripts/                # Scripts utilitários de seed, conexão e testes E2E
├── src/
│   ├── app/                # Rotas do Next.js (App Router, APIs e interface do chat)
│   ├── hooks/              # Hooks React (useAudioRecorder)
│   ├── repositories/       # Abstração de persistência (Supabase e local)
│   ├── services/           # Orquestração do chat, compilador de prompts e telemetria
│   └── types/              # Schemas e tipagens Zod / TypeScript
├── supabase/migrations/    # Migrations SQL de estrutura do banco de dados
└── tests/                  # Testes unitários e de integração (Vitest)
```

---

## 📄 Licença

Propriedade do projeto **Experiê**. Todos os direitos reservados.
