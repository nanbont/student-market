const consoleProvider = {
  async send({ to, subject, text }) {
    console.log(`\n--- Email to ${to} ---\nSubject: ${subject}\n\n${text}\n---\n`);
  },
};

let provider = consoleProvider;

export function setEmailProvider(nextProvider) {
  provider = nextProvider ?? consoleProvider;
}

export function sendEmail(message) {
  return provider.send(message);
}
