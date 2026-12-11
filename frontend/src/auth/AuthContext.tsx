import {
  createContext,
  useCallback,
  useContext,
  useMemo,
  useState,
  type ReactNode,
} from "react";
import * as api from "../services/api";

interface AuthUser {
  id: string;
  name: string;
  email: string;
}

interface AuthContextValue {
  token: string | null;
  user: AuthUser | null;
  register: (input: api.RegisterInput) => Promise<void>;
  login: (input: api.LoginInput) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function decodeToken(token: string): AuthUser {
  const payload = token.split(".")[1];
  const decoded = JSON.parse(
    decodeURIComponent(
      atob(payload)
        .split("")
        .map((char) => `%${char.charCodeAt(0).toString(16).padStart(2, "0")}`)
        .join(""),
    ),
  ) as { sub?: string; email?: string };

  return {
    id: decoded.sub || "",
    name: decoded.email || "",
    email: decoded.email || "",
  };
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<AuthUser | null>(null);

  const register = useCallback(async (input: api.RegisterInput) => {
    const created = await api.register(input);
    const response = await api.login({
      email: input.email,
      password: input.password,
    });
    setToken(response.token);
    setUser({ ...created });
  }, []);

  const login = useCallback(async (input: api.LoginInput) => {
    const response = await api.login(input);
    setToken(response.token);
    setUser(decodeToken(response.token));
  }, []);

  const logout = useCallback(() => {
    setToken(null);
    setUser(null);
  }, []);

  const value = useMemo(
    () => ({ token, user, register, login, logout }),
    [token, user, register, login, logout],
  );

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export function useAuth() {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error("useAuth deve ser usado dentro de AuthProvider");
  }

  return context;
}
