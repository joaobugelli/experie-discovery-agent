-- Migração: Adiciona suporte aos módulos de dinâmica de conversa e papel/missão em Researches
-- Permite que cada pesquisa aponte para arquivos modulares específicos em config/dynamics/ e config/roles/

ALTER TABLE researches 
ADD COLUMN IF NOT EXISTS dynamics_ref TEXT NOT NULL DEFAULT 'conversation-dynamics-v1',
ADD COLUMN IF NOT EXISTS role_ref TEXT NOT NULL DEFAULT 'role-discovery-v1';

