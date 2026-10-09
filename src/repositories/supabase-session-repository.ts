import { SupabaseClient } from '@supabase/supabase-js';
import {
  CreateSessionInput,
  Lead,
  Message,
  Session,
  SessionGoal,
  SessionRepository,
  SessionStatus,
} from './session-repository';

export class SupabaseSessionRepository implements SessionRepository {
  constructor(private client: SupabaseClient) {}

  async createSession(input: CreateSessionInput): Promise<Session> {
    const payload = {
      campaign_id: input.campaign_id ?? null,
      research_id: input.research_id,
      metadata: input.metadata ?? {},
      current_turn: 1,
      status: 'in_progress',
      ...(input.session_id ? { session_id: input.session_id } : {}),
    };

    const { data, error } = await this.client
      .from('sessions')
      .insert(payload)
      .select()
      .single();

    if (error) {
      throw new Error(`Falha ao criar sessão no Supabase: ${error.message}`);
    }

    return data as Session;
  }

  async getSession(sessionId: string): Promise<Session | null> {
    const { data, error } = await this.client
      .from('sessions')
      .select('*')
      .eq('session_id', sessionId)
      .maybeSingle();

    if (error) {
      throw new Error(`Falha ao buscar sessão ${sessionId}: ${error.message}`);
    }

    return (data as Session) ?? null;
  }

  async updateSessionStatus(
    sessionId: string,
    status: SessionStatus,
    summary?: unknown
  ): Promise<Session> {
    const updatePayload: Record<string, unknown> = {
      status,
      ...(summary !== undefined ? { interview_summary: summary } : {}),
      ...(status === 'completed' || status === 'abandoned'
        ? { completed_at: new Date().toISOString() }
        : {}),
    };

    const { data, error } = await this.client
      .from('sessions')
      .update(updatePayload)
      .eq('session_id', sessionId)
      .select()
      .single();

    if (error) {
      throw new Error(`Falha ao atualizar status da sessão ${sessionId}: ${error.message}`);
    }

    return data as Session;
  }

  async incrementTurn(sessionId: string): Promise<number> {
    const session = await this.getSession(sessionId);
    if (!session) {
      throw new Error(`Sessão não encontrada: ${sessionId}`);
    }

    const nextTurn = session.current_turn + 1;
    const { error } = await this.client
      .from('sessions')
      .update({ current_turn: nextTurn })
      .eq('session_id', sessionId);

    if (error) {
      throw new Error(`Falha ao incrementar turno da sessão ${sessionId}: ${error.message}`);
    }

    return nextTurn;
  }

  async addMessage(message: Message): Promise<Message> {
    const { data, error } = await this.client
      .from('messages')
      .insert({
        session_id: message.session_id,
        role: message.role,
        content: message.content,
        turn_number: message.turn_number,
        input_type: message.input_type ?? 'text',
        trace_id: message.trace_id ?? null,
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Falha ao adicionar mensagem à sessão ${message.session_id}: ${error.message}`);
    }

    return data as Message;
  }

  async getMessages(sessionId: string): Promise<Message[]> {
    const { data, error } = await this.client
      .from('messages')
      .select('*')
      .eq('session_id', sessionId)
      .order('created_at', { ascending: true });

    if (error) {
      throw new Error(`Falha ao buscar mensagens da sessão ${sessionId}: ${error.message}`);
    }

    return (data as Message[]) ?? [];
  }

  async recordGoal(goal: SessionGoal): Promise<SessionGoal> {
    const { data, error } = await this.client
      .from('session_goals')
      .insert({
        session_id: goal.session_id,
        goal_id: goal.goal_id,
        status: goal.status,
        evidence: goal.evidence ?? null,
      })
      .select()
      .single();

    if (error) {
      throw new Error(`Falha ao registrar meta para sessão ${goal.session_id}: ${error.message}`);
    }

    return data as SessionGoal;
  }

  async getGoals(sessionId: string): Promise<SessionGoal[]> {
    const { data, error } = await this.client
      .from('session_goals')
      .select('*')
      .eq('session_id', sessionId)
      .order('recorded_at', { ascending: true });

    if (error) {
      throw new Error(`Falha ao buscar metas da sessão ${sessionId}: ${error.message}`);
    }

    return (data as SessionGoal[]) ?? [];
  }

  async saveLead(lead: Lead): Promise<Lead> {
    const payload: Record<string, unknown> = {
      session_id: lead.session_id ?? null,
      contact_type: lead.contact_type,
      contact_value: lead.contact_value,
      consent: lead.consent,
      source: lead.source ?? 'chat',
    };

    let { data, error } = await this.client
      .from('leads')
      .insert(payload)
      .select()
      .single();

    // Fallback defensivo: se a migration da coluna 'source' ainda não foi executada no Supabase
    if (error && error.message.includes("'source'")) {
      delete payload.source;
      const retry = await this.client
        .from('leads')
        .insert(payload)
        .select()
        .single();
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      throw new Error(`Falha ao salvar lead: ${error.message}`);
    }

    return data as Lead;
  }

  async getLead(sessionId: string): Promise<Lead | null> {
    const { data, error } = await this.client
      .from('leads')
      .select('*')
      .eq('session_id', sessionId)
      .maybeSingle();

    if (error) {
      throw new Error(`Falha ao buscar lead da sessão ${sessionId}: ${error.message}`);
    }

    return (data as Lead) ?? null;
  }
}