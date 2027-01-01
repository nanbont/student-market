import { describe, it, expect, vi } from 'vitest';
import { createBrevoProvider } from '../src/services/email.service.js';

const message = {
  to: 'ana@uniri.hr',
  subject: 'Your code: 123456',
  text: 'Code 123456.\n\nBye <3',
};

describe('Brevo email provider', () => {
  it('sends the email with the sender, recipient, text and html', async () => {
    const fetchImpl = vi.fn().mockResolvedValue({ ok: true });
    const provider = createBrevoProvider({
      apiKey: 'key-1',
      fromEmail: 'me@example.com',
      fromName: 'Student Marketplace',
      fetchImpl,
    });

    await provider.send(message);

    const [url, options] = fetchImpl.mock.calls[0];
    expect(url).toBe('https://api.brevo.com/v3/smtp/email');
    expect(options.headers['api-key']).toBe('key-1');
    const body = JSON.parse(options.body);
    expect(body.sender).toEqual({ email: 'me@example.com', name: 'Student Marketplace' });
    expect(body.to).toEqual([{ email: 'ana@uniri.hr' }]);
    expect(body.subject).toBe('Your code: 123456');
    expect(body.textContent).toBe(message.text);
    expect(body.htmlContent).toContain('<p>Bye &lt;3</p>');
  });

  it('turns a failed send into a clear error', async () => {
    vi.spyOn(console, 'error').mockImplementation(() => {});
    const fetchImpl = vi
      .fn()
      .mockResolvedValue({ ok: false, status: 401, text: async () => 'bad key' });
    const provider = createBrevoProvider({ apiKey: 'x', fromEmail: 'me@example.com', fetchImpl });

    await expect(provider.send(message)).rejects.toMatchObject({
      status: 502,
      code: 'EMAIL_FAILED',
    });
  });
});
