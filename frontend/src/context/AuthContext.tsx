import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import { authApi, type LoginRequest, type RegisterRequest } from "../api/auth.api";
import { AUTH_TOKEN_KEY, AUTH_UNAUTHORIZED_EVENT } from "../api/axios";
import type { AuthPayload, Role, User } from "../types/user.types";

type AuthContextValue = {
  user: User | null;
  token: string | null;
  isLoading: boolean;
  isAuthenticated: boolean;
  login: (payload: LoginRequest) => Promise<AuthPayload>;
  register: (payload: RegisterRequest) => Promise<AuthPayload>;
  logout: () => void;
  loadMe: () => Promise<User | null>;
  hasRole: (roles: Role[]) => boolean;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [token, setToken] = useState<string | null>(() =>
    localStorage.getItem(AUTH_TOKEN_KEY),
  );
  const [isLoading, setIsLoading] = useState(Boolean(token));

  const setAuth = useCallback((nextUser: User, nextToken: string) => {
    localStorage.setItem(AUTH_TOKEN_KEY, nextToken);
    setUser(nextUser);
    setToken(nextToken);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem(AUTH_TOKEN_KEY);
    setUser(null);
    setToken(null);
  }, []);

  const login = useCallback(
    async (payload: LoginRequest) => {
      const response = await authApi.login(payload);
      const authPayload = response.data.data;

      setAuth(authPayload.user, authPayload.token);
      return authPayload;
    },
    [setAuth],
  );

  const register = useCallback(
    async (payload: RegisterRequest) => {
      const response = await authApi.register(payload);
      const authPayload = response.data.data;

      setAuth(authPayload.user, authPayload.token);
      return authPayload;
    },
    [setAuth],
  );

  const loadMe = useCallback(async () => {
    const activeToken = localStorage.getItem(AUTH_TOKEN_KEY);

    if (!activeToken) {
      setIsLoading(false);
      setUser(null);
      setToken(null);
      return null;
    }

    setIsLoading(true);

    try {
      const response = await authApi.me();
      const currentUser = response.data.data.user;

      setUser(currentUser);
      setToken(activeToken);
      return currentUser;
    } catch {
      logout();
      return null;
    } finally {
      setIsLoading(false);
    }
  }, [logout]);

  useEffect(() => {
    void loadMe();
  }, [loadMe]);

  useEffect(() => {
    window.addEventListener(AUTH_UNAUTHORIZED_EVENT, logout);

    return () => {
      window.removeEventListener(AUTH_UNAUTHORIZED_EVENT, logout);
    };
  }, [logout]);

  const value = useMemo<AuthContextValue>(
    () => ({
      user,
      token,
      isLoading,
      isAuthenticated: Boolean(token),
      login,
      register,
      logout,
      loadMe,
      hasRole: (roles) => Boolean(user && roles.includes(user.role)),
    }),
    [isLoading, loadMe, login, logout, register, token, user],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
};

export const useAuth = () => {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth must be used inside AuthProvider");
  }

  return context;
};
