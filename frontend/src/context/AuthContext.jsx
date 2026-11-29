import { createContext, useContext, useEffect, useMemo, useState } from "react";
import api from "../services/api";

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser] = useState(() => {
    try { return JSON.parse(localStorage.getItem("shareharvest_user") || "null"); }
    catch { return null; }
  });
  const [loading, setLoading] = useState(Boolean(localStorage.getItem("shareharvest_token")));

  useEffect(() => {
    const token = localStorage.getItem("shareharvest_token");
    if (!token) { setLoading(false); return; }
    api.get("/auth/me").then(({ data }) => {
      setUser(data.data.user);
      localStorage.setItem("shareharvest_user", JSON.stringify(data.data.user));
    }).catch(() => {
      localStorage.removeItem("shareharvest_token");
      localStorage.removeItem("shareharvest_user");
      setUser(null);
    }).finally(() => setLoading(false));
  }, []);

  const saveSession = (data) => {
    localStorage.setItem("shareharvest_token", data.token);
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
  const logout = () => {
    localStorage.removeItem("shareharvest_token");
    localStorage.removeItem("shareharvest_user");
    setUser(null);
  };

  const value = useMemo(() => ({ user, loading, login, register, logout }), [user, loading]);
  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (!context) throw new Error("useAuth must be used inside AuthProvider.");
  return context;
};
