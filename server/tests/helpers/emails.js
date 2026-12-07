import { setEmailProvider } from '../../src/services/email.service.js';

export function captureEmails() {
  const sent = [];
  setEmailProvider({
    async send(message) {
      sent.push(message);
    },
  });
  return {
    sent,
    last: () => sent.at(-1),
    clear: () => sent.splice(0),
  };
}
