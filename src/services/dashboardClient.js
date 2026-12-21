import { AuthApiError } from './authClient';

const API_BASE = import.meta.env.VITE_API_BASE_URL || '/api';

async function apiRequest(path, { method = 'GET', body, signal } = {}) {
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
    throw new AuthApiError('Unable to reach the BlueBeacon backend service.', {
      status: 0,
      code: 'NETWORK_ERROR',
    });
  }

  let data = null;
  try {
    data = await response.json();
  } catch {
    data = null;
  }

  if (!response.ok) {
    const fallbackMessage =
      response.status === 404 && !data?.message
        ? 'API endpoint not found (404). Restart "npm run dev" so the backend server loads all dashboard routes.'
        : `Request failed (${response.status}).`;

    throw new AuthApiError(data?.message || fallbackMessage, {
      status: response.status,
      code: data?.error || 'REQUEST_FAILED',
      fieldErrors: data?.fieldErrors || {},
    });
  }

  return data;
}

export const dashboardClient = {
  getOverview(range = '7d', signal) {
    return apiRequest(`/protected/dashboard?range=${encodeURIComponent(range)}`, { signal });
  },
  getBoats(signal) {
    return apiRequest('/protected/boats', { signal });
  },
  createBoat(payload) {
    return apiRequest('/protected/boats', { method: 'POST', body: payload });
  },
  updateBoat(boatId, payload) {
    return apiRequest(`/protected/boats/${encodeURIComponent(boatId)}`, {
      method: 'PATCH',
      body: payload,
    });
  },
  getSosAlerts(signal) {
    return apiRequest('/protected/sos', { signal });
  },
  createSosAlert(payload) {
    return apiRequest('/protected/sos', { method: 'POST', body: payload });
  },
  updateSosStatus(sosId, payload) {
    return apiRequest(`/protected/sos/${encodeURIComponent(sosId)}/status`, {
      method: 'PATCH',
      body: payload,
    });
  },
  getAnalytics(range = '7d', signal) {
    return apiRequest(`/protected/analytics?range=${encodeURIComponent(range)}`, { signal });
  },
  getAiInsights(signal) {
    return apiRequest('/protected/ai-insights', { signal });
  },
  getNotifications(signal) {
    return apiRequest('/protected/notifications', { signal });
  },
  markNotificationsRead(ids) {
    return apiRequest('/protected/notifications/read', {
      method: 'POST',
      body: { ids },
    });
  },
  getFeedback(signal) {
    return apiRequest('/protected/feedback', { signal });
  },
  submitFeedback(payload) {
    return apiRequest('/protected/feedback', { method: 'POST', body: payload });
  },
  deleteFeedback(feedbackId) {
    return apiRequest(`/protected/feedback/${encodeURIComponent(feedbackId)}`, {
      method: 'DELETE',
    });
  },
  updateProfile(payload) {
    return apiRequest('/protected/profile', { method: 'PATCH', body: payload });
  },
  getAdminUsers(signal) {
    return apiRequest('/protected/admin/users', { signal });
  },
  updateAdminUser(userId, payload) {
    return apiRequest(`/protected/admin/users/${encodeURIComponent(userId)}`, {
      method: 'PATCH',
      body: payload,
    });
  },
  approveOfficer(userId) {
    return apiRequest('/protected/admin/approve-officer', {
      method: 'POST',
      body: { userId },
    });
  },
  getAdminSettings(signal) {
    return apiRequest('/protected/admin/settings', { signal });
  },
  updateAdminSettings(payload) {
    return apiRequest('/protected/admin/settings', { method: 'PATCH', body: payload });
  },
};
