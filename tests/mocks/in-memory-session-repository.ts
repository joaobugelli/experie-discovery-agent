import {
  CreateSessionInput,
  Lead,
  Message,
  Session,
  SessionGoal,
  SessionRepository,
  SessionStatus,
} from '../../src/repositories/session-repository.js';

export class InMemorySessionRepository implements SessionRepository {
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