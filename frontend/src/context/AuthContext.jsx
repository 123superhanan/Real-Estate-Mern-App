// src/context/AuthContext.jsx
import React, {
  createContext,
  useState,
  useContext,
  useEffect,
  useCallback,
} from "react";
import api from "../utils/api";
import { toast } from "react-toastify";
// simple JWT payload parser
const parseJwt = (token) => {
  try {
    const payload = token.split(".")[1];
    return JSON.parse(atob(payload));
  } catch {
    return null;
  }
};

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {
  const [user, setUser] = useState(() => {
    try {
      return JSON.parse(localStorage.getItem("user"));
    } catch {
      return null;
    }
  });
  const [isLoggedIn, setIsLoggedIn] = useState(
    () => !!localStorage.getItem("token")
  );
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const onStorage = (e) => {
      if (e.key === "token") {
        setIsLoggedIn(!!e.newValue);
      }
      if (e.key === "user") {
        setUser(e.newValue ? JSON.parse(e.newValue) : null);
      }
    };
    window.addEventListener("storage", onStorage);
    return () => window.removeEventListener("storage", onStorage);
  }, []);

  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) return;

    const payload = parseJwt(token);
    if (!payload || !payload.exp) {
      logout();
      return;
    }
    const expiresAt = payload.exp * 1000;
    if (Date.now() >= expiresAt) {
      logout();
      return;
    }

    const timeout = setTimeout(() => {
      logout();
    }, expiresAt - Date.now() + 1000);

    return () => clearTimeout(timeout);
  }, [isLoggedIn]);

  // SIGNUP — forward payload to server (server enforces admin secret)
  const signup = async (payload) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/signup", payload);
      if (data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        setUser(data.user);
        setIsLoggedIn(true);
      }
      setLoading(false);
      return data;
    } catch (err) {
      setLoading(false);
      if (err.response?.data) return err.response.data;
      return { success: false, message: err.message || "Signup failed" };
    }
  };

  // LOGIN
  const login = async (email, password) => {
    setLoading(true);
    try {
      const { data } = await api.post("/auth/login", { email, password });
      if (data.token) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        setUser(data.user);
        setIsLoggedIn(true);
      }
      setLoading(false);
      return data;
    } catch (err) {
      setLoading(false);
      if (err.response?.data) return err.response.data;
      return { success: false, message: err.message || "Login failed" };
    }
  };

  const logout = useCallback(() => {
    setUser(null);
    setIsLoggedIn(false);
    localStorage.removeItem("token");
    localStorage.removeItem("user");

    toast.info("You have been logged out");
  }, []);

  return (
    <AuthContext.Provider
      value={{ user, isLoggedIn, loading, signup, login, logout }}
    >
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => useContext(AuthContext);
export default AuthContext;
