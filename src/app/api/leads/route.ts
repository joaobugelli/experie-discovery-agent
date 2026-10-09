import { createClient } from '@supabase/supabase-js';
import { z } from 'zod';
import { SupabaseSessionRepository } from '@/repositories/supabase-session-repository';

const SaveLeadPayloadSchema = z.object({
  session_id: z.string().uuid('ID de sessão inválido.').nullable().optional(),
  contact_type: z.enum(['whatsapp', 'email']),
  contact_value: z.string().min(3, 'Contato não pode ser vazio.'),
  consent: z.boolean().refine((val) => val === true, {
    message: 'É necessário conceder o consentimento para prosseguir.',
  }),
  source: z.enum(['chat', 'home']).default('chat'),
});

export async function POST(request: Request): Promise<Response> {
  try {
    const supabaseUrl = process.env.SUPABASE_URL;
    const supabaseKey = process.env.SUPABASE_SERVICE_ROLE_KEY || process.env.SUPABASE_ANON_KEY;

    if (!supabaseUrl || !supabaseKey) {
      return Response.json(
        { success: false, error: 'Configuração do Supabase ausente no servidor.' },
        { status: 500 }
      );
    }

    const body = await request.json();
    const payload = SaveLeadPayloadSchema.parse(body);

    const supabase = createClient(supabaseUrl, supabaseKey);
    const sessionRepo = new SupabaseSessionRepository(supabase);

    const lead = await sessionRepo.saveLead({
      session_id: payload.session_id ?? null,
      contact_type: payload.contact_type,
      contact_value: payload.contact_value.trim(),
      consent: payload.consent,
      source: payload.source,
    });

    return Response.json({
      success: true,
      data: lead,
    });
  } catch (error) {
    const err = error as Error;
    return Response.json(
      { success: false, error: err.message || 'Erro ao registrar contato.' },
      { status: 400 }
    );
  }
}
