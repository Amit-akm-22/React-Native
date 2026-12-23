import * as Keychain from 'react-native-keychain';
import AsyncStorage from '@react-native-async-storage/async-storage';

const TOKEN_SERVICE = 'com.realtimechat.mobile.auth.tokens';
const THEME_STORAGE_KEY = '@realtimechat_theme_mode';
const SERVER_URL_STORAGE_KEY = '@realtimechat_server_url';

/**
 * Persists JWT access and refresh tokens securely in Android Keystore via react-native-keychain.
 * Never stores sensitive tokens in AsyncStorage.
 */
export async function saveAuthTokens({ accessToken, refreshToken }) {
  const payload = JSON.stringify({ accessToken, refreshToken });
  await Keychain.setGenericPassword('auth_session', payload, {
    service: TOKEN_SERVICE,
    accessible: Keychain.ACCESSIBLE.WHEN_UNLOCKED_THIS_DEVICE_ONLY,
  });
}

export async function getAuthTokens() {
  try {
    const credentials = await Keychain.getGenericPassword({
      service: TOKEN_SERVICE,
    });
    if (!credentials || !credentials.password) {
      return null;
    }
    const parsed = JSON.parse(credentials.password);
    if (!parsed?.accessToken && !parsed?.refreshToken) {
      return null;
    }
    return parsed;
  } catch (error) {
    return null;
  }
}

export async function clearAuthTokens() {
  try {
    await Keychain.resetGenericPassword({ service: TOKEN_SERVICE });
  } catch (error) {
    // Best-effort clear
  }
}

export async function saveThemePreference(isDark) {
  try {
    await AsyncStorage.setItem(THEME_STORAGE_KEY, isDark ? 'dark' : 'light');
  } catch (error) {
    // Ignore non-critical preference storage errors
  }
}

export async function getThemePreference() {
  try {
    const val = await AsyncStorage.getItem(THEME_STORAGE_KEY);
    return val === 'dark';
  } catch (error) {
    return false;
  }
}

export async function saveServerUrlOverride(baseUrl) {
  try {
    if (!baseUrl) {
      await AsyncStorage.removeItem(SERVER_URL_STORAGE_KEY);
    } else {
      await AsyncStorage.setItem(SERVER_URL_STORAGE_KEY, baseUrl);
    }
  } catch (error) {
    // Ignore
  }
}

export async function getServerUrlOverride() {
  try {
    return await AsyncStorage.getItem(SERVER_URL_STORAGE_KEY);
  } catch (error) {
    return null;
  }
}
