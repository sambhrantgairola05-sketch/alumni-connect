import { createContext, useContext, useEffect, useState, ReactNode } from 'react';
import { authApi, type AuthResponse } from '@/lib/api';

interface AuthUser {
  id: string;
  fullName: string;
  email: string;
  role: string;
  avatarUrl?: string;
}

interface AuthContextType {
  user: AuthUser | null;
  loading: boolean;
  login: (email: string, password: string) => Promise<void>;
  register: (fullName: string, email: string, password: string) => Promise<void>;
  logout: () => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [user, setUser] = useState<AuthUser | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const token = localStorage.getItem('ac_token');
    const stored = localStorage.getItem('ac_user');
    if (token && stored) {
      try {
        setUser(JSON.parse(stored));
      } catch {
        localStorage.removeItem('ac_token');
        localStorage.removeItem('ac_user');
      }
    }
    setLoading(false);
  }, []);

  const handleAuth = (res: AuthResponse) => {
    localStorage.setItem('ac_token', res.token);
    localStorage.setItem('ac_user', JSON.stringify(res.user));
    setUser(res.user);
  };

  const login = async (email: string, password: string) => {
    const res = await authApi.login({ email, password });
    handleAuth(res);
  };

  const register = async (fullName: string, email: string, password: string) => {
    const res = await authApi.register({ fullName, email, password });
    handleAuth(res);
  };

  const logout = () => {
    localStorage.removeItem('ac_token');
    localStorage.removeItem('ac_user');
    setUser(null);
  };

  return (
    <AuthContext.Provider value={{ user, loading, login, register, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error('useAuth must be used within AuthProvider');
  return ctx;
}
