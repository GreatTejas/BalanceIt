import { createContext, useContext, useState, useEffect } from "react";
import axios from "axios";


const API = import.meta.env.MODE === "development" ? "http://localhost:5001/api" : "/api";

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

  const updateProfile = async (updates, photoFile) => {
    let payload = updates;

    if (photoFile) {
      const fd = new FormData();
      Object.entries(updates).forEach(([key, val]) => {
        if (key === "dailyGoals" && val && typeof val === "object") {
          fd.append("dailyGoals", JSON.stringify(val)); // nested objects must be stringified
        } else if (val !== undefined && val !== null) {
          fd.append(key, val);
        }
      });
      fd.append("image", photoFile);
      payload = fd;
    }

    // IMPORTANT: do NOT manually set Content-Type here. When payload is a
    // FormData instance, axios automatically sets
    // "multipart/form-data; boundary=..." with the correct boundary string.
    // Setting it manually strips that boundary and the backend (multer)
    // will fail to parse the body.
    const { data } = await api.put("/user/profile", payload);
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