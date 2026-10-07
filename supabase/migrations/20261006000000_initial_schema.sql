-- Migração Inicial do Experiê Discovery Agent
-- Define as tabelas para controle de Pesquisas, Campanhas, Sessões, Mensagens, Metas e Leads

-- 1. Tabela de Pesquisas (Researches)
CREATE TABLE IF NOT EXISTS researches (
    id TEXT PRIMARY KEY,
    title TEXT NOT NULL,
    hypothesis_ref TEXT NOT NULL,
    methodology_ref TEXT NOT NULL,
    persona_ref TEXT NOT NULL,
    context_ref TEXT NOT NULL,
    goals_ref TEXT NOT NULL,
    max_turns INTEGER NOT NULL DEFAULT 20,
    show_onboarding BOOLEAN NOT NULL DEFAULT true,
    onboarding_config JSONB,
    contact_capture JSONB NOT NULL,
    active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

-- 2. Tabela de Campanhas / Mídias de Distribuição (Campaigns)
CREATE TABLE IF NOT EXISTS campaigns (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    hash_code TEXT NOT NULL UNIQUE,
    campaign_name TEXT NOT NULL,
    target_audience_description TEXT NOT NULL,
    research_id TEXT NOT NULL REFERENCES researches(id) ON DELETE RESTRICT,
    active BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_campaigns_hash_code ON campaigns(hash_code);
CREATE INDEX IF NOT EXISTS idx_campaigns_research_id ON campaigns(research_id);

-- 3. Tabela de Sessões de Entrevista (Sessions)
CREATE TABLE IF NOT EXISTS sessions (
    session_id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    campaign_id UUID REFERENCES campaigns(id) ON DELETE SET NULL,
    research_id TEXT NOT NULL REFERENCES researches(id) ON DELETE RESTRICT,
    status TEXT NOT NULL CHECK (status IN ('in_progress', 'completed', 'abandoned')) DEFAULT 'in_progress',
    current_turn INTEGER NOT NULL DEFAULT 1,
    interview_summary JSONB,
    metadata JSONB DEFAULT '{}'::jsonb,
    started_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now()),
    completed_at TIMESTAMPTZ
);

CREATE INDEX IF NOT EXISTS idx_sessions_campaign_id ON sessions(campaign_id);
CREATE INDEX IF NOT EXISTS idx_sessions_research_id ON sessions(research_id);
CREATE INDEX IF NOT EXISTS idx_sessions_status ON sessions(status);

-- 4. Tabela de Histórico de Mensagens do Chat (Messages)
CREATE TABLE IF NOT EXISTS messages (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES sessions(session_id) ON DELETE CASCADE,
    role TEXT NOT NULL CHECK (role IN ('user', 'assistant', 'system')),
    content TEXT NOT NULL,
    audio_url TEXT,
    turn_number INTEGER NOT NULL,
    trace_id TEXT, -- ID do Trace gerado no Langfuse para auditoria técnica
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_messages_session_id ON messages(session_id);
CREATE INDEX IF NOT EXISTS idx_messages_trace_id ON messages(trace_id);

-- 5. Tabela de Metas Alcançadas no Mom Test (Session Goals)
CREATE TABLE IF NOT EXISTS session_goals (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES sessions(session_id) ON DELETE CASCADE,
    goal_id TEXT NOT NULL,
    status TEXT NOT NULL CHECK (status IN ('satisfied', 'partially_satisfied', 'failed')),
    evidence TEXT,
    recorded_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_session_goals_session_id ON session_goals(session_id);

-- 6. Tabela de Leads / Contatos Voluntários (Leads)
CREATE TABLE IF NOT EXISTS leads (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    session_id UUID NOT NULL REFERENCES sessions(session_id) ON DELETE CASCADE,
    contact_type TEXT NOT NULL CHECK (contact_type IN ('whatsapp', 'email')),
    contact_value TEXT NOT NULL,
    consent BOOLEAN NOT NULL DEFAULT true,
    created_at TIMESTAMPTZ NOT NULL DEFAULT timezone('utc'::text, now())
);

CREATE INDEX IF NOT EXISTS idx_leads_session_id ON leads(session_id);
