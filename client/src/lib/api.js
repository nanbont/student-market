export class ApiError extends Error {
  constructor(status, error) {
    super(error?.message ?? 'Request failed');
    this.name = 'ApiError';
    this.status = status;
    this.code = error?.code ?? 'UNKNOWN_ERROR';
    this.details = error?.details;
  }
}

function buildBody(body) {
  if (body === undefined) return {};
  if (body instanceof FormData) return { body };
  return { body: JSON.stringify(body), headers: { 'Content-Type': 'application/json' } };
}

export async function apiRequest(path, { method = 'GET', body } = {}) {
  const response = await fetch(`/api${path}`, { method, ...buildBody(body) }).catch(() => {
    throw new ApiError(0, { code: 'NETWORK_ERROR', message: 'Network error' });
  });
  const data = await response.json().catch(() => null);

  if (!response.ok) throw new ApiError(response.status, data?.error);
  return data;
}

export const post = (path, body) => apiRequest(path, { method: 'POST', body });
export const patch = (path, body) => apiRequest(path, { method: 'PATCH', body });
