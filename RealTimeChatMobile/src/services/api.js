import axios from 'axios';
import { API_URL, DEFAULT_HOST } from '../utils/constants';
import {
  clearAuthTokens,
  getAuthTokens,
  getServerUrlOverride,
  saveAuthTokens,
} from './storageService';

const isDevBuild = typeof __DEV__ !== 'undefined' && __DEV__;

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

export function extractRefreshCookie(headers) {
  const rawSetCookie = headers?.['set-cookie'] || headers?.['Set-Cookie'];
  const entries = Array.isArray(rawSetCookie)
    ? rawSetCookie
    : rawSetCookie
    ? [rawSetCookie]
    : [];

  for (const cookieStr of entries) {
    const match = /pulsechat_refresh_token=([^;]+)/i.exec(String(cookieStr));
    if (match && match[1]) {
      return decodeURIComponent(match[1]);
    }
  }
  return null;
}

export function normalizeUser(u) {
  if (!u) return null;
  const id = String(u._id || u.id || '');
  const fullName = u.name || u.fullName || u.username || 'Community User';
  let completion = 30;
  if (fullName.trim().length >= 2) completion += 20;
  if (u.avatar) completion += 25;
  if (
    u.bio &&
    u.bio.trim().length > 0 &&
    u.bio !== 'Hey there! I am using PulseChat.'
  ) {
    completion += 25;
  }
  return {
    ...u,
    id,
    _id: id,
    name: fullName,
    fullName,
    points: typeof u.points === 'number' ? u.points : 100,
    balance: typeof u.balance === 'number' ? u.balance : 0,
    profileCompletion:
      typeof u.profileCompletion === 'number'
        ? u.profileCompletion
        : Math.min(100, completion),
  };
}

export async function initializeApiBaseUrl() {
  if (isDevBuild) {
    const override = await getServerUrlOverride();
    if (override && /^https?:\/\//i.test(override.trim())) {
      currentHost = override.trim().replace(/\/+$/, '');
    } else {
      currentHost = DEFAULT_HOST;
    }
  } else {
    currentHost = DEFAULT_HOST;
  }
  api.defaults.baseURL = currentHost ? `${currentHost}/api` : '';
  return currentHost;
}

export function updateApiHost(nextHost) {
  if (!isDevBuild) {
    return currentHost;
  }
  const normalized = (nextHost || DEFAULT_HOST).trim().replace(/\/+$/, '');
  currentHost = normalized;
  api.defaults.baseURL = normalized ? `${normalized}/api` : '';
  return currentHost;
}

// withCredentials is disabled so Android OkHttp uses CookieJar.NO_COOKIES.
// Refresh tokens are stored in Keychain and explicitly sent via Cookie header on auth refresh/logout.
const api = axios.create({
  baseURL: API_URL,
  timeout: 35000,
  withCredentials: false,
  headers: {
    'Content-Type': 'application/json',
  },
});

api.interceptors.request.use(
  async (config) => {
    if (!currentHost) {
      return Promise.reject(
        new Error(
          'Production server URL is not configured. Please update PRODUCTION_HOST before release.'
        )
      );
    }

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
 * Sends the Keychain-managed refresh token explicitly via Cookie header.
 */
export async function performTokenRefresh() {
  if (refreshPromise) {
    return refreshPromise;
  }

  refreshPromise = (async () => {
    if (!currentHost) {
      throw new Error('Production server URL is not configured.');
    }

    const stored = await getAuthTokens();
    const refreshToken = stored?.refreshToken;
    if (!refreshToken) {
      throw new Error('No refresh token available');
    }

    const response = await axios.post(
      `${currentHost}/api/auth/refresh`,
      {},
      {
        timeout: 35000,
        withCredentials: false,
        headers: {
          Cookie: `pulsechat_refresh_token=${refreshToken}`,
        },
      }
    );

    const payload = response.data?.data || response.data || {};
    const accessToken = payload.accessToken;
    const rotatedRefreshToken =
      extractRefreshCookie(response.headers) || refreshToken;
    const user = normalizeUser(payload.user);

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

export function extractErrorMessage(
  error,
  fallback = 'Something went wrong. Please try again.'
) {
  const firstFieldErr = error?.response?.data?.errors?.[0]?.message;
  if (firstFieldErr) {
    return firstFieldErr;
  }
  if (error?.response?.data?.message) {
    return error.response.data.message;
  }
  if (error?.code === 'ECONNABORTED') {
    return 'The request timed out. Please check your internet connection and try again.';
  }
  if (error?.message === 'Network Error') {
    return 'Unable to connect to the server. Please check your internet connection and try again.';
  }
  return error?.message || fallback;
}

export default api;
