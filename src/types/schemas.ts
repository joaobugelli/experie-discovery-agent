import { z } from 'zod';

export const ContactCaptureSchema = z.object({
  enabled: z.boolean(),
  prompt: z.string().min(1, 'O prompt de captura de contato é obrigatório quando habilitado.'),
});

export const OnboardingConfigSchema = z.object({
  title: z.string().min(1, 'Título do onboarding é obrigatório.'),
  description: z.string().min(1, 'Descrição do onboarding é obrigatória.'),
  component_text: z.string().optional(),
  estimated_time: z.string().optional(),
});

export type OnboardingConfig = z.infer<typeof OnboardingConfigSchema>;

export const ResearchSchema = z.object({
  id: z.string().min(1, 'ID da pesquisa é obrigatório.'),
  title: z.string().min(1, 'Título da pesquisa é obrigatório.'),
  hypothesis: z.string().min(1, 'Referência do arquivo de hipótese é obrigatória.'),
  methodology: z.string().min(1, 'Referência do arquivo de metodologia é obrigatória.'),
  persona: z.string().min(1, 'Referência do arquivo de persona é obrigatória.'),
  context: z.string().min(1, 'Referência do arquivo de contexto é obrigatória.'),
  goals: z.string().min(1, 'Referência do arquivo de metas é obrigatória.'),
  dynamics: z.string().default('conversation-dynamics-v1'),
  role: z.string().default('role-discovery-v1'),
  max_turns: z.number().int().positive().default(20),
  show_onboarding: z.boolean().default(true),
  onboarding_config: OnboardingConfigSchema.optional(),
  contact_capture: ContactCaptureSchema,
  active: z.boolean().default(true),
});

export type Research = z.infer<typeof ResearchSchema>;

export const CampaignSchema = z.object({
  id: z.string().optional(),
  hash_code: z.string().min(1, 'Hash code da campanha é obrigatório.'),
  campaign_name: z.string().min(1, 'Nome da campanha é obrigatório.'),
  target_audience_description: z.string().min(1, 'Descrição do público-alvo é obrigatória.'),
  research_id: z.string().min(1, 'ID da pesquisa vinculada é obrigatório.'),
  active: z.boolean().default(true),
});

export type Campaign = z.infer<typeof CampaignSchema>;
