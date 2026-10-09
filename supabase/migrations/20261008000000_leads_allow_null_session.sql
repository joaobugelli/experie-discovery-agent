-- Migration: Permitir session_id nulo e adicionar coluna source na tabela leads
-- Data: 2026-10-08

ALTER TABLE leads ALTER COLUMN session_id DROP NOT NULL;

ALTER TABLE leads ADD COLUMN IF NOT EXISTS source TEXT DEFAULT 'chat';

CREATE INDEX IF NOT EXISTS idx_leads_source ON leads(source);
