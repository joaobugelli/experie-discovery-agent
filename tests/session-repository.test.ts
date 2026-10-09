import { describe, expect, it } from 'vitest';
import {
  CreateSessionInput,
  Lead,
  Message,
  Session,
  SessionGoal,
  SessionRepository,
  SessionStatus,
} from '../src/repositories/session-repository.js';

class InMemorySessionRepository implements SessionRepository {
  private sessions = new Map<string, Session>();
  private messages: Message[] = [];
  private goals: SessionGoal[] = [];
  private leads = new Map<string, Lead>();

  async createSession(input: CreateSessionInput): Promise<Session> {
    const sessionId = input.session_id ?? ('sess-' + Date.now());
    const session: Session = {
      session_id: sessionId,
      campaign_id: input.campaign_id ?? null,
      research_id: input.research_id,
      status: 'in_progress',
      current_turn: 1,
      metadata: input.metadata ?? {},
      started_at: new Date().toISOString(),
    };
    this.sessions.set(sessionId, session);
    return session;
  }

  async getSession(sessionId: string): Promise<Session | null> {
    return this.sessions.get(sessionId) ?? null;
  }

  async updateSessionStatus(
    sessionId: string,
    status: SessionStatus,
    summary?: unknown
  ): Promise<Session> {
    const session = this.sessions.get(sessionId);
    if (!session) throw new Error('Not found');
    session.status = status;
    session.interview_summary = summary ?? null;
    return session;
  }

  async incrementTurn(sessionId: string): Promise<number> {
    const session = this.sessions.get(sessionId);
    if (!session) throw new Error('Not found');
    session.current_turn += 1;
    return session.current_turn;
  }

  async addMessage(message: Message): Promise<Message> {
    const saved = { ...message, id: 'msg-' + (this.messages.length + 1) };
    this.messages.push(saved);
    return saved;
  }

  async getMessages(sessionId: string): Promise<Message[]> {
    return this.messages.filter((m) => m.session_id === sessionId);
  }

  async recordGoal(goal: SessionGoal): Promise<SessionGoal> {
    const saved = { ...goal, id: 'goal-' + (this.goals.length + 1) };
    this.goals.push(saved);
    return saved;
  }

  async getGoals(sessionId: string): Promise<SessionGoal[]> {
    return this.goals.filter((g) => g.session_id === sessionId);
  }

  async saveLead(lead: Lead): Promise<Lead> {
    const saved = { ...lead, id: 'lead-' + Date.now() };
    const key = lead.session_id || saved.id;
    this.leads.set(key, saved);
    return saved;
  }

  async getLead(sessionId: string): Promise<Lead | null> {
    return this.leads.get(sessionId) ?? null;
  }
}

describe('SessionRepository Contract', () => {
  it('deve gerenciar o ciclo de vida completo da sessão e mensagens com trace_id', async () => {
    const repo = new InMemorySessionRepository();

    // 1. Criação da sessão
    const session = await repo.createSession({
      campaign_id: 'camp-123',
      research_id: 'research-problem-validation-v1',
      metadata: { device: 'mobile' },
    });
    expect(session.session_id).toBeDefined();
    expect(session.status).toBe('in_progress');
    expect(session.current_turn).toBe(1);

    // 2. Registro de mensagem do usuário
    await repo.addMessage({
      session_id: session.session_id,
      role: 'user',
      content: 'Costumo jantar fora aos sábados em Pinheiros',
      turn_number: 1,
    });

    // 3. Registro de resposta do assistente com trace_id do Langfuse
    await repo.addMessage({
      session_id: session.session_id,
      role: 'assistant',
      content: 'Que legal! E da última vez que foi, como você escolheu o lugar?',
      turn_number: 1,
      trace_id: 'trc_langfuse_abc123',
    });

    const messages = await repo.getMessages(session.session_id);
    expect(messages).toHaveLength(2);
    expect(messages[1].trace_id).toBe('trc_langfuse_abc123');

    // 4. Registro de meta alcançada
    await repo.recordGoal({
      session_id: session.session_id,
      goal_id: 'goal_decision_criteria',
      status: 'satisfied',
      evidence: 'Ele citou que escolhe por indicação de amigos no WhatsApp',
    });

    const goals = await repo.getGoals(session.session_id);
    expect(goals).toHaveLength(1);
    expect(goals[0].status).toBe('satisfied');

    // 5. Salvar lead voluntário
    await repo.saveLead({
      session_id: session.session_id,
      contact_type: 'whatsapp',
      contact_value: '+5511999999999',
      consent: true,
    });

    const lead = await repo.getLead(session.session_id);
    expect(lead?.contact_value).toBe('+5511999999999');

    // 6. Concluir sessão
    const completedSession = await repo.updateSessionStatus(
      session.session_id,
      'completed',
      { summary: 'Entrevista com padrões claros de recomendação' }
    );
    expect(completedSession.status).toBe('completed');
  });
});
