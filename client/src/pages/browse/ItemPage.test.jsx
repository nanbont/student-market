import { describe, it, expect } from 'vitest';
import { screen, fireEvent, waitFor } from '@testing-library/react';
import { renderPage } from '../../test/render.jsx';
import { mockApi } from '../../test/mockApi.js';
import ItemPage from './ItemPage.jsx';

const user = {
  id: 'u1',
  isVerified: true,
  university: { campuses: [{ pickupSpots: [] }] },
};

const populatedListing = {
  id: 'l1',
  type: 'sell',
  status: 'live',
  title: 'ThinkPad T480',
  priceCents: 22000,
  condition: 'good',
  photos: [],
  owner: { id: 'u2', name: 'Henok', isVerified: true, university: { name: 'FIDIT' } },
};

describe('ItemPage', () => {
  it('opens with the seller name right after the listing was created', async () => {
    mockApi({ 'GET /api/listings/l1': { json: { listing: populatedListing } } });
    renderPage(<ItemPage />, {
      path: '/listings/:id',
      at: '/listings/l1',
      user,
      // The sell flow caches the just-created draft (owner as a plain id, not populated)
      // under its own key. The item page must not read that cache - it fetches its own,
      // populated copy instead.
      seed: (queryClient) =>
        queryClient.setQueryData(['listings', 'draft', 'l1'], { ...populatedListing, owner: 'u2' }),
    });

    expect(await screen.findByText('Henok')).toBeInTheDocument();
  });

  it('does not crash when the owner is missing', async () => {
    mockApi({
      'GET /api/listings/l1': { json: { listing: { ...populatedListing, owner: null } } },
    });
    renderPage(<ItemPage />, { path: '/listings/:id', at: '/listings/l1', user });

    expect(await screen.findByText('ThinkPad T480')).toBeInTheDocument();
  });

  it('lets a verified student request a room and shows the sent dialog', async () => {
    const room = {
      ...populatedListing,
      type: 'sublet',
      rentPerMonthCents: 30000,
      depositCents: 20000,
    };
    mockApi({
      'GET /api/listings/l1': { json: { listing: room } },
      'POST /api/listings/l1/bookings': {
        status: 201,
        json: { booking: { id: 'b1', status: 'pending_owner' } },
      },
    });
    renderPage(<ItemPage />, { path: '/listings/:id', at: '/listings/l1', user });

    fireEvent.click(await screen.findByRole('button', { name: 'Request dates' }));
    fireEvent.click(screen.getByRole('button', { name: 'Send request' }));

    await waitFor(() => expect(screen.getByText('Request sent')).toBeInTheDocument());
  });

  it('lets a verified buyer reserve the item and see the confirmation code', async () => {
    mockApi({
      'GET /api/listings/l1': { json: { listing: populatedListing } },
      'POST /api/listings/l1/reservations': {
        status: 201,
        json: {
          reservation: {
            id: 'r1',
            status: 'confirmed',
            pickupCode: '4821',
          },
        },
      },
    });
    renderPage(<ItemPage />, { path: '/listings/:id', at: '/listings/l1', user });

    fireEvent.click(await screen.findByRole('button', { name: 'Reserve' }));
    fireEvent.click(screen.getByRole('button', { name: 'Send reservation request' }));

    await waitFor(() => expect(screen.getByText(/4821/)).toBeInTheDocument());
  });
});
