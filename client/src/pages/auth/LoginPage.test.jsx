import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderPage } from '../../test/render.jsx';
import { mockApi } from '../../test/mockApi.js';
import LoginPage from './LoginPage.jsx';

const fillAndSubmit = async (email, password) => {
  const user = userEvent.setup();
  await user.type(screen.getByLabelText('University or personal email'), email);
  await user.type(screen.getByLabelText('Password'), password);
  await user.click(screen.getByRole('button', { name: 'Log in' }));
};

describe('LoginPage', () => {
  it('shows field errors without calling the API', async () => {
    const calls = mockApi({});
    renderPage(<LoginPage />, { path: '/login' });

    await userEvent.setup().click(screen.getByRole('button', { name: 'Log in' }));

    expect(await screen.findByText('Enter a valid email address')).toBeInTheDocument();
    expect(screen.getByText('Enter your password')).toBeInTheDocument();
    expect(calls).toHaveLength(0);
  });

  it('shows the translated server error for wrong credentials', async () => {
    mockApi({
      'POST /api/auth/login': {
        status: 401,
        json: { error: { code: 'INVALID_CREDENTIALS', message: 'Email or password is incorrect' } },
      },
    });
    renderPage(<LoginPage />, { path: '/login' });

    await fillAndSubmit('javier@example.com', 'wrong-password');

    expect(await screen.findByRole('alert')).toHaveTextContent('Email or password is incorrect');
  });

  it('logs in and goes home', async () => {
    const calls = mockApi({
      'POST /api/auth/login': { json: { user: { id: '1', name: 'Javier' } } },
    });
    renderPage(<LoginPage />, { path: '/login' });

    await fillAndSubmit('Javier@Example.com ', 'correct-password');

    expect(await screen.findByTestId('current-path')).toHaveTextContent('/');
    expect(calls[0].body).toEqual({ email: 'Javier@Example.com', password: 'correct-password' });
  });
});
