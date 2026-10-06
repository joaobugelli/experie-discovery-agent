import { z } from 'zod';

export const ContactCaptureSchema = z.object({
  enabled: z.boolean(),
  prompt: z.string().min(1, 'O prompt de captura de contato é obrigatório quando habilitado.'),
});

export const ResearchSchema = z.object({
  id: z.string().min(1, 'ID da pesquisa é obrigatório.'),
  title: z.string().min(1, 'Título da pesquisa é obrigatório.'),
  hypothesis: z.string().min(1, 'Referência do arquivo de hipótese é obrigatória.'),
  methodology: z.string().min(1, 'Referência do arquivo de metodologia é obrigatória.'),
  persona: z.string().min(1, 'Referência do arquivo de persona é obrigatória.'),
  context: z.string().min(1, 'Referência do arquivo de contexto é obrigatória.'),
  goals: z.string().min(1, 'Referência do arquivo de metas é obrigatória.'),
  max_turns: z.number().int().positive().default(20),
  contact_capture: ContactCaptureSchema,
});

export type Research = z.infer<typeof ResearchSchema>;

export const CampaignSchema = z.object({
  hash_code: z.string().min(1, 'Hash code da campanha é obrigatório.'),
  campaign_name: z.string().min(1, 'Nome da campanha é obrigatório.'),
  target_audience_description: z.string().min(1, 'Descrição do público-alvo é obrigatória.'),
  research_id: z.string().min(1, 'ID da pesquisa vinculada é obrigatório.'),
  show_onboarding: z.boolean().default(true),
  active: z.boolean().default(true),
});

export type Campaign = z.infer<typeof CampaignSchema>;
