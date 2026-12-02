import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("shareharvest_user") || "null"); }
    catch { return null; }
  });
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // Remove credentials created by the previous localStorage-token implementation.
    localStorage.removeItem("shareharvest_token");
    api.get("/auth/me").then(({ data }) => {
      setUser(data.data.user);
      localStorage.setItem("shareharvest_user", JSON.stringify(data.data.user));
    }).catch(() => {
      localStorage.removeItem("shareharvest_user");
      setUser(null);
    }).finally(() => setLoading(false));
  }, []);

  const saveSession = (data) => {
    localStorage.setItem("shareharvest_user", JSON.stringify(data.user));
    setUser(data.user);
  };
  const login = async (values) => {
    const { data } = await api.post("/auth/login", values);
    saveSession(data.data);
    return data.data.user;
  };
  const register = async (values) => {
    const { data } = await api.post("/auth/register", values);
    saveSession(data.data);
    return data.data.user;
  };
  const logout = async () => {
    try { await api.post("/auth/logout"); }
    catch { /* Clear the local UI even if the network is unavailable. */ }
    finally {
      localStorage.removeItem("shareharvest_token");
      localStorage.removeItem("shareharvest_user");
      setUser(null);
    }
  };

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
};
