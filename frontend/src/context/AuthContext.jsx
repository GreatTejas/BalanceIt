import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";

const API = "http://localhost:5001/api";

// Axios instance with auth header auto-injected
export const api = axios.create({ baseURL: API });

api.interceptors.request.use(config => {
  const token = localStorage.getItem("bi_token");
  if (token) config.headers.Authorization = `Bearer ${token}`;
  return config;
});

const AuthContext = createContext(null);

export function AuthProvider({ children }) {
  const [user, setUser]       = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState(null);

  /* ── Load profile on mount if token exists ── */
  useEffect(() => {
    const token = localStorage.getItem("bi_token");
    if (!token) { setLoading(false); return; }
    fetchProfile();
  }, []);

  const fetchProfile = async () => {
    try {
      setLoading(true);
      const { data } = await api.get("/user/profile");
      setUser(data);
    } catch {
      localStorage.removeItem("bi_token");
      localStorage.removeItem("bi_userId");
      setUser(null);
    } finally {
      setLoading(false);
    }
  };

  const login = async (email, password) => {
    setError(null);
    const { data } = await api.post("/user/login", { email, password });
    localStorage.setItem("bi_token", data.token);
    localStorage.setItem("bi_userId", data.userId);
    await fetchProfile();
    return data;
  };

  const signup = async (formData) => {
    setError(null);
    const { data } = await api.post("/user/signup", formData);
    return data;
  };

  const logout = () => {
    localStorage.removeItem("bi_token");
    localStorage.removeItem("bi_userId");
    setUser(null);
  };

  const updateProfile = async (updates) => {
    const { data } = await api.put("/user/profile", updates);
    setUser(data.user);
    return data;
  };

  return (
    <AuthContext.Provider value={{ user, loading, error, setError, login, signup, logout, updateProfile, fetchProfile }}>
      {children}
    </AuthContext.Provider>
  );
}

export const useAuth = () => useContext(AuthContext);