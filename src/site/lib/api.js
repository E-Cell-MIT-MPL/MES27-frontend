const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

async function request(endpoint, options = {}) {
  const headers = {
    'X-MES-Request': '1',
    ...options.headers,
  };

  if (options.body && !(options.body instanceof FormData)) {
    headers['Content-Type'] = 'application/json';
  }

  let response;

  try {
    response = await fetch(`${API_BASE_URL}${endpoint}`, {
      ...options,
      headers,
      credentials: 'include',
    });
  } catch {
    throw new Error(
      'Unable to connect to MES servers. Please try again later.'
    );
  }

  let result;

  try {
    result = await response.json();
  } catch {
    throw new Error('Invalid response received from MES server.');
  }

  if (!response.ok || result.success === false) {
    throw new Error(result.message || 'Something went wrong.');
  }

  return result;
}

export const api = {
  get: (endpoint) => request(endpoint),

  post: (endpoint, data) =>
    request(endpoint, {
      method: 'POST',
      body: JSON.stringify(data),
    }),
};

export default api;
