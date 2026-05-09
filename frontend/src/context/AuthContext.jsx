import { createContext, useContext, useEffect, useMemo, useState, useCallback } from "react";
import { getToken, setToken, clearToken } from "../services/apiClient.js";
import { decodeToken, loginRequest, registerRequest } from "../services/authService.js";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [token, setTokenState] = useState(() => getToken());
  const [user, setUser] = useState(() => decodeToken(getToken()));

  useEffect(() => {
    setUser(decodeToken(token));
  }, [token]);

  const login = useCallback(async ({ username, password }) => {
    const data = await loginRequest({ username, password });
    setToken(data.access_token);
    setTokenState(data.access_token);
    return data;
  }, []);

  const register = useCallback(async ({ username, email, password }) => {
    return registerRequest({ username, email, password });
  }, []);

  const logout = useCallback(() => {
    clearToken();
    setTokenState(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({
      token,
      user,
      isAuthenticated: Boolean(token),
      login,
      register,
      logout
    }),
    [token, user, login, register, logout]
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used inside an AuthProvider");
  return ctx;
}
