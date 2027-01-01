import { QueryClient, QueryClientProvider } from '@tanstack/react-query';
import { createMemoryRouter, RouterProvider, useLocation } from 'react-router';
import { render } from '@testing-library/react';
import { currentUserKey } from '../api/auth.js';

function CurrentPath() {
  return <p data-testid="current-path">{useLocation().pathname}</p>;
}

export function renderPage(page, { path = '/', at = path, state, user = null, seed } = {}) {
  const queryClient = new QueryClient({ defaultOptions: { queries: { retry: false } } });
  queryClient.setQueryData(currentUserKey, user);
  seed?.(queryClient);

  const router = createMemoryRouter(
    [
      { path, element: page },
      { path: '*', element: <CurrentPath /> },
    ],
    {
      initialEntries: [
        {
          pathname: at.split('?')[0],
          search: at.includes('?') ? `?${at.split('?')[1]}` : '',
          state,
        },
      ],
    },
  );

  return render(
    <QueryClientProvider client={queryClient}>
      <RouterProvider router={router} />
    </QueryClientProvider>,
  );
}
