import React, { createContext, useCallback, useEffect, useMemo, useState } from 'react';
import {
  initializeApiBaseUrl,
  performTokenRefresh,
  setInMemoryAccessToken,
  setSessionHandlers,
} from '../services/api';
import {
  fetchCurrentUser,
  loginUser,
  logoutUser,
  registerUser,
} from '../services/authService';
import { clearAuthTokens, getAuthTokens } from '../services/storageService';

export const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(null);
  const [accessToken, setAccessToken] = useState(null);
  const [isBootstrapping, setIsBootstrapping] = useState(true);
  const [sessionNotice, setSessionNotice] = useState(null);

  const clearSessionState = useCallback(() => {
    setInMemoryAccessToken(null);
    setAccessToken(null);
    setUser(null);
  }, []);

  useEffect(() => {
    setSessionHandlers({
      onTokensRefreshed: ({ accessToken: newAccess, user: refreshedUser }) => {
        setAccessToken(newAccess);
        if (refreshedUser) {
          setUser(refreshedUser);
        }
      },
      onSessionExpired: () => {
        clearSessionState();
        setSessionNotice('Your session expired. Please sign in again.');
      },
    });
  }, [clearSessionState]);

  useEffect(() => {
    let mounted = true;

    async function bootstrapSession() {
      try {
        await initializeApiBaseUrl();
        const tokens = await getAuthTokens();

        if (!tokens || (!tokens.accessToken && !tokens.refreshToken)) {
          return;
        }

        if (tokens.accessToken) {
          setInMemoryAccessToken(tokens.accessToken);
          try {
            const currentUser = await fetchCurrentUser();
            if (mounted) {
              setUser(currentUser);
              setAccessToken(tokens.accessToken);
            }
            return;
          } catch (err) {
            // Fall through to refresh attempt if access token failed
          }
        }

        if (tokens.refreshToken) {
          const freshAccess = await performTokenRefresh();
          const currentUser = await fetchCurrentUser();
          if (mounted) {
            setUser(currentUser);
            setAccessToken(freshAccess);
          }
        }
      } catch (error) {
        await clearAuthTokens();
        if (mounted) {
          clearSessionState();
        }
      } finally {
        if (mounted) {
          setIsBootstrapping(false);
        }
      }
    }

    bootstrapSession();

    return () => {
      mounted = false;
    };
  }, [clearSessionState]);

  const login = useCallback(async ({ identifier, password, rememberMe = true }) => {
    setSessionNotice(null);
    const data = await loginUser({ identifier, password, rememberMe });
    setAccessToken(data.accessToken);
    setUser(data.user);
    return data.user;
  }, []);

  const register = useCallback(
    async ({ fullName, username, email, password, confirmPassword }) => {
      setSessionNotice(null);
      const data = await registerUser({
        fullName,
        username,
        email,
        password,
        confirmPassword,
      });
      setAccessToken(data.accessToken);
      setUser(data.user);
      return data.user;
    },
    []
  );

  const logout = useCallback(async () => {
    await logoutUser();
    clearSessionState();
  }, [clearSessionState]);

  const refreshProfile = useCallback(async () => {
    try {
      const latest = await fetchCurrentUser();
      setUser(latest);
      return latest;
    } catch (error) {
      return null;
    }
  }, []);

  const value = useMemo(
    () => ({
      user,
      setUser,
      accessToken,
      isBootstrapping,
      isAuthenticated: Boolean(user && accessToken),
      sessionNotice,
      clearSessionNotice: () => setSessionNotice(null),
      login,
      register,
      logout,
      refreshProfile,
    }),
    [
      user,
      accessToken,
      isBootstrapping,
      sessionNotice,
      login,
      register,
      logout,
      refreshProfile,
    ]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
