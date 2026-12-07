import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderPage } from '../../test/render.jsx';
import { mockApi } from '../../test/mockApi.js';
import SignUpPage from './SignUpPage.jsx';

const universities = [{ id: 'uni-1', name: 'University of Rijeka', city: 'Rijeka' }];

describe('SignUpPage', () => {
  it('lists universities and validates the password length', async () => {
    mockApi({ 'GET /api/universities': { json: { universities } } });
    renderPage(<SignUpPage />, { path: '/signup' });
    const user = userEvent.setup();

    expect(
      await screen.findByRole('option', { name: 'University of Rijeka · Rijeka' }),
    ).toBeInTheDocument();

    await user.type(screen.getByLabelText('Password'), 'short');
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    expect(await screen.findByText('Password must be at least 8 characters')).toBeInTheDocument();
    expect(screen.getByLabelText('University')).toHaveAccessibleDescription(
      'Choose your university',
    );
  });

  it('creates the account and continues to verification', async () => {
    const calls = mockApi({
      'GET /api/universities': { json: { universities } },
      'POST /api/auth/register': { status: 201, json: { user: { id: '1' } } },
    });
    renderPage(<SignUpPage />, { path: '/signup' });
    const user = userEvent.setup();

    await user.type(screen.getByLabelText('Full name'), 'Javier Garcia');
    await user.type(screen.getByLabelText('Email'), 'javier@example.com');
    await user.selectOptions(
      screen.getByLabelText('University'),
      await screen.findByRole('option', { name: /Rijeka/ }),
    );
    await user.type(screen.getByLabelText('Password'), 'long-enough-password');
    await user.click(screen.getByRole('button', { name: 'Continue' }));

    expect(await screen.findByTestId('current-path')).toHaveTextContent('/verify');
    expect(calls.at(-1).body).toEqual({
      name: 'Javier Garcia',
      email: 'javier@example.com',
      universityId: 'uni-1',
      password: 'long-enough-password',
    });
  });
});
