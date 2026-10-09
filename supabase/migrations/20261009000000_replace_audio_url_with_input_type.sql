-- Migration: Substitui a coluna audio_url por input_type na tabela messages
-- Identifica se a mensagem do usuário foi originada via texto ou transcrição de áudio ('text' | 'audio')

DO $$
BEGIN
  IF EXISTS (
    SELECT 1 FROM information_schema.columns 
    WHERE table_name = 'messages' AND column_name = 'audio_url'
  ) THEN
    ALTER TABLE messages RENAME COLUMN audio_url TO input_type;
  ELSE
    ALTER TABLE messages ADD COLUMN IF NOT EXISTS input_type TEXT;
  END IF;
END $$;

ALTER TABLE messages ALTER COLUMN input_type SET DEFAULT 'text';
UPDATE messages SET input_type = 'text' WHERE input_type IS NULL;
