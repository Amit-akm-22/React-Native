import api, { setInMemoryAccessToken } from './api';
import {
  clearAuthTokens,
  getAuthTokens,
  saveAuthTokens,
} from './storageService';

export async function loginUser({ identifier, password }) {
  const { data } = await api.post('/auth/login', {
    identifier: identifier.trim(),
    password,
    deviceInfo: 'Android App',
  });
  await saveAuthTokens({
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
  });
  setInMemoryAccessToken(data.accessToken);
  return data;
}

export async function registerUser({
  fullName,
  username,
  email,
  password,
  referralCode,
}) {
  const { data } = await api.post('/auth/register', {
    fullName: fullName.trim(),
    username: username.trim().toLowerCase(),
    email: email.trim().toLowerCase(),
    password,
    referralCode: referralCode?.trim() || undefined,
    deviceInfo: 'Android App',
  });
  await saveAuthTokens({
    accessToken: data.accessToken,
    refreshToken: data.refreshToken,
  });
  setInMemoryAccessToken(data.accessToken);
  return data;
}

export async function fetchCurrentUser() {
  const { data } = await api.get('/auth/me');
  return data.user;
}

export async function updateProfile(payload) {
  const { data } = await api.patch('/auth/profile', payload);
  return data.user;
}

export async function logoutUser() {
  try {
    const stored = await getAuthTokens();
    await api.post('/auth/logout', {
      refreshToken: stored?.refreshToken,
    });
  } catch (error) {
    // Still revoke local session if network is down
  } finally {
    setInMemoryAccessToken(null);
    await clearAuthTokens();
  }
}
