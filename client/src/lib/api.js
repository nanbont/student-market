export class ApiError extends Error {
  constructor(status, error) {
    super(error?.message ?? 'Request failed');
    this.name = 'ApiError';
    this.status = status;
    this.code = error?.code ?? 'UNKNOWN_ERROR';
    this.details = error?.details;
  }
}

export async function apiRequest(path, { method = 'GET', body } = {}) {
  const response = await fetch(`/api${path}`, {
    method,
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  });
  const data = await response.json().catch(() => null);

  if (!response.ok) throw new ApiError(response.status, data?.error);
  return data;
}
