import { createContext, useContext, useState, useCallback, type ReactNode } from "react";

interface User {
  id: number;
  name: string;
  email: string;
  role: "jobseeker" | "recruiter" | "admin";
  status: "active" | "suspended";
  profilePicture?: string | null;
  createdAt: string;
}

interface AuthContextValue {
  user: User | null;
  token: string | null;
  login: (token: string, user: User) => void;
  logout: () => void;
  isAuthenticated: boolean;
  isJobSeeker: boolean;
  isRecruiter: boolean;
  isAdmin: boolean;
  updateUser: (user: User) => void;
}

const AuthContext = createContext<AuthContextValue | null>(null);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [token, setToken] = useState<string | null>(() => localStorage.getItem("hiresphere_token"));
  const [user, setUser] = useState<User | null>(() => {
    const raw = localStorage.getItem("hiresphere_user");
    if (!raw) return null;
    try { return JSON.parse(raw); } catch { return null; }
  });

  const login = useCallback((newToken: string, newUser: User) => {
    localStorage.setItem("hiresphere_token", newToken);
    localStorage.setItem("hiresphere_user", JSON.stringify(newUser));
    setToken(newToken);
    setUser(newUser);
  }, []);

  const logout = useCallback(() => {
    localStorage.removeItem("hiresphere_token");
    localStorage.removeItem("hiresphere_user");
    setToken(null);
    setUser(null);
  }, []);

  const updateUser = useCallback((updated: User) => {
    localStorage.setItem("hiresphere_user", JSON.stringify(updated));
    setUser(updated);
  }, []);

  return (
    <AuthContext.Provider value={{
      user, token, login, logout, updateUser,
      isAuthenticated: !!token && !!user,
      isJobSeeker: user?.role === "jobseeker",
      isRecruiter: user?.role === "recruiter",
      isAdmin: user?.role === "admin",
    }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth() {
  const ctx = useContext(AuthContext);
  if (!ctx) throw new Error("useAuth must be used within AuthProvider");
  return ctx;
}
