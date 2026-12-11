const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

export class AuthApiError extends Error {
  constructor(message, { status = 500, code = 'UNKNOWN_ERROR', fieldErrors = {} } = {}) {
    super(message);
    this.name = 'AuthApiError';
    this.status = status;
    this.code = code;
    this.fieldErrors = fieldErrors;
  }
}

async function request(path, { method = 'GET', body, signal } = {}) {
  const headers = {
    Accept: 'application/json',
    'X-BlueBeacon-Client': 'web-auth-v1',
  };

  if (body !== undefined) {
    headers['Content-Type'] = 'application/json';
  }

  let response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      method,
      headers,
      credentials: 'include',
      body: body !== undefined ? JSON.stringify(body) : undefined,
      signal,
    });
  } catch (err) {
    if (err.name === 'AbortError') throw err;
    throw new AuthApiError(
      'Unable to reach the BlueBeacon authentication service. Verify the backend server is running.',
      { status: 0, code: 'NETWORK_ERROR' }
    );
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    throw new AuthApiError(
      data?.message || `Authentication request failed (${response.status}).`,
      {
        status: response.status,
        code: data?.error || 'REQUEST_FAILED',
        fieldErrors: data?.fieldErrors || {},
      }
    );
  }

  return data;
}

export const authClient = {
  getSession(signal) {
    return request('/auth/session', { method: 'GET', signal });
  },

  login({ email, password, rememberMe }) {
    return request('/auth/login', {
      method: 'POST',
      body: { email, password, rememberMe },
    });
  },

  register({
    fullName,
    email,
    password,
    role,
    vesselName,
    vesselRegistration,
    acceptedTerms,
  }) {
    return request('/auth/register', {
      method: 'POST',
      body: {
        fullName,
        email,
        password,
        role,
        vesselName,
        vesselRegistration,
        acceptedTerms,
      },
    });
  },

  logout() {
    return request('/auth/logout', { method: 'POST' });
  },

  requestPasswordReset({ email }) {
    return request('/auth/forgot-password', {
      method: 'POST',
      body: { email },
    });
  },

  resetPassword({ token, newPassword }) {
    return request('/auth/reset-password', {
      method: 'POST',
      body: { token, newPassword },
    });
  },

  getVerifiedPermissions() {
    return request('/protected/permissions', { method: 'GET' });
  },
};
