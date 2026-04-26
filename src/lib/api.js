const API_BASE_URL = (import.meta.env.VITE_API_BASE_URL ?? '').replace(/\/$/, '');

function buildUrl(path) {
  return `${API_BASE_URL}${path}`;
}

function getErrorMessage(data, fallback) {
  if (!data) return fallback;
  if (typeof data === 'string') return data;
  if (data.detail) return data.detail;
  if (data.error) return data.error;
  if (data.message) return data.message;

  const errorSource = data.errors ?? data;
  const firstError = Object.values(errorSource).flat().find(Boolean);
  if (typeof firstError === 'string') return firstError;
  if (Array.isArray(firstError) && typeof firstError[0] === 'string') return firstError[0];

  return fallback;
}

async function request(path, { method = 'GET', body, token } = {}) {
  const headers = {
    Accept: 'application/json',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  if (token) {
    headers.Authorization = `Bearer ${token}`;
  }

  const response = await fetch(buildUrl(path), {
    method,
    headers,
    credentials: 'include',
    body: body !== undefined ? JSON.stringify(body) : undefined,
  });

  const contentType = response.headers.get('content-type') ?? '';
  const data = contentType.includes('application/json') ? await response.json() : await response.text();

  if (!response.ok) {
    throw new Error(getErrorMessage(data, 'Request failed. Please try again.'));
  }

  return data || null;
}

function asList(data) {
  if (Array.isArray(data)) return data;
  if (Array.isArray(data?.results)) return data.results;
  if (Array.isArray(data?.details)) return data.details;
  if (Array.isArray(data?.users)) return data.users;
  return [];
}

export const api = {
  register: (payload) => request('/api/register/', { method: 'POST', body: payload }),
  login: (payload) => request('/api/login/', { method: 'POST', body: payload }),
  logout: (token) => request('/api/logout/', { method: 'POST', token }),
  getUsers: async (token) => asList(await request('/api/users/', { token })),
  createDetails: (payload, token) => request('/api/details/', { method: 'POST', body: payload, token }),
  getDetails: async (token) => asList(await request('/api/details/', { token })),
  deleteDetails: (id, token) => request(`/api/details/${id}/`, { method: 'DELETE', token }),
};
