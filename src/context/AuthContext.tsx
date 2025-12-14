import React, {
  createContext,
  useContext,
  useEffect,
  useMemo,
  useState,
  ReactNode,
} from "react";
import AsyncStorage from "@react-native-async-storage/async-storage";
import { AuthService, LoginPayload, setAuthToken } from "../services/api";

type AuthContextValue = {
  token: string | null;
  user: any | null;
  loading: boolean;
  error: string | null;
  isAuthenticated: boolean;
  login: (payload: LoginPayload) => Promise<void>;
  logout: () => Promise<void>;
};

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

const TOKEN_KEY = "@auth_token_u3";

export const AuthProvider: React.FC<{ children: ReactNode }> = ({
  children,
}) => {
  const [token, setToken] = useState<string | null>(null);
  const [user, setUser] = useState<any | null>(null);
  const [loading, setLoading] = useState(true); // parte en true por el bootstrap del token
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    (async () => {
      try {
        const stored = await AsyncStorage.getItem(TOKEN_KEY);
        if (stored) {
          setToken(stored);
          setAuthToken(stored);
        }
      } catch (e) {
        console.error("Error cargando token", e);
      } finally {
        setLoading(false);
      }
    })();
  }, []);

  const login = async (payload: LoginPayload) => {
    setLoading(true);
    setError(null);

    try {
      const res: any = await AuthService.login(payload);

      const receivedToken =
        res?.data?.token || res?.token || res?.accessToken || res?.data?.accessToken;

      if (!receivedToken) {
        console.log("Respuesta login (debug):", res);
        throw new Error("La API no devolvió token");
      }

      setToken(receivedToken);
      setAuthToken(receivedToken);
      await AsyncStorage.setItem(TOKEN_KEY, receivedToken);

      const receivedUser = res?.data?.user || res?.user || null;
      setUser(receivedUser);

    } catch (e: any) {
      console.error("Error en login:", e?.response?.data || e?.message || e);
      setError("Credenciales inválidas o error de servidor");
      setToken(null);
      setUser(null);
      setAuthToken(null);
      await AsyncStorage.removeItem(TOKEN_KEY);
    } finally {
      setLoading(false);
    }
  };

  const logout = async () => {
    setToken(null);
    setUser(null);
    setError(null);
    setAuthToken(null);
    await AsyncStorage.removeItem(TOKEN_KEY);
  };

  const isAuthenticated = useMemo(() => !!token, [token]);

  return (
    <AuthContext.Provider
      value={{
        token,
        user,
        loading,
        error,
        isAuthenticated,
        login,
        logout,
      }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = (): AuthContextValue => {
  const ctx = useContext(AuthContext);
  if (!ctx) {
    throw new Error("useAuth debe usarse dentro de AuthProvider");
  }
  return ctx;
};
