import api, {
  extractRefreshCookie,
  normalizeUser,
  setInMemoryAccessToken,
} from './api';
import {
  clearAuthTokens,
  getAuthTokens,
  saveAuthTokens,
} from './storageService';

export async function loginUser({ identifier, password, rememberMe = true }) {
  const response = await api.post('/auth/login', {
    identifier: identifier.trim(),
    password,
    rememberMe: Boolean(rememberMe),
  });

  const payload = response.data?.data || response.data || {};
  const accessToken = payload.accessToken;
  const refreshToken = extractRefreshCookie(response.headers) || '';
  const user = normalizeUser(payload.user);

  if (rememberMe) {
    await saveAuthTokens({
      accessToken,
      refreshToken,
    });
  } else {
    await clearAuthTokens();
  }
  setInMemoryAccessToken(accessToken);
  return { user, accessToken, refreshToken };
}

export async function registerUser({
  fullName,
  username,
  email,
  password,
  confirmPassword,
}) {
  const response = await api.post('/auth/register', {
    name: fullName.trim(),
    username: username.trim().toLowerCase(),
    email: email.trim().toLowerCase(),
    password,
    confirmPassword: confirmPassword || password,
  });

  const payload = response.data?.data || response.data || {};
  const accessToken = payload.accessToken;
  const refreshToken = extractRefreshCookie(response.headers) || '';
  const user = normalizeUser(payload.user);

  await saveAuthTokens({
    accessToken,
    refreshToken,
  });
  setInMemoryAccessToken(accessToken);
  return { user, accessToken, refreshToken };
}

export async function fetchCurrentUser() {
  const { data } = await api.get('/auth/me');
  const rawUser = data?.data?.user || data?.user;
  return normalizeUser(rawUser);
}

export async function updateProfile(payload) {
  const body = {};
  if (payload.fullName !== undefined || payload.name !== undefined) {
    body.name = String(payload.fullName ?? payload.name).trim();
  }
  if (payload.bio !== undefined) {
    body.bio = String(payload.bio).trim();
  }
  if (payload.avatar !== undefined) {
    body.avatar = String(payload.avatar).trim();
  }
  const { data } = await api.patch('/auth/me', body);
  const rawUser = data?.data?.user || data?.user;
  return normalizeUser(rawUser);
}

export async function logoutUser() {
  try {
    const stored = await getAuthTokens();
    const headers = stored?.refreshToken
      ? { Cookie: `pulsechat_refresh_token=${stored.refreshToken}` }
      : undefined;
    await api.post('/auth/logout', {}, { headers });
  } catch (error) {
    // Still clear local secure storage if network is unreachable
  } finally {
    setInMemoryAccessToken(null);
    await clearAuthTokens();
  }
}
