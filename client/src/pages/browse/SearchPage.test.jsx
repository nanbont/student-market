import { describe, it, expect } from 'vitest';
import { screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { renderPage } from '../../test/render.jsx';
import { mockApi } from '../../test/mockApi.js';
import SearchPage from './SearchPage.jsx';

const campus = { id: 'c1', name: 'Campus Trsat' };
const laptop = {
  id: 'l1',
  type: 'sell',
  title: 'ThinkPad T480',
  priceCents: 22000,
  photos: [],
  distanceMeters: 1100,
  owner: { name: 'Henok', isVerified: true },
};

describe('SearchPage', () => {
  it('shows results with price, distance and the verified badge', async () => {
    mockApi({ 'GET /api/listings': { json: { listings: [laptop], hasMore: false, campus } } });
    renderPage(<SearchPage />, { path: '/search' });

    expect(await screen.findByText('ThinkPad T480')).toBeInTheDocument();
    expect(screen.getByText('€220 · 1.1 km')).toBeInTheDocument();
    expect(screen.getByRole('img', { name: 'Verified' })).toBeInTheDocument();
    expect(screen.getByText('1 results near campus')).toBeInTheDocument();
  });

  it('offers to remove filters and save the search when nothing matches', async () => {
    const calls = mockApi({
      'GET /api/listings': { json: { listings: [], hasMore: false, campus } },
      'POST /api/saved-searches': { status: 201, json: { savedSearch: { id: 's1' } } },
    });
    renderPage(<SearchPage />, { path: '/search', at: '/search?maxPriceCents=2000' });
    const user = userEvent.setup();

    expect(screen.getByRole('button', { name: 'Remove filter: Under €20' })).toBeInTheDocument();
    expect(await screen.findByText('No results near campus')).toBeInTheDocument();

    await user.click(screen.getByRole('button', { name: 'Save search and notify me' }));
    expect(await screen.findByText('Search saved.')).toBeInTheDocument();
    expect(calls.at(-1).body).toEqual({ maxPriceCents: 2000 });

    await user.click(screen.getByRole('button', { name: 'Remove filters' }));
    expect(calls.at(-1).key).toBe('GET /api/listings?&page=1');
  });
});
