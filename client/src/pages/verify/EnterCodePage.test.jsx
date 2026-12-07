import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderPage } from '../../test/render.jsx';
import { mockApi } from '../../test/mockApi.js';
import EnterCodePage from './EnterCodePage.jsx';

const state = {
  universityEmail: 'javier@student.uniri.hr',
  resendAvailableAt: new Date(Date.now() + 60_000).toISOString(),
};

describe('EnterCodePage', () => {
  it('keeps only digits and enables Verify after 6 of them', async () => {
    mockApi({});
    renderPage(<EnterCodePage />, { path: '/verify/code', state });
    const user = userEvent.setup();
    const verify = screen.getByRole('button', { name: 'Verify' });

    await user.type(screen.getByLabelText('6-digit code'), '12ab34');
    expect(screen.getByLabelText('6-digit code')).toHaveValue('1234');
    expect(verify).toBeDisabled();

    await user.type(screen.getByLabelText('6-digit code'), '56');
    expect(verify).toBeEnabled();
  });

  it('shows the tries left for a wrong code and lets the user try again', async () => {
    mockApi({
      'POST /api/verification/email/confirm': {
        status: 400,
        json: { error: { code: 'CODE_INVALID', details: { attemptsLeft: 2 } } },
      },
    });
    renderPage(<EnterCodePage />, { path: '/verify/code', state });
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('6-digit code'), '123456');
    await user.click(screen.getByRole('button', { name: 'Verify' }));

    expect(await screen.findByRole('alert')).toHaveTextContent('This code is wrong. 2 tries left.');
    await user.click(screen.getByRole('button', { name: 'Try again' }));
    expect(screen.getByLabelText('6-digit code')).toHaveValue('');
  });

  it('counts down before a new code can be sent', () => {
    mockApi({});
    renderPage(<EnterCodePage />, { path: '/verify/code', state });

    expect(screen.getByRole('button', { name: /Send a new code \(\d:\d\d\)/ })).toBeDisabled();
  });

  it('sends the user back when there is no email to verify', async () => {
    mockApi({});
    renderPage(<EnterCodePage />, { path: '/verify/code' });

    expect(await screen.findByTestId('current-path')).toHaveTextContent('/verify/email');
  });
});
