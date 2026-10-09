import { describe, expect, it } from 'vitest';
import { InMemorySessionRepository } from '../src/repositories/in-memory-session-repository.js';

describe('Leads Management', () => {
  it('deve salvar lead vindo do chat com session_id e consentimento explícito', async () => {
    const repo = new InMemorySessionRepository();
    const lead = await repo.saveLead({
      session_id: '550e8400-e29b-41d4-a716-446655440000',
      contact_type: 'whatsapp',
      contact_value: '(11) 98765-4321',
      consent: true,
      source: 'chat',
    });

    expect(lead.id).toBeDefined();
    expect(lead.session_id).toBe('550e8400-e29b-41d4-a716-446655440000');
    expect(lead.source).toBe('chat');
    expect(lead.consent).toBe(true);

    const retrieved = await repo.getLead('550e8400-e29b-41d4-a716-446655440000');
    expect(retrieved).not.toBeNull();
    expect(retrieved?.contact_value).toBe('(11) 98765-4321');
  });

  it('deve salvar lead vindo da home sem session_id (source: home)', async () => {
    const repo = new InMemorySessionRepository();
    const lead = await repo.saveLead({
      session_id: null,
      contact_type: 'email',
      contact_value: 'usuario@exemplo.com',
      consent: true,
      source: 'home',
    });

    expect(lead.id).toBeDefined();
    expect(lead.session_id).toBeNull();
    expect(lead.source).toBe('home');
    expect(lead.consent).toBe(true);
  });
});
