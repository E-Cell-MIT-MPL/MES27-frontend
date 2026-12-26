const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

export async function api(path, { method = 'GET', body, ...options } = {}) {
  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...options, method, credentials: 'include',
      headers: { ...(body ? { 'Content-Type': 'application/json' } : {}), ...(method !== 'GET' ? { 'X-MES-Request': '1' } : {}), ...options.headers },
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  } catch { throw new Error('Could not reach the server. Please try again.'); }
  const data = await response.json().catch(() => ({}));
  if (!response.ok) { const error = new Error(data.message || 'Something went wrong. Please try again.'); error.status = response.status; throw error; }
  return data.payload ?? data.data ?? data;
}
