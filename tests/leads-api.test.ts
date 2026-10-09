import 'dotenv/config';
import { describe, expect, it } from 'vitest';
import { POST } from '../src/app/api/leads/route.js';

describe('POST /api/leads HTTP handler', () => {
  it('deve rejeitar com 400 se consent for false', async () => {
    const req = new Request('http://localhost:3000/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contact_type: 'email',
        contact_value: 'teste@exemplo.com',
        consent: false,
        source: 'home',
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.success).toBe(false);
    expect(data.error).toContain('consentimento');
  });

  it('deve rejeitar com 400 se contato for muito curto', async () => {
    const req = new Request('http://localhost:3000/api/leads', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        contact_type: 'whatsapp',
        contact_value: '1',
        consent: true,
        source: 'chat',
      }),
    });

    const res = await POST(req);
    expect(res.status).toBe(400);
    const data = await res.json();
    expect(data.success).toBe(false);
  });
});
