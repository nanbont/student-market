import { vi } from 'vitest';

export function mockApi(routes) {
  const calls = [];
  const fetchMock = vi.fn(async (url, options = {}) => {
    const method = options.method ?? 'GET';
    const key = `${method} ${url}`;
    const body = typeof options.body === 'string' ? JSON.parse(options.body) : options.body;
    calls.push({ key, body });

    const route = routes[key] ?? routes[key.split('?')[0]];
    if (!route) throw new Error(`Unexpected request: ${key}`);
    const { status = 200, json = {} } = typeof route === 'function' ? route(body) : route;
    return new Response(JSON.stringify(json), {
      status,
      headers: { 'Content-Type': 'application/json' },
    });
  });
  vi.stubGlobal('fetch', fetchMock);
  return calls;
}
