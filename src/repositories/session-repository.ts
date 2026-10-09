import { z } from 'zod';

export type SessionStatus = 'in_progress' | 'completed' | 'abandoned';
export type MessageRole = 'user' | 'assistant' | 'system';
export type GoalStatus = 'satisfied' | 'partially_satisfied' | 'failed';
export type ContactType = 'whatsapp' | 'email';

export interface Session {
  session_id: string;
  campaign_id?: string | null;
  research_id: string;
  status: SessionStatus;
  current_turn: number;
  interview_summary?: unknown | null;
  metadata?: Record<string, unknown>;
  started_at: string;
  completed_at?: string | null;
}

export type MessageInputType = 'text' | 'audio';

export interface Message {
  id?: string;
  session_id: string;
  role: MessageRole;
  content: string;
  input_type?: MessageInputType | null;
  turn_number: number;
  trace_id?: string | null;
  created_at?: string;
}

export interface SessionGoal {
  id?: string;
  session_id: string;
  goal_id: string;
  status: GoalStatus;
  evidence?: string | null;
  recorded_at?: string;
}

export interface Lead {
  id?: string;
  session_id?: string | null;
  contact_type: ContactType;
  contact_value: string;
  consent: boolean;
  source?: string | null;
  created_at?: string;
}

export interface CreateSessionInput {
  session_id?: string;
  campaign_id?: string | null;
  research_id: string;
  metadata?: Record<string, unknown>;
}

export interface SessionRepository {
  createSession(input: CreateSessionInput): Promise<Session>;
  getSession(sessionId: string): Promise<Session | null>;
  updateSessionStatus(
    sessionId: string,
    status: SessionStatus,
    summary?: unknown
  ): Promise<Session>;
  incrementTurn(sessionId: string): Promise<number>;

  addMessage(message: Message): Promise<Message>;
  getMessages(sessionId: string): Promise<Message[]>;

  recordGoal(goal: SessionGoal): Promise<SessionGoal>;
  getGoals(sessionId: string): Promise<SessionGoal[]>;

  saveLead(lead: Lead): Promise<Lead>;
  getLead(sessionId: string): Promise<Lead | null>;
}
