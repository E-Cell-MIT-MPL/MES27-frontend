
export const API_BASE_URL = (
  import.meta.env.VITE_API_BASE_URL || '/api'
).replace(/\/$/, '');

export async function api(path, { method = 'GET', body, ...options } = {}) {
  const headers = {
    ...(body ? { 'Content-Type': 'application/json' } : {}),
    ...(method !== 'GET' ? { 'X-MES-Request': '1' } : {}),
    ...options.headers,
  };

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${path}`, {
      ...options,
      method,
      headers,
      credentials: 'include',
      ...(body ? { body: JSON.stringify(body) } : {}),
    });
  } catch {
    throw new Error('Could not connect to the MES server. Please try again.');
  }

  const data = await response.json().catch(() => ({}));

  if (!response.ok || data.success === false) {
    // form errors arrive as "phone: Enter exactly 10 digits.", so show only the sentence
    const message = data.message?.replace(/(^|; )[A-Za-z]+: /g, '$1');
    const error = new Error(
      message || 'Something went wrong. Please try again.'
    );
    error.status = response.status;
    throw error;
  }

  return data.payload ?? data.data ?? data;
}
