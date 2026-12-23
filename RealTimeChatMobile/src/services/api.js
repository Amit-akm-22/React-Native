import axios from 'axios';
import { API_URL, DEFAULT_HOST } from '../utils/constants';
import {
  clearAuthTokens,
  getAuthTokens,
  getServerUrlOverride,
  saveAuthTokens,
} from './storageService';

let currentHost = DEFAULT_HOST;
let currentAccessToken = null;
let refreshPromise = null;

const sessionListeners = {
  onTokensRefreshed: null,
  onSessionExpired: null,
};

export function setSessionHandlers({ onTokensRefreshed, onSessionExpired }) {
  sessionListeners.onTokensRefreshed = onTokensRefreshed;
  sessionListeners.onSessionExpired = onSessionExpired;
}

export function setInMemoryAccessToken(token) {
  currentAccessToken = token || null;
}

export function getActiveHost() {
  return currentHost;
}

export async function initializeApiBaseUrl() {
  const override = await getServerUrlOverride();
  if (override && /^https?:\/\//i.test(override.trim())) {
    currentHost = override.trim().replace(/\/+$/, '');
  } else {
    currentHost = DEFAULT_HOST;
  }
  api.defaults.baseURL = `${currentHost}/api`;
  return currentHost;
}

export function updateApiHost(nextHost) {
  const normalized = (nextHost || DEFAULT_HOST).trim().replace(/\/+$/, '');
  currentHost = normalized;
  api.defaults.baseURL = `${normalized}/api`;
  return currentHost;
}

const api = axios.create({
  baseURL: API_URL,
  timeout: 15000,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  async (config) => {
    let token = currentAccessToken;
    if (!token) {
      const stored = await getAuthTokens();
      token = stored?.accessToken || null;
      currentAccessToken = token;
    }

    if (token) {
      config.headers.Authorization = `Bearer ${token}`;
    }
    return config;
  },
  (error) => Promise.reject(error)
);

/**
 * Single-flight refresh helper prevents parallel 401s from triggering multiple token rotations.
 */
export async function performTokenRefresh() {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    const stored = await getAuthTokens();
    const refreshToken = stored?.refreshToken;
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await axios.post(
      `${currentHost}/api/auth/refresh`,
      { refreshToken, deviceInfo: 'Android App' },
      { timeout: 15000 }
    );

    const { accessToken, refreshToken: rotatedRefreshToken, user } = response.data;
    await saveAuthTokens({
      accessToken,
      refreshToken: rotatedRefreshToken,
    });
    currentAccessToken = accessToken;

    if (sessionListeners.onTokensRefreshed) {
      sessionListeners.onTokensRefreshed({
        accessToken,
        refreshToken: rotatedRefreshToken,
        user,
      });
    }

    return accessToken;
  })();

  try {
    return await refreshPromise;
  } catch (error) {
    currentAccessToken = null;
    await clearAuthTokens();
    if (sessionListeners.onSessionExpired) {
      sessionListeners.onSessionExpired();
    }
    throw error;
  } finally {
    refreshPromise = null;
  }
}

api.interceptors.response.use(
  (response) => response,
  async (error) => {
    const originalRequest = error.config;
    const status = error.response?.status;
    const requestUrl = originalRequest?.url || '';

    const isAuthRoute =
      requestUrl.includes('/auth/login') ||
      requestUrl.includes('/auth/register') ||
      requestUrl.includes('/auth/refresh');

    if (status === 401 && !originalRequest?._retry && !isAuthRoute) {
      originalRequest._retry = true;
      try {
        const newToken = await performTokenRefresh();
        originalRequest.headers.Authorization = `Bearer ${newToken}`;
        return api(originalRequest);
      } catch (refreshErr) {
        return Promise.reject(refreshErr);
      }
    }

    return Promise.reject(error);
  }
);

export function extractErrorMessage(error, fallback = 'Something went wrong. Please try again.') {
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'Request timed out. Please check your connection.';
  }
  if (error?.message === 'Network Error') {
    return 'Cannot reach the chat server. Verify backend URL and network connection.';
  }
  return error?.message || fallback;
}

export default api;
