import { describe, it, expect } from 'vitest';
import { screen, fireEvent, waitFor } from '@testing-library/react';
import { renderPage } from '../../test/render.jsx';
import { mockApi } from '../../test/mockApi.js';
import PaymentPage from './PaymentPage.jsx';
import ReservationPage from './ReservationPage.jsx';

const spot = { id: 's1', name: 'Main library entrance' };
const user = {
  id: 'u1',
  isVerified: true,
  university: { campuses: [{ pickupSpots: [spot] }] },
};
const listing = {
  id: 'l1',
  type: 'sell',
  title: 'ThinkPad T480',
  priceCents: 22000,
  photos: [],
  pickupSpotId: 's1',
};
const pickupAt = new Date(Date.now() + 26 * 60 * 60 * 1000).toISOString();
const reservation = {
  id: 'r1',
  status: 'confirmed',
  pickupCode: '4821',
  pickupAt,
  pickupSpotId: 's1',
  priceCents: 22000,
  feeCents: 440,
  totalCents: 22440,
  listing,
  buyer: { id: 'u1', name: 'Javier' },
  seller: { id: 'u2', name: 'Henok' },
};

describe('reserving an item', () => {
  it('shows the total with the fee and reserves on pay', async () => {
    const calls = mockApi({
      'GET /api/listings/l1': { json: { listing } },
      'POST /api/listings/l1/reservations': { status: 201, json: { reservation } },
    });
    renderPage(<PaymentPage />, {
      path: '/listings/:id/pay',
      at: '/listings/l1/pay',
      state: { pickupAt },
      user,
    });

    fireEvent.click(await screen.findByRole('button', { name: 'Pay €224.40' }));

    await waitFor(() =>
      expect(screen.getByTestId('current-path')).toHaveTextContent('/reservations/r1'),
    );
    expect(calls.find((call) => call.key.startsWith('POST')).body).toEqual({ pickupAt });
  });

  it('shows the buyer the pickup code once the seller confirmed', async () => {
    mockApi({ 'GET /api/reservations': { json: { asBuyer: [reservation], asSeller: [] } } });
    renderPage(<ReservationPage />, { path: '/reservations/:id', at: '/reservations/r1', user });

    expect(await screen.findByText('Reserved')).toBeInTheDocument();
    expect(screen.getByText(/read out 4821/)).toBeInTheDocument();
    expect(screen.getByText('Main library entrance')).toBeInTheDocument();
  });

  it('lets the seller confirm a new reservation', async () => {
    const pending = { ...reservation, status: 'pending_seller' };
    const calls = mockApi({
      'GET /api/reservations': { json: { asBuyer: [], asSeller: [pending] } },
      'POST /api/reservations/r1/confirm': { json: { reservation } },
    });
    renderPage(<ReservationPage />, {
      path: '/reservations/:id',
      at: '/reservations/r1',
      user: { ...user, id: 'u2' },
    });

    fireEvent.click(await screen.findByRole('button', { name: 'Confirm pickup time' }));

    await waitFor(() =>
      expect(calls.some((call) => call.key === 'POST /api/reservations/r1/confirm')).toBe(true),
    );
  });
});
